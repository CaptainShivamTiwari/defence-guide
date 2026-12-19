import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { db } from "./index";
import {
  contentReleases,
  sourceDocuments,
  evidenceSpans,
  recruitmentCycles,
} from "./schema";

async function seed() {
  console.log("Seeding verified NDA & NA (I), 2027 release into Neon...");

  await db
    .insert(contentReleases)
    .values({
      releaseId: "nda-2027-i-v1",
      label: "NDA & NA Examination (I), 2027 — Initial Verified Release",
      isActive: true,
      verifiedBy: "Sunil Kumar Sahoo",
    })
    .onConflictDoNothing();

  await db
    .insert(sourceDocuments)
    .values({
      id: "doc-upsc-nda-2027-i",
      publisher: "Union Public Service Commission (UPSC)",
      documentTitle: "National Defence Academy and Naval Academy Examination (I), 2027",
      noticeNumber: "3/2027 NDA-I",
      officialUrl: "https://upsc.gov.in/exam-notification/",
      officialPublishedAt: "2026-12-02",
      humanVerifiedAt: "2026-12-18",
      verifiedBy: "Sunil Kumar Sahoo",
    })
    .onConflictDoNothing();

  await db
    .insert(recruitmentCycles)
    .values({
      id: "nda-2027-i",
      releaseId: "nda-2027-i-v1",
      entrySlug: "nda",
      cycleTitle: "National Defence Academy & Naval Academy (I), 2027",
      noticeNumber: "3/2027 NDA-I",
      notificationDate: "02/12/2026",
      applicationDeadline: "22/12/2026 (06:00 PM)",
      examDate: "11/04/2027",
      courseStartDate: "01/01/2028",
      courseLabel: "159th NDA Course / 121st INAC",
      officialPortalUrl: "https://upsconline.nic.in/",
      status: "verified",
    })
    .onConflictDoNothing();

  const spans = [
    {
      id: "upsc-nda-2027-i-age",
      topic: "age_limit",
      pageOrSection: "Page 7 — Age Limits",
      excerpt:
        "Only unmarried male/female candidates born not earlier than 01st July, 2008 and not later than 01st July, 2011 are eligible.",
    },
    {
      id: "upsc-nda-2027-i-marital",
      topic: "marital_status",
      pageOrSection: "Pages 7–8 — Marital Status",
      excerpt:
        "Only unmarried male/female candidates are eligible. Candidates must undertake not to marry until they complete their full training.",
    },
    {
      id: "upsc-nda-2027-i-edu-army",
      topic: "education_army",
      pageOrSection: "Page 8 — Educational Qualifications (Army Wing)",
      excerpt:
        "12th Class pass of the 10+2 pattern of School Education or equivalent examination conducted by a State Education Board or a University. Candidates appearing in 12th Class can also apply (proof of passing required by 24/12/2027).",
    },
    {
      id: "upsc-nda-2027-i-edu-af-navy",
      topic: "education_airforce_navy",
      pageOrSection: "Page 8 — Educational Qualifications (Air Force & Naval Wings)",
      excerpt:
        "12th Class pass with Physics, Chemistry and Mathematics of the 10+2 pattern of School Education or equivalent conducted by a State Education Board or a University.",
    },
    {
      id: "upsc-nda-2027-i-fee",
      topic: "application_fee",
      pageOrSection: "Pages 9–10 — Fee & Exemptions",
      excerpt:
        "Standard fee is Rs. 100/-. Female, SC, ST candidates, and eligible wards of JCOs/NCOs/ORs studying in Military/Sainik Schools are exempted. OBC and EWS are not exempted.",
    },
  ];

  for (const span of spans) {
    await db
      .insert(evidenceSpans)
      .values({
        ...span,
        sourceDocumentId: "doc-upsc-nda-2027-i",
        releaseId: "nda-2027-i-v1",
        entrySlug: "nda",
      })
      .onConflictDoNothing();
  }

  console.log("Done! Verified NDA (I) 2027 data is live in Neon Postgres.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});