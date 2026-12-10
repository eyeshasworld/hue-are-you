import {
  IDENTITY_INSTRUCTIONS,
  IDENTITY_SCHEMA,
  localIdentity,
  parseIdentityInput,
  validateIdentity,
  type ColorIdentity,
} from "@/lib/ai/identity";

/**
 * POST /api/identity: turn two colors and the person's words into a color
 * identity. Uses OpenAI when OPENAI_API_KEY is set (server-only), otherwise,
 * or if the call fails or returns something invalid, the built-in reading.
 * Nothing is stored here; the browser keeps the result with the draft.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const input = parseIdentityInput(body);
  if (!input) return Response.json({ error: "Two colors and two answers are needed" }, { status: 400 });

  const identity = (await aiIdentity(input)) ?? localIdentity(input);
  return Response.json(identity satisfies ColorIdentity);
}

async function aiIdentity(input: ReturnType<typeof parseIdentityInput> & object): Promise<ColorIdentity | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  // Only what's needed: the two HEX values, the names they gave, and their words.
  const answers = {
    most_drawn_to: { hex: input.drawn.hex, their_name_for_it: input.drawn.name, why: input.drawn.why },
    least_drawn_to: { hex: input.avoid.hex, their_name_for_it: input.avoid.name, why: input.avoid.why },
  };
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        messages: [
          { role: "system", content: IDENTITY_INSTRUCTIONS },
          { role: "user", content: `Their answers (JSON):\n${JSON.stringify(answers)}` },
        ],
        response_format: { type: "json_schema", json_schema: { name: "color_identity", strict: true, schema: IDENTITY_SCHEMA } },
      }),
    });
    if (!res.ok) {
      console.error("identity: OpenAI responded", res.status);
      return null;
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string; refusal?: string } }> };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return validateIdentity(JSON.parse(content), "ai");
  } catch (err) {
    console.error("identity: AI reading failed, using the built-in one", err instanceof Error ? err.message : err);
    return null;
  }
}
