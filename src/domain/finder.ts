import {
  evaluateCycleLifecycle,
  type CycleLifecycleResult,
  type CycleSchedule,
} from "./lifecycle";

export type EducationLevel =
  | "class12_appearing"
  | "class12_passed"
  | "final_year_degree"
  | "graduate";

export type AcademicStream =
  | "pcm_12"
  | "non_pcm_12"
  | "engineering_ece_elec"
  | "engineering_mech_civil"
  | "engineering_other"
  | "other_with_12_pcm"
  | "other_non_pcm";

export interface FinderInput {
  dateOfBirth?: string;
  gender?: "male" | "female";
  maritalStatus?: "unmarried" | "married" | "widow_or_divorcee_issueless";
  educationStatus?: EducationLevel;
  stream?: AcademicStream;
  hasDgcaCpl?: boolean;
}

export type TrackEligibilityStatus =
  | "meets_published_rule"
  | "does_not_meet_rule"
  | "more_information_needed";

export type VerificationStatus = "human_verified" | "confirm_official_pdf";

export interface EntryTrackResult {
  trackId: string;
  entryName: string;
  academyOrBranch: string;
  vacanciesLabel: string;
  selectionMode: string;
  status: TrackEligibilityStatus;
  reasons: string[];
  caveat?: string;
  verificationStatus: VerificationStatus;
  lifecycle: CycleLifecycleResult;
  internalRoute?: "/nda" | "/cds";
  officialUrl: string;
}

export interface FinderSummary {
  totalTracks: number;
  eligibleCount: number;
  ineligibleCount: number;
  incompleteCount: number;
  openOrUpcomingEligibleCount: number;
  tracks: EntryTrackResult[];
}

const AFCAT_CYCLE: CycleSchedule = {
  entrySlug: "cds",
  title: "AFCAT 01/2027",
  noticeNumber: "IAF AFCAT 01/2027",
  notificationDateIso: "2026-11-12T11:00:00+05:30",
  applicationDeadlineIso: "2026-12-18T23:00:00+05:30",
  examDateIso: "2027-01-31T10:00:00+05:30",
  examEndIso: "2027-01-31T12:00:00+05:30",
  displayDeadline: "18/12/2026 (11:00 PM IST)",
  displayExamDate: "31/01/2027",
  officialApplyUrl: "https://afcat.edcil.co.in/",
  officialNoticesUrl: "https://afcat.edcil.co.in/",
};

const NAVY_SSC_CYCLE: CycleSchedule = {
  entrySlug: "cds",
  title: "Indian Navy SSC Officer Jan 2028 (ST 28)",
  noticeNumber: "Indian Navy ST 28",
  notificationDateIso: "2027-01-01T00:00:00+05:30",
  applicationDeadlineIso: "2027-02-04T23:59:00+05:30",
  examDateIso: "2027-12-20T09:00:00+05:30",
  examEndIso: "2027-12-20T18:00:00+05:30",
  displayDeadline: "04/02/2027",
  displayExamDate: "No Written Exam (Degree Shortlist + SSB)",
  officialApplyUrl: "https://www.joinindiannavy.gov.in/",
  officialNoticesUrl: "https://www.joinindiannavy.gov.in/",
};

const NDA_CYCLE: CycleSchedule = {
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
};

const CDS_CYCLE: CycleSchedule = {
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
};

function isBetween(dob: string, start: string, end: string): boolean {
  return dob >= start && dob <= end;
}

function isEngineering(stream: AcademicStream): boolean {
  return (
    stream === "engineering_ece_elec" ||
    stream === "engineering_mech_civil" ||
    stream === "engineering_other"
  );
}

function hasPcm12(stream: AcademicStream): boolean {
  return (
    stream === "pcm_12" ||
    stream === "other_with_12_pcm" ||
    isEngineering(stream)
  );
}

function isGradOrFinal(edu: EducationLevel): boolean {
  return edu === "final_year_degree" || edu === "graduate";
}

