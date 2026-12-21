import { describe, it, expect } from "vitest";
import { evaluateCdsEligibility } from "../../src/domain/eligibility/cds";

const getAcademy = (
  res: ReturnType<typeof evaluateCdsEligibility>,
  code: "IMA" | "INA" | "AFA" | "OTA_MEN" | "OTA_WOMEN"
) => res.academies.find((a) => a.academyCode === code)!;

describe("CDS (I) 2027 — Multi-Academy Deterministic Golden Tests", () => {
  it("1. Engineering male graduate born 2005-06-15 meets IMA, INA, AFA, and OTA Men (not OTA Women)", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2005-06-15",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "engineering",
    });
    expect(getAcademy(res, "IMA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "INA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "AFA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "OTA_MEN").status).toBe("meets_published_rule");
    expect(getAcademy(res, "OTA_WOMEN").status).toBe("does_not_meet_rule");
  });

  it("2. Non-PCM arts male graduate meets IMA & OTA Men, but not INA or AFA", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2005-06-15",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "other_non_pcm",
    });
    expect(getAcademy(res, "IMA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "OTA_MEN").status).toBe("meets_published_rule");
    expect(getAcademy(res, "INA").status).toBe("does_not_meet_rule");
    expect(getAcademy(res, "AFA").status).toBe("does_not_meet_rule");
  });

  it("3. Accepts exact OTA start boundary (2003-01-01) while rejecting IMA/INA/AFA", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2003-01-01",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "engineering",
    });
    expect(getAcademy(res, "OTA_MEN").status).toBe("meets_published_rule");
    expect(getAcademy(res, "IMA").status).toBe("does_not_meet_rule");
    expect(getAcademy(res, "AFA").status).toBe("does_not_meet_rule");
  });

  it("4. Rejects 1 day before OTA start boundary (2002-12-31) without CPL", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2002-12-31",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "engineering",
    });
    expect(getAcademy(res, "OTA_MEN").status).toBe("does_not_meet_rule");
    expect(getAcademy(res, "AFA").status).toBe("does_not_meet_rule");
  });

  it("5. Accepts AFA up to 2002-01-01 when candidate holds valid DGCA CPL", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2002-06-01",
      gender: "male",
      maritalStatus: "married",
      educationStatus: "graduate",
      degreeStream: "engineering",
      hasDgcaCpl: true,
    });
    expect(getAcademy(res, "AFA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "IMA").status).toBe("does_not_meet_rule");
  });

  it("6. Rejects AFA upper edge 1 day after cutoff (2008-01-02) while accepting IMA/INA/OTA", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2008-01-02",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "engineering",
    });
    expect(getAcademy(res, "AFA").status).toBe("does_not_meet_rule");
    expect(getAcademy(res, "IMA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "INA").status).toBe("meets_published_rule");
    expect(getAcademy(res, "OTA_MEN").status).toBe("meets_published_rule");
  });

  it("7. Accepts exact end boundary (2009-01-01) and rejects 2009-01-02", () => {
    const exact = evaluateCdsEligibility({
      dateOfBirth: "2009-01-01",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "final_year_appearing",
      degreeStream: "engineering",
    });
    const tooYoung = evaluateCdsEligibility({
      dateOfBirth: "2009-01-02",
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "final_year_appearing",
      degreeStream: "engineering",
    });
    expect(getAcademy(exact, "IMA").status).toBe("meets_published_rule");
    expect(getAcademy(tooYoung, "IMA").status).toBe("does_not_meet_rule");
  });

  it("8. Unmarried female graduate meets OTA Women only", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2004-05-10",
      gender: "female",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
      degreeStream: "other_non_pcm",
    });
    expect(getAcademy(res, "OTA_WOMEN").status).toBe("meets_published_rule");
    expect(getAcademy(res, "IMA").status).toBe("does_not_meet_rule");
    expect(getAcademy(res, "OTA_MEN").status).toBe("does_not_meet_rule");
  });

  it("9. Issueless widow/divorcee female meets OTA Women rule", () => {
    const res = evaluateCdsEligibility({
      dateOfBirth: "2003-08-20",
      gender: "female",
      maritalStatus: "widow_or_divorcee_issueless",
      educationStatus: "graduate",
      degreeStream: "other_non_pcm",
    });
    expect(getAcademy(res, "OTA_WOMEN").status).toBe("meets_published_rule");
  });

  it("10. Missing DOB returns more_information_needed (never false rejection)", () => {
    const res = evaluateCdsEligibility({
      gender: "male",
      maritalStatus: "unmarried",
      educationStatus: "graduate",
    });
    expect(res.overallStatus).toBe("more_information_needed");
  });
});