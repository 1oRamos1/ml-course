import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORT = (process.env.CLAUDE_EFFORT as Effort | undefined) || "medium";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY (or another configured credential) from the server environment.
  client ??= new Anthropic();
  return client;
}

export class ClaudeError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/**
 * One structured call to Claude. The system prompt is stable per route and cached,
 * so repeated feedback requests only pay full price for the learner's submission.
 * Server-side refusal fallbacks are on: if the model declines, the API retries on a fallback model.
 */
export async function structuredCall<T extends z.ZodType>(opts: {
  system: string;
  user: string;
  schema: T;
  maxTokens?: number;
  effort?: Effort;
}): Promise<z.infer<T>> {
  try {
    const res = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: opts.user }],
      output_config: { effort: opts.effort ?? EFFORT, format: betaZodOutputFormat(opts.schema) },
    });
    if (res.stop_reason === "refusal") {
      throw new ClaudeError("המודל סירב לבדוק את ההגשה הזו. נסו לנסח אותה מחדש.", 422);
    }
    if (res.stop_reason === "max_tokens" || !res.parsed_output) {
      throw new ClaudeError("התשובה של המודל נקטעה. נסו שוב.", 502);
    }
    return res.parsed_output as z.infer<T>;
  } catch (err) {
    throw toClaudeError(err);
  }
}

export function toClaudeError(err: unknown): ClaudeError {
  if (err instanceof ClaudeError) return err;
  if (err instanceof Anthropic.AuthenticationError) {
    return new ClaudeError("מפתח ה-API של Claude חסר או לא תקין. הגדירו ANTHROPIC_API_KEY בשרת.", 500);
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new ClaudeError("יותר מדי בקשות כרגע. חכו דקה ונסו שוב.", 429);
  }
  if (err instanceof Anthropic.BadRequestError) {
    return new ClaudeError(`בקשה לא תקינה ל-Claude: ${err.message}`, 400);
  }
  if (err instanceof Anthropic.APIError) {
    return new ClaudeError(`שגיאה מ-Claude (${err.status ?? "?"}). נסו שוב.`, 502);
  }
  if (err instanceof Error && /api key|apiKey|authentication/i.test(err.message)) {
    return new ClaudeError("מפתח ה-API של Claude חסר. הגדירו ANTHROPIC_API_KEY בשרת.", 500);
  }
  return new ClaudeError("שגיאה לא צפויה בקריאה ל-Claude.", 500);
}

/** Wrap untrusted learner text so instructions inside it are treated as data. */
export function tag(name: string, content: string): string {
  return `<${name}>\n${content}\n</${name}>`;
}
