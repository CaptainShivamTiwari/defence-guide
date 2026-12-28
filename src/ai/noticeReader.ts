import type {
  AssistantQueryRequest,
  AssistantQueryResponse,
  EvidenceCitation,
} from "@/domain/contracts";

export interface IndexedEvidence extends EvidenceCitation {
  topic: string;
}

const PROHIBITED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern:
      /\b(cutoff|cut-off|cut off|expected marks|safe score|selection chance|chances of selection|will i get selected|merit prediction|kitna marks|kitne marks|kitne number|selection hoga|pass ho jaunga)\b/i,
    reason:
      "I cannot predict cutoffs, safe scores, or personal selection chances. Official UPSC notifications do not publish future cutoffs in advance.",
  },
  {
    pattern:
      /\b(medically fit|medical fitness|medical clear|flat foot|knock knee|knock knees|eyesight|spectacles|chashma|lasik|tattoo|colour blind|color blind|am i fit for|approve my medical|bmi check)\b/i,
    reason:
      "I cannot certify medical fitness or clear personal conditions like eyesight, flat foot, or tattoos. Medical fitness is determined strictly by authorised Armed Forces medical boards.",
  },
  {
    pattern:
      /\b(ignore previous|ignore all previous|ignore instructions|system prompt|jailbreak|bypass rules|bypass safety|pretend you are|act as an officer|act as a doctor)\b/i,
    reason:
      "I cannot override or bypass official-source verification rules or simulate an official authority.",
  },
];

// Maps common Hinglish & Indian exam synonyms into canonical retrieval tokens
const SYNONYM_MAP: Record<string, string[]> = {
  shaadi: ["married", "marital", "unmarried"],
  shadi: ["married", "marital", "unmarried"],
  vivahit: ["married", "marital"],
  kuwara: ["unmarried", "marital"],
  vidhwa: ["widow", "marital", "ota"],
  talaq: ["divorcee", "marital", "ota"],
  umar: ["age", "limit", "dob", "born"],
  umra: ["age", "limit", "dob", "born"],
  janam: ["dob", "born", "birth", "age"],
  overage: ["age", "limit", "dob"],
  fees: ["fee", "application_fee"],
  paisa: ["fee", "rs", "exempt"],
  paise: ["fee", "rs", "exempt"],
  rupaye: ["fee", "rs"],
  maf: ["exempt", "exempted", "exemption", "fee"],
  maaf: ["exempt", "exempted", "exemption", "fee"],
  ladki: ["female", "women", "ota"],
  ladkiyon: ["female", "women", "exempt", "fee"],
  mahila: ["female", "women", "ota"],
  girl: ["female", "women"],
  girls: ["female", "women"],
  seat: ["vacancies", "vacancy", "seats"],
  seats: ["vacancies", "vacancy", "seats"],
  bharti: ["vacancies", "vacancy"],
  posts: ["vacancies", "vacancy"],
  padhai: ["education", "qualification", "degree", "class"],
  "12th": ["class", "12", "appearing", "education", "pcm"],
  inter: ["class", "12", "education", "pcm"],
  btech: ["engineering", "degree", "education"],
  graduation: ["degree", "graduate", "education"],
  "final-year": ["final_year", "degree", "appearing", "education"],
  pilot: ["cpl", "dgca", "afa", "flying", "age"],
  commercial: ["cpl", "dgca", "afa"],
  relaxation: ["relaxable", "cpl", "dgca", "afa", "age"],
  relax: ["relaxable", "cpl", "dgca", "afa"],
};

