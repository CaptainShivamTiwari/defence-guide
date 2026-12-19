import { describe, it, expect } from "vitest";
import { evaluateNdaEligibility } from "../../src/domain/eligibility/nda";

describe("NDA & NA (I) 2027 — Deterministic Eligibility Golden Tests", () => {
  const baseValid = {
    entrySlug: "nda" as const,
    cycleId: "nda-2027-i",
    dateOfBirth: "2009-05-15",
    educationStatus: "class_12_passed" as const,
    hasPhysicsAndMaths: true,
    maritalStatus: "unmarried" as const,
  };

  const getRule = (
    res: ReturnType<typeof evaluateNdaEligibility>,
    ruleId: string
  ) => res.results.find((r) => r.ruleId === ruleId);

  it("1. Rejects DOB 1 day before cutoff (2008-06-30)", () => {
    const res = evaluateNdaEligibility({ ...baseValid, dateOfBirth: "2008-06-30" });
    expect(getRule(res, "nda-age-dob")?.outcome).toBe("does_not_meet");
  });

  it("2. Accepts exact start boundary DOB (2008-07-01)", () => {
    const res = evaluateNdaEligibility({ ...baseValid, dateOfBirth: "2008-07-01" });
    expect(getRule(res, "nda-age-dob")?.outcome).toBe("meets");
  });

  it("3. Accepts exact end boundary DOB (2011-07-01)", () => {
    const res = evaluateNdaEligibility({ ...baseValid, dateOfBirth: "2011-07-01" });
    expect(getRule(res, "nda-age-dob")?.outcome).toBe("meets");
  });

  it("4. Rejects DOB 1 day after cutoff (2011-07-02)", () => {
    const res = evaluateNdaEligibility({ ...baseValid, dateOfBirth: "2011-07-02" });
    expect(getRule(res, "nda-age-dob")?.outcome).toBe("does_not_meet");
  });

  it("5. Missing DOB returns more_information_needed (never does_not_meet)", () => {
    const res = evaluateNdaEligibility({ ...baseValid, dateOfBirth: undefined });
    expect(getRule(res, "nda-age-dob")?.outcome).toBe("more_information_needed");
  });

  it("6. Non-PCM Class 12 meets Army Wing but does not meet Air Force/Navy", () => {
    const res = evaluateNdaEligibility({ ...baseValid, hasPhysicsAndMaths: false });
    expect(getRule(res, "nda-edu-army")?.outcome).toBe("meets");
    expect(getRule(res, "nda-edu-af-navy")?.outcome).toBe("does_not_meet");
  });

  it("7. Class 12 appearing with PCM meets both wings and mentions 24/12/2027 deadline", () => {
    const res = evaluateNdaEligibility({
      ...baseValid,
      educationStatus: "class_12_appearing",
      hasPhysicsAndMaths: true,
    });
    expect(getRule(res, "nda-edu-army")?.outcome).toBe("meets");
    expect(getRule(res, "nda-edu-af-navy")?.outcome).toBe("meets");
    expect(getRule(res, "nda-edu-army")?.explanation).toContain("24/12/2027");
  });

  it("8. Married candidate does not meet marital status rule", () => {
    const res = evaluateNdaEligibility({ ...baseValid, maritalStatus: "married" });
    expect(getRule(res, "nda-marital-status")?.outcome).toBe("does_not_meet");
  });
});