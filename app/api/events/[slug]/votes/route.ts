import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DatabaseNotConfiguredError, saveGuestVote } from "../../../../lib/events";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const result = await saveGuestVote(slug, await request.json());

    if (!result) {
      return NextResponse.json(
        { message: "약속을 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "투표값을 확인해 주세요.", issues: error.issues },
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
      { message: "투표를 저장하지 못했습니다." },
      { status: 500 },
    );
  }
}
