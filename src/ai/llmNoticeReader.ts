import type {
  AssistantQueryRequest,
  AssistantQueryResponse,
} from "@/domain/contracts";
import {
  generateGroundedNoticeAnswer,
  retrieveRelevantSpans,
  validateCitationIds,
  type IndexedEvidence,
} from "./noticeReader";

export interface RawLlmPayload {
  answer: string;
  citedIds: string[];
  limitations?: string;
}

export type NoticeReaderEngineMode =
  | "llm_grounded"
  | "retrieval_fallback"
  | "guardrail_abstention";

export interface GroundedNoticeResult extends AssistantQueryResponse {
  engineMode: NoticeReaderEngineMode;
  fallbackReason?: string;
}

const PROHIBITED_OUTPUT_PATTERNS: RegExp[] = [
  /\b(cutoff will be|expected cutoff|guaranteed selection|you will be selected)\b/i,
  /\b(you are medically fit|medically cleared|approved for medical)\b/i,
  /https?:\/\/(?!upsc\.gov\.in|upsconline\.nic\.in)/i,
];

export function verifyLlmOutput(
  payload: RawLlmPayload,
  allowedSpans: IndexedEvidence[],
  request: AssistantQueryRequest,
  asOf: string
): { valid: true; response: GroundedNoticeResult } | { valid: false; reason: string } {
  if (!payload || typeof payload.answer !== "string" || payload.answer.trim().length < 10) {
    return { valid: false, reason: "Empty or invalid LLM answer text" };
  }

  if (!Array.isArray(payload.citedIds) || payload.citedIds.length === 0) {
    return { valid: false, reason: "LLM omitted required database citation IDs" };
  }

  for (const pattern of PROHIBITED_OUTPUT_PATTERNS) {
    if (pattern.test(payload.answer)) {
      return { valid: false, reason: "LLM output violated safety or URL policy" };
    }
  }

  // Every emitted citation ID MUST exist in the verified DB spans
  const hasUnknownId = payload.citedIds.some(
    (id) => !allowedSpans.some((span) => span.id === id)
  );
  if (hasUnknownId) {
    return { valid: false, reason: "LLM emitted an unverified or hallucinated citation ID" };
  }

  const validCitations = validateCitationIds(payload.citedIds, allowedSpans);
  if (validCitations.length === 0) {
    return { valid: false, reason: "No valid database citations remained after verification" };
  }

  return {
    valid: true,
    response: {
      answer: payload.answer.trim(),
      asOf,
      releaseId: request.releaseId,
      citations: validCitations,
      limitations:
        payload.limitations?.trim() ||
        "Generated strictly from human-verified official clauses. Always read the full UPSC notification.",
      officialNextAction:
        "Verify any updates or corrigenda on https://upsc.gov.in/exam-notification/ and apply only at https://upsconline.nic.in/.",
      engineMode: "llm_grounded",
    },
  };
}

export type LlmCaller = (
  prompt: string,
  allowedSpans: IndexedEvidence[]
) => Promise<RawLlmPayload>;

export async function callGeminiStructuredApi(
  prompt: string
): Promise<RawLlmPayload> {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 350,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              answer: { type: "STRING" },
              citedIds: { type: "ARRAY", items: { type: "STRING" } },
              limitations: { type: "STRING" },
            },
            required: ["answer", "citedIds"],
          },
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}`);
  }

  const json = await res.json();
  const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Empty Gemini response body");
  }

  return JSON.parse(text) as RawLlmPayload;
}

export async function answerNoticeQuestionWithLlmGate(
  request: AssistantQueryRequest,
  activeReleaseSpans: IndexedEvidence[],
  asOf: string,
  options?: {
    aiEnabled?: boolean;
    llmCaller?: LlmCaller;
  }
): Promise<GroundedNoticeResult> {
  // 1. Pre-LLM deterministic check (handles safety abstentions & out-of-scope questions first)
  const deterministic = generateGroundedNoticeAnswer(request, activeReleaseSpans, asOf);
  if (deterministic.citations.length === 0) {
    return {
      ...deterministic,
      engineMode: "guardrail_abstention",
    };
  }

  // 2. Kill switch check (defaults to safe retrieval-only mode)
  const aiEnabled = options?.aiEnabled ?? process.env.AI_ENABLED === "true";
  const hasKey = Boolean(options?.llmCaller || process.env.GEMINI_API_KEY);
  if (!aiEnabled || !hasKey) {
    return {
      ...deterministic,
      engineMode: "retrieval_fallback",
      fallbackReason: "AI_ENABLED kill switch off or API key not configured",
    };
  }

  // 3. Call LLM strictly constrained to the retrieved verified spans
  const matchedSpans = retrieveRelevantSpans(request.question, activeReleaseSpans);
  const evidenceBlock = matchedSpans
    .map((s) => `[ID: ${s.id}] (${s.pageOrSection}): ${s.excerpt}`)
    .join("\n");

  const prompt = [
    "You are a strict official-notice reader for Indian Defence exams.",
    "RULES:",
    "1. Answer ONLY using the verified clauses below. Do NOT invent dates, fees, cutoffs, or URLs.",
    "2. Never predict cutoffs, selection odds, or medical fitness.",
    "3. Return JSON with 'answer', 'citedIds' (ONLY exact IDs from the brackets below), and 'limitations'.",
    "",
    "VERIFIED CLAUSES:",
    evidenceBlock,
    "",
    `USER QUESTION: ${request.question}`,
  ].join("\n");

  try {
    const caller = options?.llmCaller ?? ((p: string) => callGeminiStructuredApi(p));
    const rawPayload = await caller(prompt, matchedSpans);
    const verified = verifyLlmOutput(rawPayload, matchedSpans, request, asOf);

    if (verified.valid) {
      return verified.response;
    }

    return {
      ...deterministic,
      engineMode: "retrieval_fallback",
      fallbackReason: verified.reason,
    };
  } catch (err) {
    return {
      ...deterministic,
      engineMode: "retrieval_fallback",
      fallbackReason: err instanceof Error ? err.message : "LLM provider error",
    };
  }
}