function evaluateLifecycleWithCustomCopy(
  cycle: CycleSchedule,
  now: Date,
  upcomingNote?: string
): CycleLifecycleResult {
  const base = evaluateCycleLifecycle(cycle, now);
  if (base.state === "upcoming" && upcomingNote) {
    return {
      ...base,
      badgeLabel: "Opens Soon · 01 Jan 2027",
      headline: `Online portal opens on 01/01/2027 (closes ${cycle.displayDeadline})`,
      detail: upcomingNote,
      ctaLabel: "Open Join Indian Navy Portal ↗",
    };
  }
  return base;
}

export function evaluateAllEntries(
  input: FinderInput,
  now: Date = new Date()
): FinderSummary {
  const {
    dateOfBirth,
    gender,
    maritalStatus,
    educationStatus,
    stream,
    hasDgcaCpl = false,
  } = input;

  const missingCore = !dateOfBirth || !gender || !maritalStatus || !educationStatus;

  const ndaLifecycle = evaluateLifecycleWithCustomCopy(NDA_CYCLE, now);
  const cdsLifecycle = evaluateLifecycleWithCustomCopy(CDS_CYCLE, now);
  const afcatLifecycle = evaluateLifecycleWithCustomCopy(AFCAT_CYCLE, now);
  const navyLifecycle = evaluateLifecycleWithCustomCopy(
    NAVY_SSC_CYCLE,
    now,
    "Shortlisting is based on degree marks followed by SSB interview — no written exam."
  );

  function buildTrack(params: {
    trackId: string;
    entryName: string;
    academyOrBranch: string;
    vacanciesLabel: string;
    selectionMode: string;
    dobStart: string;
    dobEnd: string;
    dobLabel: string;
    allowFemale: boolean;
    allowMale: boolean;
    allowWidowDivorceeFemale?: boolean;
    requiresGrad: boolean;
    checkStream?: (s: AcademicStream) => { ok: boolean; reason: string };
    verificationStatus: VerificationStatus;
    lifecycle: CycleLifecycleResult;
    internalRoute?: "/nda" | "/cds";
    officialUrl: string;
    caveat?: string;
  }): EntryTrackResult {
    if (missingCore || !dateOfBirth || !gender || !maritalStatus || !educationStatus) {
      return {
        trackId: params.trackId,
        entryName: params.entryName,
        academyOrBranch: params.academyOrBranch,
        vacanciesLabel: params.vacanciesLabel,
        selectionMode: params.selectionMode,
        status: "more_information_needed",
        reasons: ["Enter DOB, gender, marital status, and education level to check this track."],
        caveat: params.caveat,
        verificationStatus: params.verificationStatus,
        lifecycle: params.lifecycle,
        internalRoute: params.internalRoute,
        officialUrl: params.officialUrl,
      };
    }

    const failures: string[] = [];
    const passes: string[] = [];

    if (!isBetween(dateOfBirth, params.dobStart, params.dobEnd)) {
      failures.push(`DOB outside ${params.dobLabel} (${params.dobStart} to ${params.dobEnd}).`);
    } else {
      passes.push(`DOB falls within ${params.dobLabel}.`);
    }

    if (gender === "male" && !params.allowMale) {
      failures.push("This entry track is open only to female candidates.");
    } else if (gender === "female" && !params.allowFemale) {
      failures.push("This entry track is open only to male candidates.");
    }

    const maritalOk =
      maritalStatus === "unmarried" ||
      (params.allowWidowDivorceeFemale === true &&
        gender === "female" &&
        maritalStatus === "widow_or_divorcee_issueless");

    if (!maritalOk) {
      failures.push("Marital status does not satisfy published notification clause.");
    }

    if (params.requiresGrad && !isGradOrFinal(educationStatus)) {
      failures.push("Requires final-year degree status or completed graduation.");
    }

    let needsStream = false;
    if (params.checkStream) {
      if (!stream) {
        needsStream = true;
      } else {
        const res = params.checkStream(stream);
        if (!res.ok) failures.push(res.reason);
        else passes.push(res.reason);
      }
    }

    if (failures.length > 0) {
      return {
        trackId: params.trackId,
        entryName: params.entryName,
        academyOrBranch: params.academyOrBranch,
        vacanciesLabel: params.vacanciesLabel,
        selectionMode: params.selectionMode,
        status: "does_not_meet_rule",
        reasons: failures,
        caveat: params.caveat,
        verificationStatus: params.verificationStatus,
        lifecycle: params.lifecycle,
        internalRoute: params.internalRoute,
        officialUrl: params.officialUrl,
      };
    }

    if (needsStream) {
      return {
        trackId: params.trackId,
        entryName: params.entryName,
        academyOrBranch: params.academyOrBranch,
        vacanciesLabel: params.vacanciesLabel,
        selectionMode: params.selectionMode,
        status: "more_information_needed",
        reasons: ["Select your academic stream / degree discipline to finalize this track."],
        caveat: params.caveat,
        verificationStatus: params.verificationStatus,
        lifecycle: params.lifecycle,
        internalRoute: params.internalRoute,
        officialUrl: params.officialUrl,
      };
    }

    return {
      trackId: params.trackId,
      entryName: params.entryName,
      academyOrBranch: params.academyOrBranch,
      vacanciesLabel: params.vacanciesLabel,
      selectionMode: params.selectionMode,
      status: "meets_published_rule",
      reasons: passes.length > 0 ? passes : ["Matches published DOB, gender, marital, and education criteria."],
      caveat: params.caveat,
      verificationStatus: params.verificationStatus,
      lifecycle: params.lifecycle,
      internalRoute: params.internalRoute,
      officialUrl: params.officialUrl,
    };
  }

  const tracks: EntryTrackResult[] = [
    buildTrack({
      trackId: "nda-army",
      entryName: "NDA & NA (I), 2027",
      academyOrBranch: "Army Wing",
      vacanciesLabel: "UPSC 3/2027 NDA-I",
      selectionMode: "Written (11 Apr 2027) + SSB",
      dobStart: "2008-07-01",
      dobEnd: "2011-07-01",
      dobLabel: "NDA window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: false,
      verificationStatus: "human_verified",
      lifecycle: ndaLifecycle,
      internalRoute: "/nda",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "nda-af-navy",
      entryName: "NDA & NA (I), 2027",
      academyOrBranch: "Air Force & Naval Wings",
      vacanciesLabel: "UPSC 3/2027 NDA-I",
      selectionMode: "Written (11 Apr 2027) + SSB",
      dobStart: "2008-07-01",
      dobEnd: "2011-07-01",
      dobLabel: "NDA window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: false,
      checkStream: (s) =>
        hasPcm12(s)
          ? { ok: true, reason: "Satisfies Class 12 PCM requirement." }
          : { ok: false, reason: "Air Force & Naval Wings require Class 12 Physics & Maths (PCM)." },
      verificationStatus: "human_verified",
      lifecycle: ndaLifecycle,
      internalRoute: "/nda",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "cds-ima",
      entryName: "CDS (I), 2027",
      academyOrBranch: "Indian Military Academy (IMA)",
      vacanciesLabel: "100 tentative",
      selectionMode: "3 Written Papers + SSB",
      dobStart: "2004-01-01",
      dobEnd: "2009-01-01",
      dobLabel: "IMA window",
      allowMale: true,
      allowFemale: false,
      requiresGrad: true,
      verificationStatus: "human_verified",
      lifecycle: cdsLifecycle,
      internalRoute: "/cds",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "cds-ina",
      entryName: "CDS (I), 2027",
      academyOrBranch: "Indian Naval Academy (INA)",
      vacanciesLabel: "26 tentative",
      selectionMode: "3 Written Papers + SSB",
      dobStart: "2004-01-01",
      dobEnd: "2009-01-01",
      dobLabel: "INA window",
      allowMale: true,
      allowFemale: false,
      requiresGrad: true,
      checkStream: (s) =>
        isEngineering(s)
          ? { ok: true, reason: "Engineering degree satisfies INA clause." }
          : { ok: false, reason: "INA requires an engineering degree (B.E./B.Tech.)." },
      verificationStatus: "human_verified",
      lifecycle: cdsLifecycle,
      internalRoute: "/cds",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "cds-afa",
      entryName: "CDS (I), 2027",
      academyOrBranch: "Air Force Academy (AFA)",
      vacanciesLabel: "32 tentative",
      selectionMode: "3 Written Papers + SSB + CPSS",
      dobStart: hasDgcaCpl ? "2002-01-01" : "2004-01-01",
      dobEnd: "2008-01-01",
      dobLabel: hasDgcaCpl ? "AFA CPL relaxed window" : "AFA standard window",
      allowMale: true,
      allowFemale: false,
      requiresGrad: true,
      checkStream: (s) =>
        hasPcm12(s)
          ? { ok: true, reason: "Degree with Class 12 PCM / Engineering satisfies AFA rule." }
          : { ok: false, reason: "AFA requires Engineering or Graduation with Class 12 Physics & Maths." },
      verificationStatus: "human_verified",
      lifecycle: cdsLifecycle,
      internalRoute: "/cds",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "cds-ota-men",
      entryName: "CDS (I), 2027",
      academyOrBranch: "Officers' Training Academy (Men)",
      vacanciesLabel: "275 tentative",
      selectionMode: "2 Written Papers + SSB",
      dobStart: "2003-01-01",
      dobEnd: "2009-01-01",
      dobLabel: "OTA (Men) window",
      allowMale: true,
      allowFemale: false,
      requiresGrad: true,
      verificationStatus: "human_verified",
      lifecycle: cdsLifecycle,
      internalRoute: "/cds",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "cds-ota-women",
      entryName: "CDS (I), 2027",
      academyOrBranch: "Officers' Training Academy (Women)",
      vacanciesLabel: "18 tentative",
      selectionMode: "2 Written Papers + SSB",
      dobStart: "2003-01-01",
      dobEnd: "2009-01-01",
      dobLabel: "OTA (Women) window",
      allowMale: false,
      allowFemale: true,
      allowWidowDivorceeFemale: true,
      requiresGrad: true,
      verificationStatus: "human_verified",
      lifecycle: cdsLifecycle,
      internalRoute: "/cds",
      officialUrl: "https://upsconline.nic.in/",
    }),
    buildTrack({
      trackId: "afcat-flying",
      entryName: "AFCAT 01/2027",
      academyOrBranch: "Flying Branch (SSC)",
      vacanciesLabel: "284 total posts (incl. GD)",
      selectionMode: "Online Exam (31 Jan 2027) + AFSB + CPSS",
      dobStart: hasDgcaCpl ? "2002-01-02" : "2004-01-02",
      dobEnd: "2008-01-01",
      dobLabel: hasDgcaCpl ? "AFCAT Flying CPL window" : "AFCAT Flying window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: true,
      checkStream: (s) =>
        hasPcm12(s)
          ? { ok: true, reason: "Meets degree + Class 12 PCM / B.E. baseline." }
          : { ok: false, reason: "Flying Branch requires Class 12 Physics & Maths + eligible degree." },
      caveat: "Confirm branch-wise minimum percentage (60%) on the official AFCAT 01/2027 PDF.",
      verificationStatus: "confirm_official_pdf",
      lifecycle: afcatLifecycle,
      officialUrl: "https://afcat.edcil.co.in/",
    }),
    buildTrack({
      trackId: "afcat-ground-tech",
      entryName: "AFCAT 01/2027",
      academyOrBranch: "Ground Duty — Technical (PC/SSC)",
      vacanciesLabel: "Part of 284 posts",
      selectionMode: "Online Exam (31 Jan 2027) + AFSB",
      dobStart: "2002-01-02",
      dobEnd: "2008-01-01",
      dobLabel: "AFCAT Ground Duty window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: true,
      checkStream: (s) =>
        isEngineering(s)
          ? { ok: true, reason: "Engineering degree aligns with Technical branch." }
          : { ok: false, reason: "Ground Duty (Technical) requires an eligible engineering degree." },
      caveat: "Verify exact AE(L)/AE(M) branch list and 60% marks threshold on official PDF.",
      verificationStatus: "confirm_official_pdf",
      lifecycle: afcatLifecycle,
      officialUrl: "https://afcat.edcil.co.in/",
    }),
    buildTrack({
      trackId: "afcat-ground-nontech",
      entryName: "AFCAT 01/2027",
      academyOrBranch: "Ground Duty — Non-Technical (PC/SSC)",
      vacanciesLabel: "Part of 284 posts",
      selectionMode: "Online Exam (31 Jan 2027) + AFSB",
      dobStart: "2002-01-02",
      dobEnd: "2008-01-01",
      dobLabel: "AFCAT Ground Duty window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: true,
      caveat: "Check branch-wise percentage (Admin/Logistics/Weapon Systems) on official PDF.",
      verificationStatus: "confirm_official_pdf",
      lifecycle: afcatLifecycle,
      officialUrl: "https://afcat.edcil.co.in/",
    }),
    buildTrack({
      trackId: "navy-ssc-gsx",
      entryName: "Indian Navy SSC Jan 2028 (ST 28)",
      academyOrBranch: "Executive — GS(X) / Hydro",
      vacanciesLabel: "80 tentative (of 270 total)",
      selectionMode: "No Written Exam (Degree Shortlist + SSB)",
      dobStart: "2003-01-02",
      dobEnd: "2008-07-01",
      dobLabel: "Navy GS(X) window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: true,
      checkStream: (s) =>
        isEngineering(s)
          ? { ok: true, reason: "B.E./B.Tech. meets GS(X) stream requirement (60% min)." }
          : { ok: false, reason: "Executive GS(X)/Hydro requires B.E./B.Tech. with minimum 60% marks." },
      caveat: "Opens 01 Jan 2027! Cross-check exact ST 28 PDF on joinindiannavy.gov.in before applying.",
      verificationStatus: "confirm_official_pdf",
      lifecycle: navyLifecycle,
      officialUrl: "https://www.joinindiannavy.gov.in/",
    }),
    buildTrack({
      trackId: "navy-ssc-elec",
      entryName: "Indian Navy SSC Jan 2028 (ST 28)",
      academyOrBranch: "Technical — Electrical Branch (GS)",
      vacanciesLabel: "55 tentative (of 270 total)",
      selectionMode: "No Written Exam (Degree Shortlist + SSB)",
      dobStart: "2003-01-02",
      dobEnd: "2008-07-01",
      dobLabel: "Navy Electrical GS window",
      allowMale: true,
      allowFemale: true,
      requiresGrad: true,
      checkStream: (s) =>
        s === "engineering_ece_elec"
          ? { ok: true, reason: "ECE/Electrical/Telecom aligns with Navy Electrical Branch (60% min)." }
          : { ok: false, reason: "Requires B.E./B.Tech. in Electrical, Electronics, ECE, Telecom, or listed allied streams." },
      caveat: "Opens 01 Jan 2027! Confirm your exact university degree stream name in the official ST 28 PDF.",
      verificationStatus: "confirm_official_pdf",
      lifecycle: navyLifecycle,
      officialUrl: "https://www.joinindiannavy.gov.in/",
    }),
  ];

  const eligibleCount = tracks.filter((t) => t.status === "meets_published_rule").length;
  const ineligibleCount = tracks.filter((t) => t.status === "does_not_meet_rule").length;
  const incompleteCount = tracks.filter((t) => t.status === "more_information_needed").length;
  const openOrUpcomingEligibleCount = tracks.filter(
    (t) =>
      t.status === "meets_published_rule" &&
      (t.lifecycle.state === "open" ||
        t.lifecycle.state === "closing_soon" ||
        t.lifecycle.state === "upcoming")
  ).length;

  return {
    totalTracks: tracks.length,
    eligibleCount,
    ineligibleCount,
    incompleteCount,
    openOrUpcomingEligibleCount,
    tracks,
  };
}