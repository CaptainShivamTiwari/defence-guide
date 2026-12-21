import { NextResponse } from "next/server";
import { CdsEligibilityRequestSchema } from "@/domain/cdsContracts";
import { evaluateCdsEligibility } from "@/domain/eligibility/cds";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CdsEligibilityRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid CDS eligibility request", details: parsed.error.flatten() },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const evaluation = evaluateCdsEligibility(parsed.data);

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