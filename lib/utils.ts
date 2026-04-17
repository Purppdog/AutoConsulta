import { TriageResult } from "@/types/triage";

export function parseTriageResult(text: string): {
  cleanText: string;
  result: TriageResult | null;
} {
  const match = text.match(/<TRIAGE_RESULT>([\s\S]*?)<\/TRIAGE_RESULT>/);
  if (!match) return { cleanText: text, result: null };

  try {
    const result: TriageResult = JSON.parse(match[1].trim());
    const cleanText = text
      .replace(/<TRIAGE_RESULT>[\s\S]*?<\/TRIAGE_RESULT>/, "")
      .trim();
    return { cleanText, result };
  } catch {
    return { cleanText: text, result: null };
  }
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}
