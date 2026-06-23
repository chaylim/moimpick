import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createEvent, DatabaseNotConfiguredError } from "../../lib/events";

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "";
}

export async function POST(request: Request) {
  try {
    const { meeting, adminToken } = await createEvent(await request.json());
    const origin = appUrl();

    return NextResponse.json({
      meeting,
      adminToken,
      shareUrl: `${origin}/p/${meeting.slug}`,
      adminUrl: `${origin}/admin/${adminToken}`,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "입력값을 확인해 주세요.", issues: error.issues },
        { status: 400 },
      );
    }

    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { message: "Supabase 환경변수가 설정되지 않았습니다." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { message: "약속을 저장하지 못했습니다." },
      { status: 500 },
    );
  }
}
