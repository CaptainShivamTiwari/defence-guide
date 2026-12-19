import { NextResponse } from "next/server";
import {
  EligibilityRequestSchema,
  type EligibilityResponse,
} from "@/domain/contracts";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EligibilityRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid eligibility request", details: parsed.error.flatten() },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Temporary placeholder until Track A's evaluateNdaEligibility merges into main
    const placeholderResponse: EligibilityResponse = {
      releaseId: "nda-2027-i-v1-preview",
      asOf: "2026-12-18",
      overallMessage:
        "Preview mode: waiting to connect Track A's deterministic eligibility engine.",
      results: [
        {
          ruleId: "preview-check",
          label: "Contract Validation",
          outcome: "requires_official_verification",
          explanation:
            "Your form submitted safely via POST (no personal data in URL). Merge Track A's PR to enable live rule evaluation.",
          citationId: "upsc-nda-2027-i-notice",
        },
      ],
      citations: [
        {
          id: "upsc-nda-2027-i-notice",
          publisher: "Union Public Service Commission (UPSC)",
          documentTitle:
            "National Defence Academy and Naval Academy Examination (I), 2027 (Notice 3/2027 NDA-I)",
          officialUrl: "https://upsc.gov.in/exam-notification/",
          pageOrSection: "Page 1",
          excerpt: "Official UPSC NDA & NA Examination (I), 2027 Notification.",
          officialPublishedAt: "2026-12-02",
          humanVerifiedAt: "2026-12-18",
        },
      ],
    };

    return NextResponse.json(placeholderResponse, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
}