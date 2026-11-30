import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { ClaudeError, toClaudeError } from "./claude";

export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new ClaudeError("גוף הבקשה אינו JSON תקין.", 400);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new ClaudeError("הבקשה לא תקינה או ארוכה מדי.", 400);
  return parsed.data;
}

export function errorResponse(err: unknown) {
  const e = toClaudeError(err);
  if (e.status >= 500) console.error("[claude]", err);
  return NextResponse.json({ error: e.message }, { status: e.status });
}
