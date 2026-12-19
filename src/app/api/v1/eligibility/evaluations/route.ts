import { NextResponse } from "next/server";
import { EligibilityRequestSchema } from "@/domain/contracts";
import { evaluateNdaEligibility } from "@/domain/eligibility/nda";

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

    const evaluation = evaluateNdaEligibility(parsed.data);

    return NextResponse.json(evaluation, {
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