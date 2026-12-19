import type {
  EligibilityRequest,
  EligibilityResponse,
  EvidenceCitation,
} from "../contracts";

type RuleResult = EligibilityResponse["results"][number];

const NDA_2027_I_CITATIONS: EvidenceCitation[] = [
  {
    id: "upsc-nda-2027-i-age",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "National Defence Academy and Naval Academy Examination (I), 2027 (Notice 3/2027 NDA-I)",
    officialUrl: "https://upsc.gov.in/exam-notification/",
    pageOrSection: "Page 7 — Age Limits",
    excerpt:
      "Only unmarried male/female candidates born not earlier than 01st July, 2008 and not later than 01st July, 2011 are eligible.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: "2026-12-18",
  },
  {
    id: "upsc-nda-2027-i-marital",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "National Defence Academy and Naval Academy Examination (I), 2027 (Notice 3/2027 NDA-I)",
    officialUrl: "https://upsc.gov.in/exam-notification/",
    pageOrSection: "Pages 7–8 — Marital Status",
    excerpt:
      "Only unmarried male/female candidates are eligible. Candidates must undertake not to marry until they complete their full training.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: "2026-12-18",
  },
  {
    id: "upsc-nda-2027-i-edu-army",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "National Defence Academy and Naval Academy Examination (I), 2027 (Notice 3/2027 NDA-I)",
    officialUrl: "https://upsc.gov.in/exam-notification/",
    pageOrSection: "Page 8 — Educational Qualifications (Army Wing)",
    excerpt:
      "12th Class pass of the 10+2 pattern of School Education or equivalent examination conducted by a State Education Board or a University. Candidates appearing in 12th Class can also apply (proof of passing required by 24/12/2027).",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: "2026-12-18",
  },
  {
    id: "upsc-nda-2027-i-edu-af-navy",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "National Defence Academy and Naval Academy Examination (I), 2027 (Notice 3/2027 NDA-I)",
    officialUrl: "https://upsc.gov.in/exam-notification/",
    pageOrSection: "Page 8 — Educational Qualifications (Air Force & Naval Wings)",
    excerpt:
      "12th Class pass with Physics, Chemistry and Mathematics of the 10+2 pattern of School Education or equivalent conducted by a State Education Board or a University.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: "2026-12-18",
  },
];

