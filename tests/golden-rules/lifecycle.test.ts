import { describe, it, expect } from "vitest";
import {
  evaluateCycleLifecycle,
  VERIFIED_CYCLES,
} from "../../src/domain/lifecycle";

describe("Cycle Lifecycle Engine — IST Deadline & Exam Countdown Boundaries", () => {
  it("1. Returns upcoming before notification date", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.nda,
      new Date("2026-12-01T10:00:00+05:30")
    );
    expect(res.state).toBe("upcoming");
    expect(res.showApplyButton).toBe(false);
  });

  it("2. Returns open when more than 7 days remain before deadline", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.nda,
      new Date("2026-12-10T10:00:00+05:30")
    );
    expect(res.state).toBe("open");
    expect(res.showApplyButton).toBe(true);
    expect(res.daysUntilDeadline).toBe(12);
  });

  it("3. Switches to closing_soon at exact 7-day threshold", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.cds,
      new Date("2026-12-15T18:00:00+05:30")
    );
    expect(res.state).toBe("closing_soon");
    expect(res.showApplyButton).toBe(true);
  });

  it("4. Remains closing_soon 1 minute before IST deadline", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.nda,
      new Date("2026-12-22T17:59:00+05:30")
    );
    expect(res.state).toBe("closing_soon");
    expect(res.showApplyButton).toBe(true);
  });

  it("5. Transitions to closed_exam_upcoming 1 minute after IST deadline", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.nda,
      new Date("2026-12-22T18:01:00+05:30")
    );
    expect(res.state).toBe("closed_exam_upcoming");
    expect(res.showApplyButton).toBe(false);
  });

  it("6. Computes exact IST countdown on 2026-12-24 (108 days to 2027-04-11)", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.cds,
      new Date("2026-12-24T13:00:00+05:30")
    );
    expect(res.state).toBe("closed_exam_upcoming");
    expect(res.daysUntilExam).toBe(108);
    expect(res.showApplyButton).toBe(false);
  });

  it("7. Returns exam_day during exam window", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.nda,
      new Date("2027-04-11T10:00:00+05:30")
    );
    expect(res.state).toBe("exam_day");
    expect(res.daysUntilExam).toBe(0);
  });

  it("8. Returns exam_complete after exam window closes", () => {
    const res = evaluateCycleLifecycle(
      VERIFIED_CYCLES.cds,
      new Date("2027-04-11T17:01:00+05:30")
    );
    expect(res.state).toBe("exam_complete");
    expect(res.showApplyButton).toBe(false);
  });
});