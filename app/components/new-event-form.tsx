"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { NormalizedPlace } from "../lib/place-providers/types";

type DateDraft = {
  label: string;
  date: string;
  time: string;
  hint: string;
};

type LocationDraft = {
  name: string;
  area: string;
  note: string;
  address?: string;
  lat?: number | null;
  lng?: number | null;
  provider?: string;
  placeId?: string;
  category?: string;
  url?: string;
};

const initialDateOptions: DateDraft[] = [
  {
    label: "1순위 후보",
    date: "6월 27일 토요일",
    time: "오후 6:00",
    hint: "저녁 먹기 딱 좋은 시간",
  },
  {
    label: "늦은 합류",
    date: "6월 27일 토요일",
    time: "오후 8:00",
    hint: "일 끝나고 오기 좋아요",
  },
];

const initialLocationOptions: LocationDraft[] = [
  {
    name: "홍대입구역 8번 출구",
    area: "마포구",
    note: "지하철로 모이기 쉽고 2차 선택지가 많아요",
    provider: "manual",
  },
  {
    name: "성수 카페거리",
    area: "성동구",
    note: "분위기 좋은 식당과 카페가 가까워요",
    provider: "manual",
  },
];

export function NewEventForm() {
  const [title, setTitle] = useState("토요일 저녁 번개");
  const [host, setHost] = useState("민지");
  const [intro, setIntro] = useState(
    "오랜만에 얼굴 보고 밥 먹자! 편한 시간과 장소만 톡톡 골라줘.",
  );
  const [dateOptions, setDateOptions] = useState(initialDateOptions);
  const [locationOptions, setLocationOptions] = useState(
    initialLocationOptions,
  );
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<NormalizedPlace[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    shareUrl: string;
    adminUrl: string;
  } | null>(null);

  useEffect(() => {
    const query = placeQuery.trim();

    if (query.length < 2) {
      queueMicrotask(() => {
        setPlaceResults([]);
        setPlaceSearchError("");
        setIsSearchingPlaces(false);
      });
      return;
    }

    const abortController = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsSearchingPlaces(true);
      setPlaceSearchError("");

      try {
        const response = await fetch(
          `/api/places/search?q=${encodeURIComponent(query)}`,
          { signal: abortController.signal },
        );
        const body = await response.json();

        if (!response.ok) {
          throw new Error(
            body.message ?? "장소 검색에 실패했습니다. 수동 입력을 사용해 주세요.",
          );
        }

        setPlaceResults(body.places ?? []);
      } catch (searchError) {
        if (abortController.signal.aborted) {
          return;
        }

        setPlaceResults([]);
        setPlaceSearchError(
          searchError instanceof Error
            ? searchError.message
            : "장소 검색에 실패했습니다. 수동 입력을 사용해 주세요.",
        );
      } finally {
        if (!abortController.signal.aborted) {
          setIsSearchingPlaces(false);
        }
      }
    }, 350);

    return () => {
      abortController.abort();
      window.clearTimeout(timeoutId);
    };
  }, [placeQuery]);

  function addManualLocation() {
    setLocationOptions((current) => [
      ...current,
      { name: "", area: "", note: "", provider: "manual" },
    ]);
  }

  function addSearchResult(place: NormalizedPlace) {
    setLocationOptions((current) => [
      ...current,
      {
        name: place.name,
        area: place.address.split(" ")[0] ?? "",
        note: place.address,
        address: place.address,
        lat: place.lat,
        lng: place.lng,
        provider: place.provider,
        placeId: place.placeId,
        category: place.category,
        url: place.url,
      },
    ]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          host,
          intro,
          dateOptions,
          locationOptions,
        }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "약속을 저장하지 못했습니다.");
      }

      setResult({
        shareUrl: body.shareUrl,
        adminUrl: body.adminUrl,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "약속을 저장하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid gap-5">
      <label className="block">
        <span className="text-sm font-bold text-[#344038]">약속 이름</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="약속 이름"
          className="mt-2 h-13 w-full rounded-lg border border-[#cfd8d1] bg-[#fbfdfb] px-4 text-base font-semibold outline-none focus:border-[#2d6a4f] focus:ring-4 focus:ring-[#2d6a4f]/10"
        />
      </label>

      <label className="block">
        <span className="text-sm font-bold text-[#344038]">생성자 이름</span>
        <input
          value={host}
          onChange={(event) => setHost(event.target.value)}
          aria-label="생성자 이름"
          className="mt-2 h-13 w-full rounded-lg border border-[#cfd8d1] bg-[#fbfdfb] px-4 text-base font-semibold outline-none focus:border-[#2d6a4f] focus:ring-4 focus:ring-[#2d6a4f]/10"
        />
      </label>

      <label className="block">
        <span className="text-sm font-bold text-[#344038]">초대 메시지</span>
        <textarea
          value={intro}
          onChange={(event) => setIntro(event.target.value)}
          aria-label="초대 메시지"
          rows={4}
          className="mt-2 w-full rounded-lg border border-[#cfd8d1] bg-[#fbfdfb] px-4 py-3 text-base font-semibold leading-7 outline-none focus:border-[#2d6a4f] focus:ring-4 focus:ring-[#2d6a4f]/10"
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-[#dfe5dc] p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">날짜 후보</h2>
            <button
              type="button"
              onClick={() =>
                setDateOptions((current) => [
                  ...current,
                  { label: "새 후보", date: "", time: "", hint: "" },
                ])
              }
              className="min-h-10 rounded-lg bg-[#edf8f0] px-3 text-sm font-black text-[#2d6a4f]"
            >
              후보 추가
            </button>
          </div>
          <div className="mt-3 grid gap-3">
            {dateOptions.map((option, index) => (
              <div key={index} className="grid gap-2 rounded-lg bg-[#fbfdfb] p-3">
                <input
                  value={option.label}
                  onChange={(event) =>
                    setDateOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, label: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`날짜 후보 ${index + 1} 라벨`}
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                <input
                  value={option.date}
                  onChange={(event) =>
                    setDateOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, date: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`날짜 후보 ${index + 1} 날짜`}
                  placeholder="예: 6월 27일 토요일"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                <input
                  value={option.time}
                  onChange={(event) =>
                    setDateOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, time: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`날짜 후보 ${index + 1} 시간`}
                  placeholder="예: 오후 6:00"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                <input
                  value={option.hint}
                  onChange={(event) =>
                    setDateOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, hint: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`날짜 후보 ${index + 1} 설명`}
                  placeholder="짧은 설명"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#dfe5dc] p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">장소 후보</h2>
            <button
              type="button"
              onClick={addManualLocation}
              className="min-h-10 rounded-lg bg-[#fff4df] px-3 text-sm font-black text-[#8a5a00]"
            >
              수동 추가
            </button>
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-bold text-[#344038]">
              장소 검색
            </span>
            <input
              value={placeQuery}
              onChange={(event) => setPlaceQuery(event.target.value)}
              aria-label="Kakao Local API로 장소 검색"
              placeholder="예: 강남역 맛집, 성수 카페"
              className="mt-2 h-12 w-full rounded-lg border border-[#cfd8d1] bg-[#fbfdfb] px-4 text-sm font-bold outline-none focus:border-[#2d6a4f] focus:ring-4 focus:ring-[#2d6a4f]/10"
            />
          </label>

          <div aria-live="polite" className="mt-3 grid gap-2">
            {isSearchingPlaces ? (
              <p className="rounded-lg bg-[#fff4df] px-3 py-2 text-sm font-bold text-[#8a5a00]">
                장소를 검색하는 중이에요.
              </p>
            ) : null}
            {placeSearchError ? (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rose-800">
                {placeSearchError}
              </p>
            ) : null}
            {placeResults.map((place) => (
              <article
                key={`${place.provider}-${place.placeId}`}
                className="rounded-lg border border-[#e3e9e1] bg-white p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-black text-[#17211b]">
                      {place.name}
                    </p>
                    <p className="mt-1 text-xs font-semibold leading-5 text-[#657268]">
                      {place.address}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#8a5a00]">
                      {place.provider} · {place.category || "분류 없음"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSearchResult(place)}
                    className="min-h-10 shrink-0 rounded-lg bg-[#2d6a4f] px-3 text-sm font-black text-white"
                  >
                    추가
                  </button>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-3 text-xs font-semibold leading-5 text-[#657268]">
            지도 SDK를 불러오지 못해도 검색 결과 또는 수동 입력으로 후보를
            추가할 수 있어요.
          </p>

          <div className="mt-3 grid gap-3">
            {locationOptions.map((option, index) => (
              <div key={index} className="grid gap-2 rounded-lg bg-[#fbfdfb] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-black text-[#de6b48]">
                    후보 {index + 1} · {option.provider ?? "manual"}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setLocationOptions((current) =>
                        current.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    className="min-h-8 rounded-md px-2 text-xs font-black text-rose-700"
                  >
                    삭제
                  </button>
                </div>
                <input
                  value={option.name}
                  onChange={(event) =>
                    setLocationOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, name: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`장소 후보 ${index + 1} 이름`}
                  placeholder="장소 이름"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                <input
                  value={option.area}
                  onChange={(event) =>
                    setLocationOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, area: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`장소 후보 ${index + 1} 지역`}
                  placeholder="지역"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                <input
                  value={option.note}
                  onChange={(event) =>
                    setLocationOptions((current) =>
                      current.map((item, itemIndex) =>
                        itemIndex === index
                          ? { ...item, note: event.target.value }
                          : item,
                      ),
                    )
                  }
                  aria-label={`장소 후보 ${index + 1} 설명`}
                  placeholder="짧은 설명"
                  className="h-11 rounded-lg border border-[#dfe5dc] px-3 text-sm font-bold"
                />
                {option.url ? (
                  <a
                    href={option.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#2d6a4f] underline"
                  >
                    장소 정보 보기
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </div>

      {error ? (
        <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm font-bold text-rose-800">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="rounded-lg bg-[#fff4df] p-4">
          <p className="text-sm font-black text-[#6f4a00]">약속이 저장됐어요</p>
          <div className="mt-3 grid gap-2">
            <Link
              href={result.shareUrl}
              className="break-all text-sm font-bold text-[#17211b] underline"
            >
              공유 링크: {result.shareUrl}
            </Link>
            <Link
              href={result.adminUrl}
              className="break-all text-sm font-bold text-[#17211b] underline"
            >
              생성자 관리 링크: {result.adminUrl}
            </Link>
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex min-h-13 items-center justify-center rounded-lg bg-[#2d6a4f] px-5 text-base font-black text-white transition hover:bg-[#24573f] disabled:bg-[#a8b2aa]"
      >
        {isSubmitting ? "DB에 저장 중" : "초대 링크 만들기"}
      </button>
    </form>
  );
}
