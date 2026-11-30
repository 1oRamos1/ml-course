"use client";

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { type Effort, getSettings } from "./settings";

/**
 * Claude is called straight from the browser (the site is static, on GitHub Pages),
 * with the learner's own API key from the settings page.
 */
export class ClaudeError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export const NO_KEY_MESSAGE = "כדי לקבל משוב מ-Claude, הזינו מפתח API בעמוד ההגדרות.";

let client: Anthropic | null = null;
let clientKey = "";

function getClient(): Anthropic {
  const { apiKey } = getSettings();
  if (!apiKey) throw new ClaudeError(NO_KEY_MESSAGE, 401);
  if (!client || clientKey !== apiKey) {
    // Safe here only because the key is the learner's own and stays in their browser.
    client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    clientKey = apiKey;
  }
  return client;
}

/**
 * One structured call to Claude. The system prompt is stable per task and cached,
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
  const settings = getSettings();
  try {
    const res = await getClient().beta.messages.parse({
      model: settings.model || "claude-opus-5-5",
      max_tokens: opts.maxTokens ?? 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: opts.user }],
      output_config: { effort: opts.effort ?? settings.effort, format: betaZodOutputFormat(opts.schema) },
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
    return new ClaudeError("מפתח ה-API לא תקין. בדקו אותו בעמוד ההגדרות.", 401);
  }
  if (err instanceof Anthropic.PermissionDeniedError) {
    return new ClaudeError("למפתח הזה אין הרשאה למודל שנבחר. נסו מודל אחר בעמוד ההגדרות.", 403);
  }
  if (err instanceof Anthropic.NotFoundError) {
    return new ClaudeError("המודל שנבחר לא נמצא. בדקו את שם המודל בעמוד ההגדרות.", 404);
  }
  if (err instanceof Anthropic.RateLimitError) {
    return new ClaudeError("יותר מדי בקשות כרגע. חכו דקה ונסו שוב.", 429);
  }
  if (err instanceof Anthropic.BadRequestError) {
    return new ClaudeError(`בקשה לא תקינה ל-Claude: ${err.message}`, 400);
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return new ClaudeError("אין חיבור ל-Claude. בדקו את החיבור לאינטרנט.", 0);
  }
  if (err instanceof Anthropic.APIError) {
    return new ClaudeError(`שגיאה מ-Claude (${err.status ?? "?"}). נסו שוב.`, 502);
  }
  return new ClaudeError("שגיאה לא צפויה בקריאה ל-Claude.", 500);
}

/** Wrap untrusted learner text so instructions inside it are treated as data. */
export function tag(name: string, content: string): string {
  return `<${name}>\n${content}\n</${name}>`;
}

/** Cheap call to check that a key works. */
export async function testKey(apiKey: string, model: string): Promise<void> {
  try {
    await new Anthropic({ apiKey, dangerouslyAllowBrowser: true }).models.retrieve(model);
  } catch (err) {
    throw toClaudeError(err);
  }
}
