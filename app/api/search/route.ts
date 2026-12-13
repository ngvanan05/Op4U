import { NextRequest, NextResponse } from "next/server";
import { runOrchestrator } from "../../../lib/agents/orchestrator";
import { runSpecialist } from "../../../lib/agents/specialist";
import { aggregateResults } from "../../../lib/agents/aggregator";
import { describeGeminiError, getGeminiClient, MissingGeminiKeyError } from "../../../lib/gemini-client";
import { AGE_MAX, AGE_MIN, type SearchProfile } from "../../../lib/types";

export const maxDuration = 60;

interface SearchRequestBody {
  age?: number;
  province?: string | null;
  description?: string;
  clarifyAnswer?: string | null;
}

function validateProfile(body: SearchRequestBody): { profile: SearchProfile } | { error: string } {
  const age = Number(body.age);
  if (!Number.isInteger(age) || age < AGE_MIN || age > AGE_MAX) {
    return { error: `Tuổi không hợp lệ. Vui lòng nhập số nguyên từ ${AGE_MIN} đến ${AGE_MAX}.` };
  }
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description) {
    return { error: "Mô tả không được để trống." };
  }

  return {
    profile: {
      age,
      province: body.province?.trim() || null,
      description,
      clarifyAnswer: body.clarifyAnswer ?? null,
    },
  };
}

export async function POST(request: NextRequest) {
  let body: SearchRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Request body không hợp lệ." }, { status: 400 });
  }

  const validated = validateProfile(body);
  if ("error" in validated) {
    return NextResponse.json({ status: "error", message: validated.error }, { status: 400 });
  }
  const { profile } = validated;

  const apiKey = request.headers.get("x-op4u-gemini-key")?.trim();
  try {
    const client = getGeminiClient(apiKey);
    const orchestratorResult = await runOrchestrator(profile, client);

    if (orchestratorResult.needsClarification && orchestratorResult.clarifyQuestion) {
      return NextResponse.json({
        status: "needs_clarification",
        question: orchestratorResult.clarifyQuestion,
      });
    }

    const { selectedGroups } = orchestratorResult;

    // Lớp 2 chạy song song (Promise.all) — bắt buộc để không cộng dồn độ trễ.
    const specialistResults = await Promise.all(
      selectedGroups.map((groupId) => runSpecialist(groupId, "vn", profile, client, Boolean(apiKey)))
    );

    const aggregated = aggregateResults(specialistResults, selectedGroups, "vn");

    return NextResponse.json(aggregated);
  } catch (err) {
    return NextResponse.json(
      { status: "error", message: describeGeminiError(err, Boolean(apiKey)) },
      { status: err instanceof MissingGeminiKeyError ? 400 : 500 }
    );
  }
}
