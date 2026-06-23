"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  DateOption,
  Meeting,
  PlaceOption,
  VoteCounts,
  VoteState,
  getBestOption,
  getShareLink,
  scoreVotes,
  totalVotes,
  voteLabels,
  voteTone,
} from "../lib/domain";

type OptionWithVotes<T> = T & { votes: VoteCounts };

const voteStates: VoteState[] = ["yes", "maybe", "no"];

const voteIcons: Record<VoteState, string> = {
  yes: "✓",
  maybe: "?",
  no: "×",
};

function applyLocalVote(
  votes: VoteCounts,
  selected?: VoteState,
  persisted?: VoteState,
) {
  const nextVotes = { ...votes };

  if (persisted && nextVotes[persisted] > 0) {
    nextVotes[persisted] -= 1;
  }

  if (selected) {
    nextVotes[selected] += 1;
  }

  return nextVotes;
}

function withLocalVotes<T extends { id: string; votes: VoteCounts }>(
  options: T[],
  localVotes: Record<string, VoteState>,
  persistedVotes: Record<string, VoteState>,
): OptionWithVotes<T>[] {
  return options.map((option) => ({
    ...option,
    votes: applyLocalVote(
      option.votes,
      localVotes[option.id],
      persistedVotes[option.id],
    ),
  }));
}

function getBestOrNull<T extends { votes: VoteCounts }>(options: T[]) {
  return options.length > 0 ? getBestOption(options) : null;
}

