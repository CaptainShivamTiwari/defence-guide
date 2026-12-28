export type CycleLifecycleState =
  | "upcoming"
  | "open"
  | "closing_soon"
  | "closed_exam_upcoming"
  | "exam_day"
  | "exam_complete";

export interface CycleSchedule {
  entrySlug: "nda" | "cds";
  title: string;
  noticeNumber: string;
  notificationDateIso: string;
  applicationDeadlineIso: string;
  examDateIso: string;
  examEndIso: string;
  displayDeadline: string;
  displayExamDate: string;
  officialApplyUrl: string;
  officialNoticesUrl: string;
}

export interface CycleLifecycleResult {
  state: CycleLifecycleState;
  badgeLabel: string;
  headline: string;
  detail: string;
  daysUntilDeadline: number | null;
  daysUntilExam: number | null;
  showApplyButton: boolean;
  ctaLabel: string;
  ctaUrl: string;
}

export const VERIFIED_CYCLES: Record<"nda" | "cds", CycleSchedule> = {
  nda: {
    entrySlug: "nda",
    title: "NDA & NA (I), 2027",
    noticeNumber: "UPSC Notice 3/2027 NDA-I",
    notificationDateIso: "2026-12-02T00:00:00+05:30",
    applicationDeadlineIso: "2026-12-22T18:00:00+05:30",
    examDateIso: "2027-04-11T09:00:00+05:30",
    examEndIso: "2027-04-11T17:00:00+05:30",
    displayDeadline: "22/12/2026 (6:00 PM IST)",
    displayExamDate: "11/04/2027",
    officialApplyUrl: "https://upsconline.nic.in/",
    officialNoticesUrl: "https://upsc.gov.in/exam-notification/",
  },
  cds: {
    entrySlug: "cds",
    title: "CDS (I), 2027",
    noticeNumber: "UPSC Notice 4/2027-CDS-I",
    notificationDateIso: "2026-12-02T00:00:00+05:30",
    applicationDeadlineIso: "2026-12-22T18:00:00+05:30",
    examDateIso: "2027-04-11T09:00:00+05:30",
    examEndIso: "2027-04-11T17:00:00+05:30",
    displayDeadline: "22/12/2026 (6:00 PM IST)",
    displayExamDate: "11/04/2027",
    officialApplyUrl: "https://upsconline.nic.in/",
    officialNoticesUrl: "https://upsc.gov.in/exam-notification/",
  },
};

function istDateUtcMs(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? "1970");
  const month = Number(parts.find((p) => p.type === "month")?.value ?? "1");
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  return Date.UTC(year, month - 1, day);
}

function diffIstDays(from: Date, to: Date): number {
  return Math.round((istDateUtcMs(to) - istDateUtcMs(from)) / 86_400_000);
}

export function evaluateCycleLifecycle(
  cycle: CycleSchedule,
  now: Date = new Date()
): CycleLifecycleResult {
  const notifDate = new Date(cycle.notificationDateIso);
  const deadlineDate = new Date(cycle.applicationDeadlineIso);
  const examStart = new Date(cycle.examDateIso);
  const examEnd = new Date(cycle.examEndIso);

  const nowMs = now.getTime();
  const daysUntilDeadline = diffIstDays(now, deadlineDate);
  const daysUntilExam = diffIstDays(now, examStart);

  if (nowMs < notifDate.getTime()) {
    return {
      state: "upcoming",
      badgeLabel: "Upcoming Cycle",
      headline: `Notification expected soon (${cycle.noticeNumber})`,
      detail: `Check the official UPSC portal for notification release and corrigenda.`,
      daysUntilDeadline,
      daysUntilExam,
      showApplyButton: false,
      ctaLabel: "Check Official UPSC Notices ↗",
      ctaUrl: cycle.officialNoticesUrl,
    };
  }

  if (nowMs <= deadlineDate.getTime()) {
    const msLeft = deadlineDate.getTime() - nowMs;
    const isClosingSoon = msLeft <= 7 * 86_400_000;
    const daysLabel =
      daysUntilDeadline === 0
        ? "Closes today at 6:00 PM IST"
        : `${daysUntilDeadline} day${daysUntilDeadline === 1 ? "" : "s"} left`;

    return {
      state: isClosingSoon ? "closing_soon" : "open",
      badgeLabel: isClosingSoon ? `Closing Soon · ${daysLabel}` : `Applications Open · ${daysLabel}`,
      headline: isClosingSoon
        ? `Applications closing soon — deadline ${cycle.displayDeadline}`
        : `Applications open until ${cycle.displayDeadline}`,
      detail: `Written exam scheduled for ${cycle.displayExamDate}. Apply only on the official UPSC portal.`,
      daysUntilDeadline,
      daysUntilExam,
      showApplyButton: true,
      ctaLabel: "Apply on Official UPSC Portal ↗",
      ctaUrl: cycle.officialApplyUrl,
    };
  }

  if (nowMs < examStart.getTime()) {
    return {
      state: "closed_exam_upcoming",
      badgeLabel: `Apps Closed · Exam in ${daysUntilExam}d`,
      headline: `Applications closed on ${cycle.displayDeadline}`,
      detail: `Written exam is scheduled for ${cycle.displayExamDate} (${daysUntilExam} day${daysUntilExam === 1 ? "" : "s"} away). Use the Notice Reader and local checklist below to prepare.`,
      daysUntilDeadline: null,
      daysUntilExam,
      showApplyButton: false,
      ctaLabel: "Read Official UPSC Notices ↗",
      ctaUrl: cycle.officialNoticesUrl,
    };
  }

  if (nowMs <= examEnd.getTime()) {
    return {
      state: "exam_day",
      badgeLabel: "Exam Day",
      headline: `Written examination is today (${cycle.displayExamDate})`,
      detail: "Refer strictly to your official e-Admit Card and UPSC exam-day instructions.",
      daysUntilDeadline: null,
      daysUntilExam: 0,
      showApplyButton: false,
      ctaLabel: "Open Official UPSC Portal ↗",
      ctaUrl: cycle.officialNoticesUrl,
    };
  }

  return {
    state: "exam_complete",
    badgeLabel: "Exam Complete",
    headline: `Written exam concluded on ${cycle.displayExamDate}`,
    detail: "Track results, SSB notifications, and next-cycle notices directly on UPSC.",
    daysUntilDeadline: null,
    daysUntilExam: null,
    showApplyButton: false,
    ctaLabel: "Check UPSC Results & Notices ↗",
    ctaUrl: cycle.officialNoticesUrl,
  };
}