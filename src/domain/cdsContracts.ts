import { z } from "zod";
import { RuleEvaluationResultSchema, type EvidenceCitation } from "./contracts";

export type RuleEvaluationResult = z.infer<typeof RuleEvaluationResultSchema>;
export const CdsEligibilityRequestSchema = z.object({
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
    .optional(),
  gender: z.enum(["male", "female"]).optional(),
  maritalStatus: z
    .enum(["unmarried", "married", "widow_or_divorcee_issueless"])
    .optional(),
  educationStatus: z
    .enum(["graduate", "final_year_appearing", "not_graduate"])
    .optional(),
  degreeStream: z
    .enum(["engineering", "bsc_physics_with_12_pcm", "other_with_12_pcm", "other_non_pcm"])
    .optional(),
  hasDgcaCpl: z.boolean().optional(),
});

export type CdsEligibilityRequest = z.infer<typeof CdsEligibilityRequestSchema>;

export interface CdsAcademyVerdict {
  academyCode: "IMA" | "INA" | "AFA" | "OTA_MEN" | "OTA_WOMEN";
  academyName: string;
  vacancies: number;
  courseInfo: string;
  status: "meets_published_rule" | "does_not_meet_rule" | "more_information_needed";
  reasons: string[];
  citations: EvidenceCitation[];
}

export interface CdsEligibilityResponse {
  entrySlug: "cds";
  releaseId: string;
  asOf: string;
  overallStatus:
    | "meets_published_rules"
    | "does_not_meet_rules"
    | "more_information_needed";
  summary: string;
  academies: CdsAcademyVerdict[];
  ruleBreakdown: RuleEvaluationResult[];
}