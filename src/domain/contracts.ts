import { z } from "zod";

// 1. Official Citation Shape (Every fact and AI answer must use this)
export const EvidenceCitationSchema = z.object({
  id: z.string(),
  publisher: z.string(),
  documentTitle: z.string(),
  officialUrl: z.string().url(),
  pageOrSection: z.string(),
  excerpt: z.string(),
  officialPublishedAt: z.string().nullable(),
  humanVerifiedAt: z.string(),
});

// 2. Deterministic Eligibility Outcomes (Never a guaranteed "Yes")
export const RuleOutcomeSchema = z.enum([
  "meets",
  "does_not_meet",
  "more_information_needed",
  "requires_official_verification",
  "not_applicable",
]);

export const RuleEvaluationResultSchema = z.object({
  ruleId: z.string(),
  label: z.string(),
  outcome: RuleOutcomeSchema,
  explanation: z.string(),
  citationId: z.string(),
});

// 3. Eligibility Check Request & Response (Sent via POST body, NEVER in URL)
export const EligibilityRequestSchema = z.object({
  entrySlug: z.literal("nda"),
  cycleId: z.string(),
  dateOfBirth: z.string().optional(), // YYYY-MM-DD (never logged or saved on server)
  educationStatus: z.enum(["class_10", "class_12_appearing", "class_12_passed", "graduate", "other"]).optional(),
  hasPhysicsAndMaths: z.boolean().optional(),
  maritalStatus: z.enum(["unmarried", "married"]).optional(),
});

export const EligibilityResponseSchema = z.object({
  releaseId: z.string(),
  asOf: z.string(),
  overallMessage: z.string(), // e.g., "No mismatch found in the published rules checked."
  results: z.array(RuleEvaluationResultSchema),
  citations: z.array(EvidenceCitationSchema),
});

// 4. Grounded AI Assistant Contract (Track B)
export const AssistantQueryRequestSchema = z.object({
  mode: z.enum(["notice_reader", "eligibility_explainer"]),
  entrySlug: z.enum(["nda", "cds"]),
  releaseId: z.string(),
  question: z.string().min(3).max(500),
  // Only pass computed rule summaries here—NEVER raw DOB or personal info
  computedEligibilitySummary: z.string().optional(),
});

export const AssistantQueryResponseSchema = z.object({
  answer: z.string(),
  asOf: z.string(),
  releaseId: z.string(),
  citations: z.array(EvidenceCitationSchema),
  limitations: z.string(),
  officialNextAction: z.string(),
});

export type EvidenceCitation = z.infer<typeof EvidenceCitationSchema>;
export type EligibilityRequest = z.infer<typeof EligibilityRequestSchema>;
export type EligibilityResponse = z.infer<typeof EligibilityResponseSchema>;
export type AssistantQueryRequest = z.infer<typeof AssistantQueryRequestSchema>;
export type AssistantQueryResponse = z.infer<typeof AssistantQueryResponseSchema>;