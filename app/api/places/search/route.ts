import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getDefaultPlaceProvider } from "../../../lib/place-providers";
import { placeSearchSchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);

  try {
    const { query } = placeSearchSchema.parse({
      query: url.searchParams.get("q") ?? "",
    });
    const provider = getDefaultPlaceProvider();
    const places = await provider.search(query);

    return NextResponse.json({ places });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { message: "검색어를 2글자 이상 입력해 주세요.", issues: error.issues },
        { status: 400 },
      );
    }

    if (
      error instanceof Error &&
      error.message.includes("KAKAO_REST_API_KEY")
    ) {
      return NextResponse.json(
        { message: "Kakao Local API 키가 설정되지 않았습니다." },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { message: "장소 검색에 실패했습니다. 수동 입력을 사용해 주세요." },
      { status: 502 },
    );
  }
}