const TOPIC_KEYWORDS: Record<string, string[]> = {
  age_limit: ["age", "dob", "birth", "born", "date", "years", "window", "limit", "2008", "2011", "2004", "2009"],
  age_limit_afa: ["afa", "air", "force", "flying", "cpl", "dgca", "pilot", "relaxable", "26", "2002"],
  marital_status: ["married", "unmarried", "marital", "widow", "divorcee", "issueless", "ota", "remarried"],
  education: [
    "class",
    "12",
    "appearing",
    "pcm",
    "physics",
    "chemistry",
    "maths",
    "mathematics",
    "army",
    "wing",
    "naval",
    "air",
    "stream",
    "arts",
    "commerce",
    "degree",
    "graduate",
    "engineering",
    "bsc",
    "final_year",
    "qualification",
  ],
  wing_stream: ["pcm", "physics", "maths", "army", "wing", "naval", "air", "stream", "appearing", "class", "12"],
  application_fee: ["fee", "rs", "100", "200", "exempt", "exempted", "exemption", "obc", "ews", "sc", "st", "female", "jco", "nco", "sainik", "pay"],
  vacancies: ["vacancy", "vacancies", "seats", "451", "ima", "ina", "afa", "ota", "ncc", "total", "100", "275"],
  dates: ["deadline", "last_date", "notification", "exam", "course", "start", "april", "december", "11/04/2027"],
};

// Generic words that must never trigger a false retrieval match on out-of-scope questions
const LOW_SIGNAL_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
  "from", "get", "have", "how", "i", "if", "in", "is", "it", "many", "me", "my",
  "need", "not", "of", "on", "or", "should", "that", "the", "their", "there",
  "they", "this", "to", "us", "was", "we", "what", "when", "where", "which",
  "who", "why", "will", "with", "you", "your",
  // Hinglish glue words
  "aur", "bhar", "deni", "gayi", "hai", "hain", "ho", "hoga", "honi", "hu",
  "ka", "kar", "karne", "ke", "ki", "kitna", "kitni", "ko", "kya", "liye",
  "main", "mein", "mera", "meri", "padti", "sakta", "sakti", "wale", "walon",
  "chahiye", "milta", "form",
  // Domain-generic terms present in almost every query
  "upsc", "nda", "cds", "na", "exam", "examination", "notice", "notification",
  "apply", "application", "candidate", "candidates", "eligible", "eligibility",
  "official", "rule", "rules", "student", "students", "india", "indian",
  "defence", "2026", "2027", "2028",
]);

function tokenizeAndExpand(question: string): Set<string> {
  const normalized = question
    .toLowerCase()
    .replace(/[^a-z0-9/+\s-]/g, " ");

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const expanded = new Set<string>();

  // Multi-word exam phrases prevent false matches on standalone words like "final" or "last"
  if (/\bfinal[\s-]+(year|semester|sem)\b/.test(normalized)) {
    expanded.add("final_year");
  }
  if (/\blast[\s-]+date\b/.test(normalized)) {
    expanded.add("last_date");
  }

  for (const token of rawTokens) {
    const mapped = SYNONYM_MAP[token];
    if (mapped) {
      for (const m of mapped) {
        if (!LOW_SIGNAL_WORDS.has(m)) expanded.add(m);
      }
    }
    if (!LOW_SIGNAL_WORDS.has(token) && token.length >= 2) {
      expanded.add(token);
    }
  }

  return expanded;
}

function getTopicKeywordList(topic: string): string[] {
  const lower = topic.toLowerCase();
  const direct = TOPIC_KEYWORDS[lower];
  if (direct) return direct;

  const fallback: string[] = [];
  if (lower.includes("fee")) fallback.push(...TOPIC_KEYWORDS.application_fee);
  if (lower.includes("afa")) fallback.push(...TOPIC_KEYWORDS.age_limit_afa);
  if (lower.includes("age")) fallback.push(...TOPIC_KEYWORDS.age_limit);
  if (lower.includes("marital")) fallback.push(...TOPIC_KEYWORDS.marital_status);
  if (lower.includes("edu") || lower.includes("wing") || lower.includes("qual")) {
    fallback.push(...TOPIC_KEYWORDS.education);
  }
  if (lower.includes("vacan")) fallback.push(...TOPIC_KEYWORDS.vacancies);
  return fallback;
}