const DOB_MIN = "2008-07-01";
const DOB_MAX = "2011-07-01";
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function evaluateNdaEligibility(
  input: EligibilityRequest
): EligibilityResponse {
  const results: RuleResult[] = [];

  // 1. Age / Date of Birth Rule (Inclusive: 2008-07-01 to 2011-07-01)
  if (!input.dateOfBirth || !ISO_DATE_REGEX.test(input.dateOfBirth)) {
    results.push({
      ruleId: "nda-age-dob",
      label: "Date of Birth Window (01 Jul 2008 – 01 Jul 2011)",
      outcome: "more_information_needed",
      explanation:
        "Enter your Date of Birth (YYYY-MM-DD) to check against the published inclusive window: 01/07/2008 to 01/07/2011.",
      citationId: "upsc-nda-2027-i-age",
    });
  } else if (input.dateOfBirth >= DOB_MIN && input.dateOfBirth <= DOB_MAX) {
    results.push({
      ruleId: "nda-age-dob",
      label: "Date of Birth Window (01 Jul 2008 – 01 Jul 2011)",
      outcome: "meets",
      explanation: `Entered DOB (${input.dateOfBirth}) falls within the inclusive published window (${DOB_MIN} to ${DOB_MAX}).`,
      citationId: "upsc-nda-2027-i-age",
    });
  } else {
    results.push({
      ruleId: "nda-age-dob",
      label: "Date of Birth Window (01 Jul 2008 – 01 Jul 2011)",
      outcome: "does_not_meet",
      explanation: `Entered DOB (${input.dateOfBirth}) is outside the inclusive published window (${DOB_MIN} to ${DOB_MAX}).`,
      citationId: "upsc-nda-2027-i-age",
    });
  }

  // 2. Marital Status Rule
  if (!input.maritalStatus) {
    results.push({
      ruleId: "nda-marital-status",
      label: "Marital Status",
      outcome: "more_information_needed",
      explanation:
        "Select your marital status. Published rule requires candidates to be unmarried.",
      citationId: "upsc-nda-2027-i-marital",
    });
  } else if (input.maritalStatus === "unmarried") {
    results.push({
      ruleId: "nda-marital-status",
      label: "Marital Status",
      outcome: "meets",
      explanation:
        "Unmarried status matches the published rule. Candidates must also remain unmarried until full training is completed.",
      citationId: "upsc-nda-2027-i-marital",
    });
  } else {
    results.push({
      ruleId: "nda-marital-status",
      label: "Marital Status",
      outcome: "does_not_meet",
      explanation:
        "Published rule states only unmarried male/female candidates are eligible.",
      citationId: "upsc-nda-2027-i-marital",
    });
  }

  // 3. Education — Army Wing
  const edu = input.educationStatus;
  if (!edu) {
    results.push({
      ruleId: "nda-edu-army",
      label: "Education — Army Wing",
      outcome: "more_information_needed",
      explanation:
        "Select your education status. Army Wing requires Class 12 pass or appearing in Class 12.",
      citationId: "upsc-nda-2027-i-edu-army",
    });
  } else if (edu === "class_12_passed" || edu === "graduate") {
    results.push({
      ruleId: "nda-edu-army",
      label: "Education — Army Wing",
      outcome: "meets",
      explanation:
        "Class 12 pass (or higher) satisfies the Army Wing educational requirement (any stream).",
      citationId: "upsc-nda-2027-i-edu-army",
    });
  } else if (edu === "class_12_appearing") {
    results.push({
      ruleId: "nda-edu-army",
      label: "Education — Army Wing",
      outcome: "meets",
      explanation:
        "Candidates appearing in Class 12 can apply, provided proof of passing is submitted by 24/12/2027.",
      citationId: "upsc-nda-2027-i-edu-army",
    });
  } else if (edu === "class_10") {
    results.push({
      ruleId: "nda-edu-army",
      label: "Education — Army Wing",
      outcome: "does_not_meet",
      explanation:
        "Students below Class 12 (including Class 10 or Class 11 appearing) are not eligible for this cycle.",
      citationId: "upsc-nda-2027-i-edu-army",
    });
  } else {
    results.push({
      ruleId: "nda-edu-army",
      label: "Education — Army Wing",
      outcome: "requires_official_verification",
      explanation:
        "Verify whether your qualification is recognized as equivalent to 10+2 by a State Education Board or University.",
      citationId: "upsc-nda-2027-i-edu-army",
    });
  }

  // 4. Education — Air Force & Naval Wings (Requires PCM)
  if (!edu) {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "more_information_needed",
      explanation:
        "Select your education status and whether you have Physics, Chemistry, and Mathematics (PCM).",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  } else if (edu === "class_10") {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "does_not_meet",
      explanation:
        "Class 12 pass/appearing with Physics, Chemistry, and Mathematics is required.",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  } else if (edu === "other") {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "requires_official_verification",
      explanation:
        "Verify 10+2 equivalence with Physics, Chemistry, and Mathematics against the official UPSC notice.",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  } else if (input.hasPhysicsAndMaths === undefined) {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "more_information_needed",
      explanation:
        "Indicate whether you have studied Physics, Chemistry, and Mathematics (PCM) in Class 12.",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  } else if (input.hasPhysicsAndMaths === true) {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "meets",
      explanation:
        edu === "class_12_appearing"
          ? "Class 12 appearing with PCM meets the published rule (proof of passing required by 24/12/2027)."
          : "Class 12 with PCM meets the Air Force Wing, Naval Wing, and 10+2 Cadet Entry (INA) requirement.",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  } else {
    results.push({
      ruleId: "nda-edu-af-navy",
      label: "Education — Air Force & Naval Wings (PCM)",
      outcome: "does_not_meet",
      explanation:
        "Air Force Wing, Naval Wing, and INA Cadet Entry require Physics, Chemistry, and Mathematics (PCM). You may still check the Army Wing.",
      citationId: "upsc-nda-2027-i-edu-af-navy",
    });
  }

  // Overall honest summary message
  const hasMismatch = results.some((r) => r.outcome === "does_not_meet");
  const hasMissing = results.some(
    (r) =>
      r.outcome === "more_information_needed" ||
      r.outcome === "requires_official_verification"
  );

  let overallMessage =
    "No mismatch found in the published rules checked. Final eligibility, medical fitness, and document verification are decided solely by UPSC and the Armed Forces.";
  if (hasMismatch) {
    overallMessage =
      "One or more published rules did not match your entered details. Review the rule-by-rule breakdown below (for example, Army Wing does not require PCM).";
  } else if (hasMissing) {
    overallMessage =
      "More information or official verification is needed to complete all published rule checks.";
  }

  return {
    releaseId: "nda-2027-i-v1",
    asOf: "2026-12-18",
    overallMessage,
    results,
    citations: NDA_2027_I_CITATIONS,
  };
}