import type { EvidenceCitation } from "../contracts";
import type {
  CdsAcademyVerdict,
  CdsEligibilityRequest,
  CdsEligibilityResponse,
  RuleEvaluationResult,
} from "../cdsContracts";

const RELEASE_ID = "cds-2027-i-v1";
const AS_OF = "2026-12-21";
const OFFICIAL_URL = "https://upsc.gov.in/exam-notification/";

const CITATIONS: Record<string, EvidenceCitation> = {
  imaInaAge: {
    id: "upsc-cds-2027-i-ima-ina-age",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "Combined Defence Services Examination (I), 2027 (Notice 4/2027-CDS-I)",
    officialUrl: OFFICIAL_URL,
    pageOrSection: "Age Limits — IMA & INA",
    excerpt:
      "Unmarried male candidates born not earlier than 1st January, 2004 and not later than 1st January, 2009 only are eligible for IMA and INA.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: AS_OF,
  },
  afaAge: {
    id: "upsc-cds-2027-i-afa-age",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "Combined Defence Services Examination (I), 2027 (Notice 4/2027-CDS-I)",
    officialUrl: OFFICIAL_URL,
    pageOrSection: "Age Limits — Air Force Academy (AFA)",
    excerpt:
      "20 to 24 years as on 1st January, 2028 (born 01/01/2004 to 01/01/2008). Relaxable up to 26 years (born 01/01/2002 to 01/01/2008) for valid DGCA Commercial Pilot Licence holders. Candidates under 25 must be unmarried.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: AS_OF,
  },
  otaAge: {
    id: "upsc-cds-2027-i-ota-age",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "Combined Defence Services Examination (I), 2027 (Notice 4/2027-CDS-I)",
    officialUrl: OFFICIAL_URL,
    pageOrSection: "Age Limits — Officers' Training Academy (OTA Men & Women)",
    excerpt:
      "19 to 25 years (born not earlier than 1st January, 2003 and not later than 1st January, 2009). Unmarried men for SSC (Men); unmarried women, issueless widows or issueless divorcees (not remarried) for SSC (Women NT).",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: AS_OF,
  },
  education: {
    id: "upsc-cds-2027-i-education",
    publisher: "Union Public Service Commission (UPSC)",
    documentTitle: "Combined Defence Services Examination (I), 2027 (Notice 4/2027-CDS-I)",
    officialUrl: OFFICIAL_URL,
    pageOrSection: "Educational Qualifications — All Academies",
    excerpt:
      "IMA & OTA: Degree of a recognised University or equivalent. INA: Degree in Engineering (or B.Sc. with Physics & Class 12 PCM). AFA: Degree with Physics and Mathematics at 10+2 level or B.E./B.Tech. Final-year students may apply provisionally.",
    officialPublishedAt: "2026-12-02",
    humanVerifiedAt: AS_OF,
  },
};

function inRange(dob: string, start: string, end: string): boolean {
  return dob >= start && dob <= end;
}

