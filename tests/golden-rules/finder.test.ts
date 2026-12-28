import { describe, it, expect } from "vitest";
import { evaluateAllEntries } from "../../src/domain/finder";

const DEC_28_2026 = new Date("2026-12-28T13:00:00+05:30");

function getTrack(summary: ReturnType<typeof evaluateAllEntries>, id: string) {
  const found = summary.tracks.find((t) => t.trackId === id);
  if (!found) throw new Error(`Missing track ${id}`);
  return found;
}

describe("Unified Multi-Entry Finder — 12 Tracks Across 4 Entries", () => {
  it("1. Qualifies Class 12 PCM male candidate for both NDA wings only", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2009-08-15",
        gender: "male",
        maritalStatus: "unmarried",
        educationStatus: "class12_appearing",
        stream: "pcm_12",
      },
      DEC_28_2026
    );
    expect(getTrack(res, "nda-army").status).toBe("meets_published_rule");
    expect(getTrack(res, "nda-af-navy").status).toBe("meets_published_rule");
    expect(getTrack(res, "cds-ima").status).toBe("does_not_meet_rule");
    expect(getTrack(res, "navy-ssc-gsx").status).toBe("does_not_meet_rule");
  });

  it("2. Qualifies non-PCM Class 12 female candidate for NDA Army Wing only", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2009-08-15",
        gender: "female",
        maritalStatus: "unmarried",
        educationStatus: "class12_passed",
        stream: "non_pcm_12",
      },
      DEC_28_2026
    );
    expect(getTrack(res, "nda-army").status).toBe("meets_published_rule");
    expect(getTrack(res, "nda-af-navy").status).toBe("does_not_meet_rule");
  });

  it("3. Maps ECE male graduate (2003-05-10) accurately across CDS, AFCAT & Navy SSC", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2003-05-10",
        gender: "male",
        maritalStatus: "unmarried",
        educationStatus: "graduate",
        stream: "engineering_ece_elec",
      },
      DEC_28_2026
    );
    expect(getTrack(res, "cds-ota-men").status).toBe("meets_published_rule");
    expect(getTrack(res, "cds-ima").status).toBe("does_not_meet_rule");
    expect(getTrack(res, "afcat-ground-tech").status).toBe("meets_published_rule");
    expect(getTrack(res, "navy-ssc-gsx").status).toBe("meets_published_rule");
    expect(getTrack(res, "navy-ssc-elec").status).toBe("meets_published_rule");
    expect(getTrack(res, "cds-ota-women").status).toBe("does_not_meet_rule");
  });

  it("4. Applies DGCA CPL relaxation up to 26 yrs for CDS AFA and AFCAT Flying", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2002-06-15",
        gender: "male",
        maritalStatus: "unmarried",
        educationStatus: "graduate",
        stream: "engineering_other",
        hasDgcaCpl: true,
      },
      DEC_28_2026
    );
    expect(getTrack(res, "cds-afa").status).toBe("meets_published_rule");
    expect(getTrack(res, "afcat-flying").status).toBe("meets_published_rule");
  });

  it("5. Rejects CDS AFA and AFCAT Flying at 2002-06-15 without DGCA CPL", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2002-06-15",
        gender: "male",
        maritalStatus: "unmarried",
        educationStatus: "graduate",
        stream: "engineering_other",
        hasDgcaCpl: false,
      },
      DEC_28_2026
    );
    expect(getTrack(res, "cds-afa").status).toBe("does_not_meet_rule");
    expect(getTrack(res, "afcat-flying").status).toBe("does_not_meet_rule");
  });

  it("6. Allows issueless widow/divorcee female candidate for CDS OTA (Women) only", () => {
    const res = evaluateAllEntries(
      {
        dateOfBirth: "2005-03-01",
        gender: "female",
        maritalStatus: "widow_or_divorcee_issueless",
        educationStatus: "graduate",
        stream: "other_non_pcm",
      },
      DEC_28_2026
    );
    expect(getTrack(res, "cds-ota-women").status).toBe("meets_published_rule");
    expect(getTrack(res, "cds-ota-men").status).toBe("does_not_meet_rule");
    expect(getTrack(res, "afcat-ground-nontech").status).toBe("does_not_meet_rule");
  });

  it("7. Shows Indian Navy SSC Jan 2028 as upcoming on 28 Dec 2026", () => {
    const res = evaluateAllEntries({}, DEC_28_2026);
    const navy = getTrack(res, "navy-ssc-gsx");
    expect(navy.lifecycle.state).toBe("upcoming");
    expect(navy.lifecycle.badgeLabel).toContain("01 Jan 2027");
  });

  it("8. Transitions Indian Navy SSC Jan 2028 to open on 05 Jan 2027", () => {
    const res = evaluateAllEntries({}, new Date("2027-01-05T10:00:00+05:30"));
    const navy = getTrack(res, "navy-ssc-gsx");
    expect(navy.lifecycle.state).toBe("open");
    expect(navy.lifecycle.showApplyButton).toBe(true);
  });

  it("9. Shows AFCAT 01/2027 exam countdown as 34 days on 28 Dec 2026", () => {
    const res = evaluateAllEntries({}, DEC_28_2026);
    const afcat = getTrack(res, "afcat-flying");
    expect(afcat.lifecycle.state).toBe("closed_exam_upcoming");
    expect(afcat.lifecycle.daysUntilExam).toBe(34);
  });

  it("10. Returns more_information_needed across all 12 tracks when input is empty", () => {
    const res = evaluateAllEntries({}, DEC_28_2026);
    expect(res.totalTracks).toBe(12);
    expect(res.eligibleCount).toBe(0);
    expect(res.incompleteCount).toBe(12);
  });
});