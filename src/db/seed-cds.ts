import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { db } from "./index";
import {
  contentReleases,
  evidenceSpans,
  recruitmentCycles,
  sourceDocuments,
} from "./schema";

async function seedCds() {
  console.log("Seeding verified CDS (I), 2027 release into Neon...");

  await db
    .insert(contentReleases)
    .values({
      releaseId: "cds-2027-i-v1",
      label: "Combined Defence Services Examination (I), 2027 — Verified Release",
      isActive: false, // Keeps nda-2027-i-v1 primary query untouched until multi-entry selector lands
      verifiedBy: "Sunil Kumar Sahoo",
    })
    .onConflictDoNothing();

  await db
    .insert(sourceDocuments)
    .values({
      id: "doc-upsc-cds-2027-i",
      publisher: "Union Public Service Commission (UPSC)",
      documentTitle: "Combined Defence Services Examination (I), 2027",
      noticeNumber: "4/2027-CDS-I",
      officialUrl: "https://upsc.gov.in/exam-notification/",
      officialPublishedAt: "2026-12-02",
      humanVerifiedAt: "2026-12-21",
      verifiedBy: "Sunil Kumar Sahoo",
    })
    .onConflictDoNothing();

  await db
    .insert(recruitmentCycles)
    .values({
      id: "cds-2027-i",
      releaseId: "cds-2027-i-v1",
      entrySlug: "cds",
      cycleTitle: "Combined Defence Services Examination (I), 2027",
      noticeNumber: "4/2027-CDS-I",
      notificationDate: "02/12/2026",
      applicationDeadline: "22/12/2026 (06:00 PM)",
      examDate: "11/04/2027",
      courseStartDate: "01/01/2028 (IMA/INA/AFA) / Apr 2028 (OTA)",
      courseLabel: "451 Tentative Vacancies (IMA 100, INA 26, AFA 32, OTA Men 275, OTA Women 18)",
      officialPortalUrl: "https://upsconline.nic.in/",
      status: "verified",
    })
    .onConflictDoNothing();

  const spans = [
    {
      id: "upsc-cds-2027-i-vacancies",
      topic: "vacancies",
      pageOrSection: "Page 5 — Courses & Tentative Vacancies",
      excerpt:
        "Total 451 tentative vacancies: IMA Dehradun (100, incl. 13 NCC 'C'), INA Ezhimala (26, incl. 6 NCC 'C'), AFA Hyderabad (32, incl. 3 NCC 'C'), OTA Chennai Men (275), and OTA Chennai Women (18).",
    },
    {
      id: "upsc-cds-2027-i-ima-ina-age",
      topic: "age_limit",
      pageOrSection: "Age Limits — IMA & INA",
      excerpt:
        "IMA & INA: Unmarried male candidates aged 19 to 24 years, born not earlier than 1st January, 2004 and not later than 1st January, 2009.",
    },
    {
      id: "upsc-cds-2027-i-afa-age",
      topic: "age_limit_afa",
      pageOrSection: "Age Limits — Air Force Academy",
      excerpt:
        "AFA: 20 to 24 years as on 1st January, 2028 (born 01/01/2004 to 01/01/2008). Upper age limit relaxable up to 26 years (born 01/01/2002 to 01/01/2008) for valid DGCA CPL holders.",
    },
    {
      id: "upsc-cds-2027-i-ota-age",
      topic: "marital_status",
      pageOrSection: "Age & Marital Status — OTA Men & Women",
      excerpt:
        "OTA (Men & Women): 19 to 25 years (born 01/01/2003 to 01/01/2009). Unmarried men for SSC (Men); unmarried women, issueless widows or issueless divorcees who have not remarried for SSC (Women NT).",
    },
    {
      id: "upsc-cds-2027-i-education",
      topic: "education",
      pageOrSection: "Educational Qualifications",
      excerpt:
        "IMA & OTA: Degree from a recognised university. INA: Engineering degree (or B.Sc. with Physics & Class 12 PCM). AFA: Degree with Physics and Maths at 10+2 or B.E./B.Tech. Final-year students may apply provisionally.",
    },
    {
      id: "upsc-cds-2027-i-fee",
      topic: "application_fee",
      pageOrSection: "Fee & Exemptions",
      excerpt:
        "Application fee is Rs. 200/-. Female, SC, and ST candidates are exempted from payment of fee. All other candidates must pay Rs. 200/-.",
    },
  ];

  for (const span of spans) {
    await db
      .insert(evidenceSpans)
      .values({
        ...span,
        sourceDocumentId: "doc-upsc-cds-2027-i",
        releaseId: "cds-2027-i-v1",
        entrySlug: "cds",
      })
      .onConflictDoNothing();
  }

  console.log("Done! Verified CDS (I) 2027 data is live in Neon Postgres.");
}

seedCds().catch((err) => {
  console.error("CDS seed failed:", err);
  process.exit(1);
});