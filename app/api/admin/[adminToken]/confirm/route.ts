import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { confirmEvent, DatabaseNotConfiguredError } from "../../../../lib/events";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ adminToken: string }> },
) {
  const { adminToken } = await params;

  try {
    const meeting = await confirmEvent(adminToken, await request.json());

    if (!meeting) {
      return NextResponse.json(
        { message: "관리 링크가 올바르지 않습니다." },
        { status: 404 },
      );
    }

    return NextResponse.json({ meeting });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "확정할 후보를 확인해 주세요.", issues: error.issues },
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
      { message: "약속을 확정하지 못했습니다." },
      { status: 500 },
    );
  }
}
