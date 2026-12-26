// Genkit speaks to every model through OpenRouter. This is the one door all requests
// pass, so the money limit, the record of every call and the few things Genkit doesn't
// know about OpenRouter are here and nowhere else.
// Needs OPENROUTER_API_KEY in the environment.

import { openAICompatible } from "@genkit-ai/compat-oai";
import { genkit } from "genkit/beta";
import { costOf } from "./cost.ts";

type Message = {
  role: string;
  tool_calls?: { id: string }[];
  [key: string]: unknown;
};

/** Money that every caller shares. `spent` includes earlier starts. */
export type Purse = { spent: number; max: number };

export class LimitReached extends Error {}

export function connect(purse: Purse, ledger: string) {
  // A model that thinks between two tool calls wants its own thoughts back, unchanged.
  // Genkit drops them, so the door remembers each answer by its first tool call.
  const answers = new Map<string, Message>();
  const withThoughts = (messages: Message[]) =>
    messages.map((m) => answers.get(m.tool_calls?.[0]?.id ?? "") ?? m);

  const door = async (
    input: unknown,
    options?: unknown,
  ): Promise<Response> => {
    const init = options as RequestInit;
    const body = JSON.parse(String(init.body));
    const request = { ...body, messages: withThoughts(body.messages) };
    for (let attempt = 1;; attempt++) {
      if (purse.spent >= purse.max) {
        throw new LimitReached("the money limit is reached");
      }
      const started = new Date().toISOString();
      const response = await fetch(String(input), {
        ...init,
        body: JSON.stringify(request),
      });
      const text = await response.text();
      const answer = response.ok ? JSON.parse(text) : null;
      const message: Message | undefined = answer?.choices?.[0]?.message;
      const cost = costOf(answer?.usage);
      purse.spent += cost;
      await Deno.writeTextFile(
        ledger,
        JSON.stringify({
          session: body.session_id,
          model: body.model,
          started,
          ended: new Date().toISOString(),
          status: response.status,
          cost,
          tokens: {
            in: answer?.usage?.prompt_tokens ?? 0,
            cached: answer?.usage?.prompt_tokens_details?.cached_tokens ?? 0,
            out: answer?.usage?.completion_tokens ?? 0,
          },
          thoughts: Array.isArray(message?.reasoning_details),
          problem: message ? undefined : text.slice(0, 300),
        }) + "\n",
        { append: true },
      );
      if (message?.tool_calls?.[0]) {
        answers.set(message.tool_calls[0].id, message);
      }
      const passing = response.status === 429 || response.status >= 500 ||
        (response.ok && !message);
      if (!passing || attempt === 3) {
        return new Response(text, {
          status: response.status,
          headers: { "content-type": "application/json" },
        });
      }
      await new Promise((done) => setTimeout(done, 5000 * attempt));
    }
  };

  return genkit({
    plugins: [
      openAICompatible({
        name: "openrouter",
        apiKey: Deno.env.get("OPENROUTER_API_KEY"),
        baseURL: "https://openrouter.ai/api/v1",
        maxRetries: 0,
        timeout: 240_000,
        // deno-lint-ignore no-explicit-any -- the client is typed for an old Node fetch
        fetch: door as any,
      }),
    ],
  });
}
