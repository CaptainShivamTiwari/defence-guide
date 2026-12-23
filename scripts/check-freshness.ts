import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { sourceDocuments } from "../src/db/schema";

async function runFreshnessCheck() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is not set. Add it to .env.local or GitHub Secrets.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  const docs = await db.select().from(sourceDocuments);
  console.log(`Checking ${docs.length} official source document(s)...`);

  for (const doc of docs) {
    try {
      const res = await fetch(doc.officialUrl, {
        method: "GET",
        headers: {
          "User-Agent": "DefenceGuide-FreshnessMonitor/1.0 (+https://defence-guide.vercel.app/status)",
        },
        signal: AbortSignal.timeout(15000),
      });

      const bodyText = await res.text();
      const sha256 = crypto
        .createHash("sha256")
        .update(bodyText)
        .digest("hex")
        .slice(0, 16);

      console.log(
        `[OK] ${doc.id} (${doc.noticeNumber ?? "n/a"}) -> HTTP ${res.status}, sha256:${sha256} | humanVerifiedAt preserved: ${doc.humanVerifiedAt}`
      );

      // Update ONLY lastCheckedAt (never modify humanVerifiedAt automatically)
      if (res.ok) {
        await db
          .update(sourceDocuments)
          .set({ lastCheckedAt: new Date() })
          .where(eq(sourceDocuments.id, doc.id));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[WARN] Could not reach ${doc.officialUrl} for ${doc.id}: ${msg}`);
    }
  }

  console.log("Freshness check complete.");
}

runFreshnessCheck().catch((err) => {
  console.error("Freshness monitor failed:", err);
  process.exit(1);
});