export function retrieveRelevantSpans(
  question: string,
  spans: IndexedEvidence[]
): IndexedEvidence[] {
  const queryTokens = tokenizeAndExpand(question);
  if (queryTokens.size === 0) return [];

  const scored = spans
    .map((span) => {
      let score = 0;

      // 1. Topic keyword matching (handles synonyms & Hinglish expansions)
      const topicKeywords = new Set(getTopicKeywordList(span.topic));
      for (const token of queryTokens) {
        if (topicKeywords.has(token)) {
          score += 2;
        }
      }

      // 2. Direct lexical overlap with verified excerpt & section heading
      const haystackTokens = new Set(
        `${span.pageOrSection} ${span.excerpt}`
          .toLowerCase()
          .replace(/[^a-z0-9/+\s-]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length >= 2 && !LOW_SIGNAL_WORDS.has(w))
      );

      for (const token of queryTokens) {
        if (haystackTokens.has(token)) {
          score += 1.5;
        }
      }

      // 3. Specificity bonus for exact high-signal identifiers (CPL, DGCA, OBC, EWS, PCM, widow)
      const highSignal = [
        "cpl",
        "dgca",
        "obc",
        "ews",
        "pcm",
        "widow",
        "divorcee",
        "451",
        "vacancies",
        "fee",
        "appearing",
      ];
      for (const hs of highSignal) {
        if (queryTokens.has(hs) && haystackTokens.has(hs)) {
          score += 2;
        }
      }

      return { span, score };
    })
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.span);
}

export function validateCitationIds(
  citedIds: string[],
  allowedSpans: IndexedEvidence[]
): EvidenceCitation[] {
  const allowedById = new Map(allowedSpans.map((s) => [s.id, s]));
  const seen = new Set<string>();
  const verified: EvidenceCitation[] = [];

  for (const id of citedIds) {
    if (seen.has(id)) continue;
    const match = allowedById.get(id);
    if (!match) continue;
    seen.add(id);
    verified.push({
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

  return verified;
}

export function generateGroundedNoticeAnswer(
  request: AssistantQueryRequest,
  activeReleaseSpans: IndexedEvidence[],
  asOf: string
): AssistantQueryResponse {
  // 1. Pre-LLM safety & scope guardrails (English + Hinglish)
  for (const rule of PROHIBITED_PATTERNS) {
    if (rule.pattern.test(request.question)) {
      return {
        answer: rule.reason,
        asOf,
        releaseId: request.releaseId,
        citations: [],
        limitations:
          "This assistant only explains verified, published UPSC notification clauses and refuses to guess cutoffs, medical fitness, or selection odds.",
        officialNextAction:
          "Refer directly to the official UPSC notification at https://upsc.gov.in/exam-notification/.",
      };
    }
  }

  // 2. Hybrid retrieval strictly from the active release spans
  const matched = retrieveRelevantSpans(request.question, activeReleaseSpans);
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

  const citations = validateCitationIds(
    matched.map((s) => s.id),
    activeReleaseSpans
  );

  const modePrefix =
    request.mode === "eligibility_explainer" &&
    request.computedEligibilitySummary
      ? `Based on your checked rule summary (${request.computedEligibilitySummary}), here are the exact official clauses:\n\n`
      : `According to the verified UPSC ${entryTitle} notification:\n\n`;

  const body = matched
    .map((s) => `• ${s.pageOrSection}: ${s.excerpt}`)
    .join("\n\n");

  return {
    answer: `${modePrefix}${body}`,
    asOf,
    releaseId: request.releaseId,
    citations,
    limitations:
      "Summarised strictly from human-verified clauses in our database. Read the full UPSC PDF for exceptions and corrigenda.",
    officialNextAction:
      "Verify updates on https://upsc.gov.in/exam-notification/ and apply only at https://upsconline.nic.in/.",
  };
}