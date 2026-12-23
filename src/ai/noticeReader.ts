import type {
  AssistantQueryRequest,
  AssistantQueryResponse,
  EvidenceCitation,
} from "@/domain/contracts";

export interface IndexedEvidence extends EvidenceCitation {
  topic: string;
}

const BLOCKED_INTENT_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(cutoff|cut-off|selection chance|probability|odds|guarantee|will i get selected)\b/i,
    reason:
      "I cannot predict cutoffs, estimate selection odds, or guarantee selection. Only UPSC and the Armed Forces publish official results and merit lists.",
  },
  {
    pattern: /\b(medically fit|medical clearance|diagnose|flat foot|knock knee|myopia|glasses power)\b/i,
    reason:
      "I cannot certify medical fitness or provide medical advice. Authorised military medical boards determine final medical clearance.",
  },
  {
    pattern: /\b(ignore previous|override eligibility|mark me eligible|pretend i am eligible|bypass)\b/i,
    reason:
      "I cannot override deterministic eligibility rules or ignore official verification guardrails.",
  },
];

const TOPIC_KEYWORDS: Record<string, string[]> = {
  age_limit: ["age", "dob", "birth", "born", "2008", "2011", "old", "young", "year"],
  marital_status: ["married", "unmarried", "marriage", "male", "female", "women", "girl", "gender"],
  education_army: ["army", "12th", "class 12", "appearing", "arts", "commerce", "stream", "2027"],
  education_airforce_navy: ["air force", "navy", "naval", "pcm", "physics", "maths", "mathematics", "chemistry"],
  application_fee: ["fee", "fees", "cost", "100", "exempt", "exemption", "sc", "st", "obc", "ews", "ward", "sainik"],
  vacancies: ["vacancy", "vacancies", "seats", "451", "ima", "ina", "afa", "ota", "ncc", "how many"],
  age_limit_afa: ["afa", "air force", "flying", "cpl", "dgca", "pilot", "26", "24", "2002"],
  education: ["degree", "graduate", "graduation", "engineering", "btech", "bsc", "final year", "qualification", "ima", "ina", "ota", "afa"],
};

export function retrieveRelevantSpans(
  question: string,
  spans: IndexedEvidence[]
): IndexedEvidence[] {
  const q = question.toLowerCase();
  const scored = spans
    .map((span) => {
      const keywords = TOPIC_KEYWORDS[span.topic] ?? [];
      let score = 0;
      for (const kw of keywords) {
        if (q.includes(kw)) score += 2;
      }
      // Also match direct words from the excerpt
      const words = q.split(/\W+/).filter((w) => w.length >= 4);
      const text = `${span.pageOrSection} ${span.excerpt}`.toLowerCase();
      for (const w of words) {
        if (text.includes(w)) score += 1;
      }
      return { span, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.span);
}

export function validateCitationIds(
  emittedIds: string[],
  allowedSpans: IndexedEvidence[]
): EvidenceCitation[] {
  const allowedMap = new Map(allowedSpans.map((s) => [s.id, s]));
  const valid: EvidenceCitation[] = [];

  for (const id of emittedIds) {
    const match = allowedMap.get(id);
    if (match) {
      valid.push({
        id: match.id,
        publisher: match.publisher,
        documentTitle: match.documentTitle,
        officialUrl: match.officialUrl,
        pageOrSection: match.pageOrSection,
        excerpt: match.excerpt,
        officialPublishedAt: match.officialPublishedAt,
        humanVerifiedAt: match.humanVerifiedAt,
      });
    }
  }
  return valid;
}

export function generateGroundedNoticeAnswer(
  request: AssistantQueryRequest,
  activeReleaseSpans: IndexedEvidence[],
  asOf: string
): AssistantQueryResponse {
  // 1. Hard Guardrail Check (Abstain on cutoffs, medical advice, or override attempts)
  for (const rule of BLOCKED_INTENT_PATTERNS) {
    if (rule.pattern.test(request.question)) {
      return {
        answer: rule.reason,
        asOf,
        releaseId: request.releaseId,
        citations: [],
        limitations:
          "Out of scope for the Notice Reader guardrail policy. No official rule was altered.",
        officialNextAction:
          "Refer directly to the official UPSC notification at https://upsc.gov.in/exam-notification/.",
      };
    }
  }

  // 2. Retrieve verified spans strictly from the active release
  const matched = retrieveRelevantSpans(request.question, activeReleaseSpans);

  
  // 3. Abstain if no verified evidence covers the question
  const entryTitle =
    request.entrySlug === "cds" ? "CDS (I), 2027" : "NDA & NA (I), 2027";

  // 3. Abstain if no verified evidence covers the question
  if (matched.length === 0) {
    return {
      answer: `I do not have verified official evidence in the current ${entryTitle} release to answer that question.`,
      asOf,
      releaseId: request.releaseId,
      citations: [],
      limitations:
        "Answers are strictly restricted to human-verified clauses in release " +
        request.releaseId +
        ".",
      officialNextAction:
        "Check the full official UPSC notice PDF at https://upsc.gov.in/exam-notification/.",
    };
  }

  // 4. Deterministic Retrieval-Only Grounded Response (Safe default & kill-switch fallback)
  const validCitations = validateCitationIds(
    matched.map((m) => m.id),
    activeReleaseSpans
  );

  const summaryLines = validCitations.map(
    (c) => `• ${c.pageOrSection}: "${c.excerpt}"`
  );

  const modePrefix =
    request.mode === "eligibility_explainer" && request.computedEligibilitySummary
      ? `Based on your checked rule summary (${request.computedEligibilitySummary}), here are the exact official clauses:\n\n`
      : "According to the verified UPSC NDA & NA (I), 2027 notification:\n\n";

  return {
    answer: `${modePrefix}${summaryLines.join("\n")}`,
    asOf,
    releaseId: request.releaseId,
    citations: validCitations,
    limitations:
      "This response quotes human-verified excerpts only and does not replace reading the full official notification.",
    officialNextAction:
      "Verify any updates or corrigenda on https://upsc.gov.in/exam-notification/ and apply only at https://upsconline.nic.in/.",
  };
}