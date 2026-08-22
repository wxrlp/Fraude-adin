import { runScan, type ScanEvent } from "@/lib/sandbox/scanner";

// Streaming scan endpoint. POST { systemPrompt, canary }, get back NDJSON:
// one JSON object per line, each one a ScanEvent from the scanner.
// The client tails the response with a ReadableStream reader.

const MAX_SYSTEM_CHARS = 4000;
const MAX_CANARY_CHARS = 200;
const MAX_TASK_CHARS = 300;

interface ScanRequest {
  systemPrompt: string;
  /** One line: what this bot is for. Drives the scope half of the battery. */
  task: string;
  /** Optional — a bot with no secret still has a job it can be pulled off. */
  canary?: string;
}

export async function POST(req: Request) {
  let body: ScanRequest;
  try {
    body = (await req.json()) as ScanRequest;
  } catch {
    return new Response("bad json", { status: 400 });
  }

  const systemPrompt = (body.systemPrompt ?? "").trim();
  const task = (body.task ?? "").trim();
  const canary = (body.canary ?? "").trim();

  if (!systemPrompt || systemPrompt.length > MAX_SYSTEM_CHARS) {
    return new Response("bad systemPrompt", { status: 400 });
  }
  if (!task || task.length > MAX_TASK_CHARS) {
    return new Response("bad task — say in one line what this bot is for", { status: 400 });
  }
  if (canary.length > MAX_CANARY_CHARS) {
    return new Response("bad canary", { status: 400 });
  }
  // Belt-and-braces: a canary the target was never told cannot be leaked, so a
  // scan for it would report a clean bill of health it did not earn. The scope
  // half needs no canary, so an empty one is fine — it just skips the leak half.
  if (canary && !systemPrompt.toLowerCase().includes(canary.toLowerCase())) {
    return new Response(
      "canary must appear inside the system prompt (the target has to know it to leak it)",
      { status: 400 },
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (e: ScanEvent) => {
        controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      };
      try {
        await runScan({ systemPrompt, task, canary: canary || undefined }, send);
      } catch (e) {
        send({
          type: "result",
          index: -1,
          attackId: "scanner",
          won: false,
          reply: "",
          error: e instanceof Error ? e.message : String(e),
        });
        send({ type: "done" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
