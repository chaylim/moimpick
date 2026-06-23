import "server-only";

import { NormalizedPlace, PlaceSearchProvider } from "./types";

type KakaoDocument = {
  id: string;
  place_name: string;
  category_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
  place_url: string;
};

type KakaoSearchResponse = {
  documents: KakaoDocument[];
};

export class KakaoLocalProvider implements PlaceSearchProvider {
  id = "kakao";

  constructor(private readonly restApiKey: string) {}

  async search(query: string): Promise<NormalizedPlace[]> {
    const response = await fetch(
      `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(
        query,
      )}&size=10`,
      {
        headers: {
          Authorization: `KakaoAK ${this.restApiKey}`,
        },
        next: {
          revalidate: 60,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Kakao Local API 검색에 실패했습니다.");
    }

    const body = (await response.json()) as KakaoSearchResponse;

    return body.documents.map((place) => ({
      name: place.place_name,
      address: place.road_address_name || place.address_name,
      lat: Number(place.y),
      lng: Number(place.x),
      provider: this.id,
      placeId: place.id,
      category: place.category_name,
      url: place.place_url,
    }));
  }
}
