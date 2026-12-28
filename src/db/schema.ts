import { pgTable, text, boolean, timestamp, serial, integer } from "drizzle-orm/pg-core";

export const contentReleases = pgTable("content_releases", {
  releaseId: text("release_id").primaryKey(),
  label: text("label").notNull(),
  isActive: boolean("is_active").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
  verifiedBy: text("verified_by").notNull(),
});

export const sourceDocuments = pgTable("source_documents", {
  id: text("id").primaryKey(),
  publisher: text("publisher").notNull(),
  documentTitle: text("document_title").notNull(),
  noticeNumber: text("notice_number"),
  officialUrl: text("official_url").notNull(),
  officialPublishedAt: text("official_published_at"),
  lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }).defaultNow().notNull(),
  humanVerifiedAt: text("human_verified_at").notNull(),
  verifiedBy: text("verified_by").notNull(),
});

export const evidenceSpans = pgTable("evidence_spans", {
  id: text("id").primaryKey(),
  sourceDocumentId: text("source_document_id")
    .notNull()
    .references(() => sourceDocuments.id),
  releaseId: text("release_id")
    .notNull()
    .references(() => contentReleases.releaseId),
  entrySlug: text("entry_slug").notNull(),
  topic: text("topic").notNull(),
  pageOrSection: text("page_or_section").notNull(),
  excerpt: text("excerpt").notNull(),
});

export const recruitmentCycles = pgTable("recruitment_cycles", {
  id: text("id").primaryKey(),
  releaseId: text("release_id")
    .notNull()
    .references(() => contentReleases.releaseId),
  entrySlug: text("entry_slug").notNull(),
  cycleTitle: text("cycle_title").notNull(),
  noticeNumber: text("notice_number").notNull(),
  notificationDate: text("notification_date").notNull(),
  applicationDeadline: text("application_deadline").notNull(),
  examDate: text("exam_date").notNull(),
  courseStartDate: text("course_start_date").notNull(),
  courseLabel: text("course_label").notNull(),
  officialPortalUrl: text("official_portal_url").notNull(),
  status: text("status").notNull(), // "verified" | "changed_pending_review" | "archived"
});

export const sourceCheckRuns = pgTable("source_check_runs", {
  id: serial("id").primaryKey(),
  sourceDocumentId: text("source_document_id")
    .notNull()
    .references(() => sourceDocuments.id, { onDelete: "cascade" }),
  httpStatus: integer("http_status"),
  reachability: text("reachability").notNull(),
  sha256: text("sha256"),
  note: text("note"),
  checkedAt: timestamp("checked_at", { withTimezone: true }).defaultNow().notNull(),
});

export const noticeQueryEvents = pgTable("notice_query_events", {
  id: serial("id").primaryKey(),
  entrySlug: text("entry_slug").notNull(),
  releaseId: text("release_id").notNull(),
  engineMode: text("engine_mode").notNull(),
  fallbackReason: text("fallback_reason"),
  citationCount: integer("citation_count").notNull().default(0),
  latencyMs: integer("latency_ms").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});