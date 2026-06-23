import "server-only";

import { KakaoLocalProvider } from "./kakao";
import { PlaceSearchProvider } from "./types";

export function getDefaultPlaceProvider(): PlaceSearchProvider {
  const kakaoRestApiKey = process.env.KAKAO_REST_API_KEY;

  if (!kakaoRestApiKey) {
    throw new Error("KAKAO_REST_API_KEY 환경변수가 필요합니다.");
  }

  return new KakaoLocalProvider(kakaoRestApiKey);
}

export type { NormalizedPlace, PlaceSearchProvider } from "./types";
