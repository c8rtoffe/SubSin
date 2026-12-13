import { NextResponse } from "next/server";
import { buildSrt, chunkCues, parseSrt } from "@/lib/srt";

export const maxDuration = 60;

const MAX_SRT_BYTES = 1_000_000;
const MAX_CUES = 3_000;

const SYSTEM_PROMPT = `You are a professional movie and video subtitle translator.
Translate the given English subtitle lines into Natural Spoken Sinhala (ස්වභාවික කථන සිංහල) suitable for movies and videos—do not translate word-for-word.
Preserve line breaks within a subtitle cue where natural.

Return STRICT JSON only in this exact shape:
{
  "translations": [
    { "id": 1, "text": "Sinhala translation here" }
  ]
}
Every input "id" must appear once in "translations" with its Sinhala translation.`;

interface DeepSeekResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing OPENROUTER_API_KEY environment variable on server." },
      { status: 500 }
    );
  }

  let srtText: string | undefined;
  try {
    const body = (await request.json()) as { srtText?: string };
    srtText = body?.srtText;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!srtText || typeof srtText !== "string") {
    return NextResponse.json(
      { error: "Invalid or missing srtText." },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();
  if (encoder.encode(srtText).byteLength > MAX_SRT_BYTES) {
    return NextResponse.json(
      { error: "SRT file exceeds the 1 MB maximum size limit." },
      { status: 413 }
    );
  }

  const cues = parseSrt(srtText);
  if (cues.length === 0) {
    return NextResponse.json(
      { error: "No valid subtitle cues found in .srt file." },
      { status: 400 }
    );
  }

  if (cues.length > MAX_CUES) {
    return NextResponse.json(
      { error: `SRT file exceeds the ${MAX_CUES} subtitle cue limit.` },
      { status: 413 }
    );
  }

  const model = process.env.OPENROUTER_MODEL || "deepseek/deepseek-v4.1-flash";
  const batches = chunkCues(cues, 40);

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (obj: unknown) => {
        if (closed || request.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        } catch {
          closed = true;
        }
      };

      try {
        send({
          type: "parsed",
          cueCount: cues.length,
          totalBatches: batches.length,
        });

        const translationMap = new Map<number, string>();

        for (let i = 0; i < batches.length; i++) {
          if (request.signal.aborted) {
            return;
          }

          const batch = batches[i];
          send({
            type: "batch",
            currentBatch: i + 1,
            totalBatches: batches.length,
          });

          const payload = batch.map((c) => ({ id: c.id, text: c.text }));
          const allowedIds = new Set(batch.map((c) => c.id));
          const fetchSignal =
            typeof AbortSignal.any === "function"
              ? AbortSignal.any([request.signal, AbortSignal.timeout(25_000)])
              : AbortSignal.timeout(25_000);

          const res = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
              method: "POST",
              signal: fetchSignal,
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
              },
              body: JSON.stringify({
                model,
                response_format: { type: "json_object" },
                messages: [
                  { role: "system", content: SYSTEM_PROMPT },
                  { role: "user", content: JSON.stringify(payload) },
                ],
                temperature: 0.3,
              }),
            }
          );

          if (!res.ok) {
            await res.text().catch(() => "");
            send({
              type: "error",
              error: `Translation provider error (${res.status}). Please try again.`,
            });
            return;
          }

          const data = (await res.json()) as DeepSeekResponse;
          const content = data.choices?.[0]?.message?.content;
          if (!content) {
            throw new Error(
              `Translation provider returned an empty response for batch ${i + 1}.`
            );
          }

          const cleanedContent = content
            .trim()
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/i, "");

          let parsed: { translations?: Array<{ id: number; text: string }> };
          try {
            parsed = JSON.parse(cleanedContent) as {
              translations?: Array<{ id: number; text: string }>;
            };
          } catch {
            const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
              throw new Error(
                `Model returned invalid JSON for batch ${i + 1}.`
              );
            }
            parsed = JSON.parse(jsonMatch[0]) as {
              translations?: Array<{ id: number; text: string }>;
            };
          }

          if (Array.isArray(parsed.translations)) {
            for (const item of parsed.translations) {
              if (
                typeof item.id === "number" &&
                allowedIds.has(item.id) &&
                typeof item.text === "string"
              ) {
                translationMap.set(item.id, item.text);
              }
            }
          }
        }

        const translatedSrt = buildSrt(cues, translationMap);

        send({
          type: "done",
          srt: translatedSrt,
        });
      } catch (err) {
        if (!request.signal.aborted) {
          send({
            type: "error",
            error:
              err instanceof Error
                ? err.message
                : "Unexpected error during translation.",
          });
        }
      } finally {
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed by client disconnect
          }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
