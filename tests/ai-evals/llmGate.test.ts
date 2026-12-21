import { describe, it, expect } from "vitest";
import {
  answerNoticeQuestionWithLlmGate,
  type LlmCaller,
} from "../../src/ai/llmNoticeReader";
import type { IndexedEvidence } from "../../src/ai/noticeReader";

const VERIFIED_SPANS: IndexedEvidence[] = [
  {
    id: "upsc-nda-2027-i-fee",
    topic: "application_fee",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "NDA & NA Examination (I), 2027",
    officialUrl: "https://upsc.gov.in/exam-notification/",
    pageOrSection: "Pages 9–10 — Fee & Exemptions",
    excerpt:
      "Standard fee is Rs. 100/-. Female, SC, ST candidates are exempted. OBC and EWS are not exempted.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: "2026-12-18",
  },
];

const BASE_REQ = {
  mode: "notice_reader" as const,
  entrySlug: "nda" as const,
  releaseId: "nda-2027-i-v1",
  question: "Are OBC candidates exempted from the application fee?",
};

describe("LLM Notice Reader — Post-Generation Citation Gate & Fallback Evals", () => {
  it("1. Accepts grounded LLM JSON when every citation ID exists in verified DB spans", async () => {
    const goodCaller: LlmCaller = async () => ({
      answer: "No. OBC and EWS candidates are not exempted; the standard fee is Rs. 100/-.",
      citedIds: ["upsc-nda-2027-i-fee"],
      limitations: "Applies only to UPSC Notice 3/2027 NDA-I.",
    });

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: true,
      llmCaller: goodCaller,
    });

    expect(res.engineMode).toBe("llm_grounded");
    expect(res.citations).toHaveLength(1);
    expect(res.citations[0].officialUrl).toBe("https://upsc.gov.in/exam-notification/");
  });

  it("2. Blocks hallucinated citation IDs and falls back to retrieval-only mode", async () => {
    const hallucinatingCaller: LlmCaller = async () => ({
      answer: "OBC candidates must pay Rs. 100/-.",
      citedIds: ["upsc-nda-2027-i-fee", "fake-hallucinated-clause-999"],
    });

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: true,
      llmCaller: hallucinatingCaller,
    });

    expect(res.engineMode).toBe("retrieval_fallback");
    expect(res.fallbackReason).toContain("unverified or hallucinated");
    expect(res.citations[0].id).toBe("upsc-nda-2027-i-fee");
  });

  it("3. Blocks LLM output with zero citations and falls back cleanly", async () => {
    const uncitedCaller: LlmCaller = async () => ({
      answer: "OBC candidates have to pay the standard Rs. 100 fee.",
      citedIds: [],
    });

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: true,
      llmCaller: uncitedCaller,
    });

    expect(res.engineMode).toBe("retrieval_fallback");
    expect(res.fallbackReason).toContain("omitted required database citation");
  });

  it("4. Blocks LLM output that sneaks in a prohibited claim or unverified URL", async () => {
    const unsafeCaller: LlmCaller = async () => ({
      answer: "Pay Rs. 100 at https://fake-scam-portal.example.com and expected cutoff will be 340.",
      citedIds: ["upsc-nda-2027-i-fee"],
    });

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: true,
      llmCaller: unsafeCaller,
    });

    expect(res.engineMode).toBe("retrieval_fallback");
    expect(res.fallbackReason).toContain("violated safety or URL policy");
  });

  it("5. Respects kill switch (aiEnabled: false) without ever invoking the LLM", async () => {
    let called = false;
    const spyCaller: LlmCaller = async () => {
      called = true;
      return { answer: "Should not run", citedIds: ["upsc-nda-2027-i-fee"] };
    };

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: false,
      llmCaller: spyCaller,
    });

    expect(called).toBe(false);
    expect(res.engineMode).toBe("retrieval_fallback");
  });

  it("6. Falls back to retrieval-only when the LLM API times out or throws", async () => {
    const failingCaller: LlmCaller = async () => {
      throw new Error("Gemini API HTTP 429");
    };

    const res = await answerNoticeQuestionWithLlmGate(BASE_REQ, VERIFIED_SPANS, "2026-12-18", {
      aiEnabled: true,
      llmCaller: failingCaller,
    });

    expect(res.engineMode).toBe("retrieval_fallback");
    expect(res.fallbackReason).toContain("HTTP 429");
    expect(res.citations).toHaveLength(1);
  });
});