function VoteButtons({
  groupLabel,
  selected,
  onSelect,
}: {
  groupLabel: string;
  selected?: VoteState;
  onSelect: (state: VoteState) => void;
}) {
  return (
    <div aria-label={groupLabel} className="grid grid-cols-3 gap-2" role="group">
      {voteStates.map((state) => {
        const isSelected = selected === state;

        return (
          <button
            key={state}
            type="button"
            aria-label={`${groupLabel}: ${voteLabels[state]} 선택`}
            aria-pressed={isSelected}
            onClick={() => onSelect(state)}
            className={`min-h-13 rounded-lg border px-2 text-sm font-black transition ${
              isSelected
                ? `${voteTone[state]} ring-2 ring-[#2d6a4f]/20`
                : "border-[#d8ded6] bg-white text-[#344038] hover:bg-[#f6faf6]"
            }`}
          >
            <span aria-hidden="true" className="mr-1 text-base">
              {voteIcons[state]}
            </span>
            {voteLabels[state]}
          </button>
        );
      })}
    </div>
  );
}

function VoteCountsLine({ votes }: { votes: VoteCounts }) {
  return (
    <p className="text-xs font-bold text-[#657268]">
      <span className="text-emerald-700">✓ 가능 {votes.yes}명</span>
      <span className="mx-1 text-[#a8b2aa]">·</span>
      <span className="text-amber-700">? 애매 {votes.maybe}명</span>
      <span className="mx-1 text-[#a8b2aa]">·</span>
      <span className="text-rose-700">× 어려움 {votes.no}명</span>
    </p>
  );
}

function DateVoteCard({
  option,
  selected,
  persisted,
  onSelect,
}: {
  option: DateOption;
  selected?: VoteState;
  persisted?: VoteState;
  onSelect: (state: VoteState) => void;
}) {
  const votes = applyLocalVote(option.votes, selected, persisted);

  return (
    <article className="rounded-lg border border-[#dfe5dc] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-normal text-[#de6b48]">
            {option.label}
          </p>
          <h3 className="mt-1 text-xl font-black text-[#17211b]">
            {option.date}
          </h3>
          <p className="text-base font-bold text-[#3f5147]">{option.time}</p>
        </div>
        <span className="rounded-md bg-[#edf8f0] px-2 py-1 text-xs font-bold text-[#2d6a4f]">
          {scoreVotes(votes)}점
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-[#657268]">{option.hint}</p>
      <div className="mt-4">
        <VoteButtons
          groupLabel={`${option.date} ${option.time}`}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
      <div className="mt-3">
        <VoteCountsLine votes={votes} />
      </div>
    </article>
  );
}

function PlaceVoteCard({
  option,
  selected,
  persisted,
  onSelect,
}: {
  option: PlaceOption;
  selected?: VoteState;
  persisted?: VoteState;
  onSelect: (state: VoteState) => void;
}) {
  const votes = applyLocalVote(option.votes, selected, persisted);

  return (
    <article className="rounded-lg border border-[#dfe5dc] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#de6b48]">{option.area}</p>
          <h3 className="mt-1 text-lg font-black text-[#17211b]">
            {option.name}
          </h3>
        </div>
        <span className="rounded-md bg-[#fff4df] px-2 py-1 text-xs font-bold text-[#8a5a00]">
          {totalVotes(votes)}표
        </span>
      </div>
      <p className="mt-2 text-sm leading-6 text-[#657268]">{option.note}</p>
      <div className="mt-4">
        <VoteButtons
          groupLabel={`${option.name} 장소 후보`}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
      <div className="mt-3">
        <VoteCountsLine votes={votes} />
      </div>
    </article>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-dashed border-[#cbd6ce] bg-white p-5 text-center">
      <p aria-hidden="true" className="text-2xl font-black text-[#de6b48]">
        !
      </p>
      <p className="mt-2 text-sm font-black text-[#344038]">
        아직 {label} 후보가 없어요.
      </p>
      <p className="mt-1 text-sm leading-6 text-[#657268]">
        생성자가 후보를 추가하면 이곳에서 바로 투표할 수 있어요.
      </p>
    </div>
  );
}

function LeaderCard({
  bestDate,
  bestPlace,
  selectedCount,
  totalCount,
}: {
  bestDate: OptionWithVotes<DateOption> | null;
  bestPlace: OptionWithVotes<PlaceOption> | null;
  selectedCount: number;
  totalCount: number;
}) {
  return (
    <section
      aria-labelledby="current-leader-heading"
      className="rounded-lg border border-[#c9d8cd] bg-[#17211b] p-5 text-white shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#ffb38a]">현재 1위 후보</p>
          <h2
            id="current-leader-heading"
            className="mt-1 text-2xl font-black leading-tight"
          >
            {bestDate && bestPlace
              ? `${bestDate.date} ${bestDate.time}`
              : "후보를 기다리는 중"}
          </h2>
        </div>
        <span className="rounded-md bg-white/12 px-3 py-2 text-xs font-black">
          {selectedCount}/{totalCount}
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-white/10 p-3">
          <p className="text-xs font-bold text-[#b9c8be]">날짜/시간</p>
          <p className="mt-1 text-base font-black">
            {bestDate ? `${bestDate.date} · ${bestDate.time}` : "후보 없음"}
          </p>
          {bestDate ? (
            <p className="mt-1 text-xs font-bold text-[#dbe7de]">
              ✓ 가능 {bestDate.votes.yes}명 · ? 애매 {bestDate.votes.maybe}명 ·
              × 어려움 {bestDate.votes.no}명
            </p>
          ) : null}
        </div>
        <div className="rounded-lg bg-white/10 p-3">
          <p className="text-xs font-bold text-[#b9c8be]">장소</p>
          <p className="mt-1 text-base font-black">
            {bestPlace ? bestPlace.name : "후보 없음"}
          </p>
          {bestPlace ? (
            <p className="mt-1 text-xs font-bold text-[#dbe7de]">
              ✓ 가능 {bestPlace.votes.yes}명 · ? 애매 {bestPlace.votes.maybe}명 ·
              × 어려움 {bestPlace.votes.no}명
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function VoteExperience({ meeting }: { meeting: Meeting }) {
  const [serverMeeting, setServerMeeting] = useState(meeting);
  const [nickname, setNickname] = useState("");
  const [dateVotes, setDateVotes] = useState<Record<string, VoteState>>({});
  const [placeVotes, setPlaceVotes] = useState<Record<string, VoteState>>({});
  const [persistedDateVotes, setPersistedDateVotes] = useState<
    Record<string, VoteState>
  >({});
  const [persistedPlaceVotes, setPersistedPlaceVotes] = useState<
    Record<string, VoteState>
  >({});
  const [participantId, setParticipantId] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(`moimpick:${meeting.slug}:vote`);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as {
        nickname?: string;
        participantId?: string;
        dateVotes?: Record<string, VoteState>;
        placeVotes?: Record<string, VoteState>;
      };

      queueMicrotask(() => {
        setNickname(parsed.nickname ?? "");
        setParticipantId(parsed.participantId);
        setDateVotes(parsed.dateVotes ?? {});
        setPlaceVotes(parsed.placeVotes ?? {});
        setPersistedDateVotes(parsed.dateVotes ?? {});
        setPersistedPlaceVotes(parsed.placeVotes ?? {});
        setHasSaved(Boolean(parsed.participantId));
      });
    } catch {
      window.localStorage.removeItem(`moimpick:${meeting.slug}:vote`);
    }
  }, [meeting.slug]);

  const localDateOptions = useMemo(
    () =>
      withLocalVotes(
        serverMeeting.dateOptions,
        dateVotes,
        persistedDateVotes,
      ),
    [dateVotes, persistedDateVotes, serverMeeting.dateOptions],
  );
  const localPlaceOptions = useMemo(
    () =>
      withLocalVotes(
        serverMeeting.placeOptions,
        placeVotes,
        persistedPlaceVotes,
      ),
    [persistedPlaceVotes, placeVotes, serverMeeting.placeOptions],
  );
  const bestDate = useMemo(
    () => getBestOrNull(localDateOptions),
    [localDateOptions],
  );
  const bestPlace = useMemo(
    () => getBestOrNull(localPlaceOptions),
    [localPlaceOptions],
  );

  const selectedCount =
    Object.keys(dateVotes).length + Object.keys(placeVotes).length;
  const totalCount =
    serverMeeting.dateOptions.length + serverMeeting.placeOptions.length;
  const progress =
    totalCount === 0 ? 0 : Math.round((selectedCount / totalCount) * 100);
  const trimmedNickname = nickname.trim();
  const canSave = trimmedNickname.length > 0 && selectedCount > 0 && !isSaving;

  function markChanged() {
    setHasSaved(false);
    setSaveError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSave) {
      setSaveError("닉네임을 입력하고 최소 1개 후보에 투표해 주세요.");
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      const response = await fetch(`/api/events/${serverMeeting.slug}/votes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: trimmedNickname,
          participantId,
          dateVotes,
          locationVotes: placeVotes,
        }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "투표를 저장하지 못했습니다.");
      }

      setParticipantId(body.participantId);
      setServerMeeting(body.meeting);
      setPersistedDateVotes(dateVotes);
      setPersistedPlaceVotes(placeVotes);
      window.localStorage.setItem(
        `moimpick:${serverMeeting.slug}:vote`,
        JSON.stringify({
          nickname: trimmedNickname,
          participantId: body.participantId,
          dateVotes,
          placeVotes,
        }),
      );
      setHasSaved(true);
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "저장 중 문제가 생겼어요. 잠시 후 다시 눌러 주세요.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-6xl flex-col gap-4 lg:py-8"
      >
        <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#de6b48]">
                {serverMeeting.host}님의 초대
              </p>
              <h1 className="mt-2 text-3xl font-black leading-tight">
                {serverMeeting.title}
              </h1>
            </div>
            <span className="rounded-md bg-[#edf8f0] px-3 py-2 text-xs font-black text-[#2d6a4f]">
              {progress}% 완료
            </span>
          </div>
          <p className="mt-3 text-base leading-7 text-[#536258]">
            {serverMeeting.intro}
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1.2fr]">
            <label className="block">
              <span className="text-sm font-bold text-[#344038]">닉네임</span>
              <input
                value={nickname}
                onChange={(event) => {
                  setNickname(event.target.value);
                  markChanged();
                }}
                aria-label="투표에 사용할 닉네임"
                placeholder="예: 지우"
                className="mt-2 h-14 w-full rounded-lg border border-[#cfd8d1] bg-[#fbfdfb] px-4 text-base font-semibold outline-none transition focus:border-[#2d6a4f] focus:ring-4 focus:ring-[#2d6a4f]/10"
              />
            </label>

            <div className="rounded-lg bg-[#fff4df] p-4">
              <p className="text-sm font-black text-[#6f4a00]">공유 링크</p>
              <p className="mt-1 break-all text-sm font-bold text-[#17211b]">
                {getShareLink(serverMeeting)}
              </p>
            </div>
          </div>
        </section>

        <LeaderCard
          bestDate={bestDate}
          bestPlace={bestPlace}
          selectedCount={selectedCount}
          totalCount={totalCount}
        />

        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <section aria-labelledby="date-vote-heading">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#de6b48]">Step 1</p>
                <h2 id="date-vote-heading" className="text-2xl font-black">
                  날짜와 시간 투표
                </h2>
              </div>
              <p className="text-right text-xs font-semibold text-[#657268]">
                ✓ 가능 / ? 애매 / × 어려움
              </p>
            </div>
            <div className="grid gap-3">
              {serverMeeting.dateOptions.length === 0 ? (
                <EmptyState label="날짜" />
              ) : (
                serverMeeting.dateOptions.map((option) => (
                  <DateVoteCard
                    key={option.id}
                    option={option}
                    selected={dateVotes[option.id]}
                    persisted={persistedDateVotes[option.id]}
                    onSelect={(state) => {
                      setDateVotes((current) => ({
                        ...current,
                        [option.id]: state,
                      }));
                      markChanged();
                    }}
                  />
                ))
              )}
            </div>
          </section>

          <section aria-labelledby="place-vote-heading">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#de6b48]">Step 2</p>
                <h2 id="place-vote-heading" className="text-2xl font-black">
                  장소 투표
                </h2>
              </div>
              <p className="text-right text-xs font-semibold text-[#657268]">
                지도 없이 빠르게 선택
              </p>
            </div>
            <div className="grid gap-3">
              {serverMeeting.placeOptions.length === 0 ? (
                <EmptyState label="장소" />
              ) : (
                serverMeeting.placeOptions.map((option) => (
                  <PlaceVoteCard
                    key={option.id}
                    option={option}
                    selected={placeVotes[option.id]}
                    persisted={persistedPlaceVotes[option.id]}
                    onSelect={(state) => {
                      setPlaceVotes((current) => ({
                        ...current,
                        [option.id]: state,
                      }));
                      markChanged();
                    }}
                  />
                ))
              )}
            </div>
          </section>
        </div>

        <section
          aria-live="polite"
          className="sticky bottom-3 z-10 rounded-lg border border-[#c9d8cd] bg-white/95 p-3 shadow-lg backdrop-blur"
        >
          {hasSaved ? (
            <p className="mb-2 rounded-md bg-[#edf8f0] px-3 py-2 text-sm font-bold text-[#2d6a4f]">
              ✓ 이미 투표했어요. 선택을 바꾸면 다시 저장할 수 있어요.
            </p>
          ) : null}
          {isSaving ? (
            <p className="mb-2 rounded-md bg-[#fff4df] px-3 py-2 text-sm font-bold text-[#8a5a00]">
              ? 투표를 저장하는 중이에요.
            </p>
          ) : null}
          {saveError ? (
            <p className="mb-2 rounded-md bg-rose-50 px-3 py-2 text-sm font-bold text-rose-800">
              × {saveError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!canSave}
            aria-label="현재 선택한 투표 저장"
            className="min-h-14 w-full rounded-lg bg-[#2d6a4f] px-5 text-base font-black text-white transition hover:bg-[#24573f] disabled:cursor-not-allowed disabled:bg-[#a8b2aa]"
          >
            {isSaving
              ? "저장 중"
              : hasSaved
                ? "투표 저장 완료"
                : "내 투표 저장하기"}
          </button>
        </section>
      </form>
    </main>
  );
}