export function evaluateCdsEligibility(
  input: CdsEligibilityRequest
): CdsEligibilityResponse {
  const { dateOfBirth, gender, maritalStatus, educationStatus, degreeStream, hasDgcaCpl } =
    input;

  const missingCore = !dateOfBirth || !gender || !maritalStatus || !educationStatus;

  const hasDegree =
    educationStatus === "graduate" || educationStatus === "final_year_appearing";
  const appearingNote =
    educationStatus === "final_year_appearing"
      ? " Final-year candidates apply provisionally and must submit passing proof by the academy deadline."
      : "";

  const evaluateAcademy = (
    academyCode: CdsAcademyVerdict["academyCode"],
    academyName: string,
    vacancies: number,
    courseInfo: string,
    dobStart: string,
    dobEnd: string,
    citation: EvidenceCitation,
    checks: {
      genderOk: boolean;
      genderFailMsg: string;
      maritalOk: boolean;
      maritalFailMsg: string;
      streamCheck: "ok" | "fail" | "missing";
      streamFailMsg: string;
    }
  ): CdsAcademyVerdict => {
    if (!dateOfBirth || !gender || !maritalStatus || !educationStatus) {
      return {
        academyCode,
        academyName,
        vacancies,
        courseInfo,
        status: "more_information_needed",
        reasons: ["Enter DOB, gender, marital status, and education status to evaluate this academy."],
        citations: [citation, CITATIONS.education],
      };
    }

    const fails: string[] = [];
    if (!checks.genderOk) fails.push(checks.genderFailMsg);
    if (!checks.maritalOk) fails.push(checks.maritalFailMsg);
    if (!inRange(dateOfBirth, dobStart, dobEnd)) {
      fails.push(`DOB (${dateOfBirth}) is outside the published window (${dobStart} to ${dobEnd}).`);
    }
    if (!hasDegree) {
      fails.push("A recognised university degree (or final-year appearing status) is required.");
    } else if (checks.streamCheck === "fail") {
      fails.push(checks.streamFailMsg);
    }

    if (fails.length > 0) {
      return {
        academyCode,
        academyName,
        vacancies,
        courseInfo,
        status: "does_not_meet_rule",
        reasons: fails,
        citations: [citation, CITATIONS.education],
      };
    }

    if (checks.streamCheck === "missing") {
      return {
        academyCode,
        academyName,
        vacancies,
        courseInfo,
        status: "more_information_needed",
        reasons: ["Select your degree stream / Class 12 PCM status to confirm technical eligibility."],
        citations: [citation, CITATIONS.education],
      };
    }

    return {
      academyCode,
      academyName,
      vacancies,
      courseInfo,
      status: "meets_published_rule",
      reasons: [
        `Meets published age (${dobStart}–${dobEnd}), gender, marital, and education criteria.${appearingNote}`,
      ],
      citations: [citation, CITATIONS.education],
    };
  };

  const afaStart = hasDgcaCpl ? "2002-01-01" : "2004-01-01";
  const afaMarriedAllowed =
    maritalStatus === "unmarried" ||
    (maritalStatus === "married" && !!dateOfBirth && dateOfBirth <= "2003-01-01");

  const academies: CdsAcademyVerdict[] = [
    evaluateAcademy(
      "IMA",
      "Indian Military Academy (IMA), Dehradun",
      100,
      "164th (DE) Course — Jan 2028",
      "2004-01-01",
      "2009-01-01",
      CITATIONS.imaInaAge,
      {
        genderOk: gender === "male",
        genderFailMsg: "IMA via CDS is open to male candidates only.",
        maritalOk: maritalStatus === "unmarried",
        maritalFailMsg: "IMA requires unmarried candidates.",
        streamCheck: "ok",
        streamFailMsg: "",
      }
    ),
    evaluateAcademy(
      "INA",
      "Indian Naval Academy (INA), Ezhimala",
      26,
      "Executive / Hydro Branch — Jan 2028",
      "2004-01-01",
      "2009-01-01",
      CITATIONS.imaInaAge,
      {
        genderOk: gender === "male",
        genderFailMsg: "INA via CDS is open to male candidates only.",
        maritalOk: maritalStatus === "unmarried",
        maritalFailMsg: "INA requires unmarried candidates.",
        streamCheck: !degreeStream
          ? "missing"
          : degreeStream === "engineering" || degreeStream === "bsc_physics_with_12_pcm"
          ? "ok"
          : "fail",
        streamFailMsg:
          "INA requires an Engineering degree (or B.Sc. with Physics and Class 12 PCM).",
      }
    ),
    evaluateAcademy(
      "AFA",
      "Air Force Academy (AFA), Hyderabad",
      32,
      "223 F(P) Pre-Flying Course — Jan 2028",
      afaStart,
      "2008-01-01",
      CITATIONS.afaAge,
      {
        genderOk: gender === "male",
        genderFailMsg: "AFA via CDS is open to male candidates only.",
        maritalOk: afaMarriedAllowed,
        maritalFailMsg: "AFA candidates below 25 years of age must be unmarried.",
        streamCheck: !degreeStream
          ? "missing"
          : degreeStream === "engineering" ||
            degreeStream === "bsc_physics_with_12_pcm" ||
            degreeStream === "other_with_12_pcm"
          ? "ok"
          : "fail",
        streamFailMsg: "AFA requires Physics & Mathematics at 10+2 level or a B.E./B.Tech. degree.",
      }
    ),
    evaluateAcademy(
      "OTA_MEN",
      "Officers' Training Academy (OTA), Chennai — Men",
      275,
      "127th SSC (Men) (NT) — Apr 2028",
      "2003-01-01",
      "2009-01-01",
      CITATIONS.otaAge,
      {
        genderOk: gender === "male",
        genderFailMsg: "OTA SSC (Men) is open to male candidates only.",
        maritalOk: maritalStatus === "unmarried",
        maritalFailMsg: "OTA SSC (Men) requires unmarried male candidates.",
        streamCheck: "ok",
        streamFailMsg: "",
      }
    ),
    evaluateAcademy(
      "OTA_WOMEN",
      "Officers' Training Academy (OTA), Chennai — Women",
      18,
      "41st SSC Women (NT) — Apr 2028",
      "2003-01-01",
      "2009-01-01",
      CITATIONS.otaAge,
      {
        genderOk: gender === "female",
        genderFailMsg: "OTA SSC (Women) is open to female candidates only.",
        maritalOk:
          maritalStatus === "unmarried" || maritalStatus === "widow_or_divorcee_issueless",
        maritalFailMsg:
          "OTA SSC (Women) requires unmarried women, or issueless widows/divorcees who have not remarried.",
        streamCheck: "ok",
        streamFailMsg: "",
      }
    ),
  ];

  const eligibleCount = academies.filter((a) => a.status === "meets_published_rule").length;
  const missingCount = academies.filter((a) => a.status === "more_information_needed").length;

  let overallStatus: CdsEligibilityResponse["overallStatus"] = "does_not_meet_rules";
  let summary =
    "Entered details do not match published rules for any CDS (I), 2027 academy. Review the academy breakdown below.";

  if (missingCore || (eligibleCount === 0 && missingCount > 0)) {
    overallStatus = "more_information_needed";
    summary = "Complete all required fields to check your eligibility across all 5 CDS academies.";
  } else if (eligibleCount > 0) {
    overallStatus = "meets_published_rules";
    summary = `Matches published rules for ${eligibleCount} of 5 CDS (I), 2027 academy tracks. Review academy-specific details below.`;
  }

const ruleBreakdown: RuleEvaluationResult[] = academies.map((a) => ({
    ruleId: `cds-${a.academyCode.toLowerCase()}`,
    label: a.academyName,
    outcome:
      a.status === "meets_published_rule"
        ? "meets"
        : a.status === "does_not_meet_rule"
        ? "does_not_meet"
        : "more_information_needed",
    explanation: a.reasons.join(" "),
    citationId: a.citations[0]?.id ?? "upsc-cds-2027-i-education",
  }));

  return {
    entrySlug: "cds",
    releaseId: RELEASE_ID,
    asOf: AS_OF,
    overallStatus,
    summary,
    academies,
    ruleBreakdown,
  };
}