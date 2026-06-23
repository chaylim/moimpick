import Link from "next/link";
import { notFound } from "next/navigation";
import { SetupRequired } from "../../../components/setup-required";
import {
  Meeting,
  getBestOption,
  scoreVotes,
  totalVotes,
} from "../../../lib/domain";
import { DatabaseNotConfiguredError, getEventBySlug } from "../../../lib/events";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let meeting;

  try {
    meeting = await getEventBySlug(slug);
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return <SetupRequired />;
    }

    throw error;
  }

  if (!meeting) {
    notFound();
  }

  return <ResultsView meeting={meeting} />;
}

export function ResultsView({ meeting }: { meeting: Meeting }) {
  const bestDate =
    meeting.dateOptions.length > 0 ? getBestOption(meeting.dateOptions) : null;
  const bestPlace =
    meeting.placeOptions.length > 0 ? getBestOption(meeting.placeOptions) : null;

  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:py-8">
        <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm lg:h-fit">
          <p className="text-sm font-black text-[#de6b48]">현재 추천 결과</p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            {bestDate ? `${bestDate.date} ${bestDate.time}` : "날짜 후보 없음"},
            <br />
            {bestPlace ? bestPlace.name : "장소 후보 없음"}
          </h1>
          <p className="mt-3 text-base leading-7 text-[#536258]">
            가능 표가 가장 많고 어려움 표가 적은 조합이에요. 지금 확정하면
            친구들에게 바로 공유하기 좋은 상태입니다.
          </p>

          <div className="mt-5 grid gap-3">
            <div className="rounded-lg bg-[#edf8f0] p-4">
              <p className="text-sm font-black text-[#2d6a4f]">추천 날짜</p>
              <p className="mt-1 text-xl font-black">
                {bestDate ? `${bestDate.date} · ${bestDate.time}` : "후보 없음"}
              </p>
              {bestDate ? (
                <p className="mt-1 text-sm font-semibold text-[#536258]">
                  가능 {bestDate.votes.yes}명 · 애매 {bestDate.votes.maybe}명 ·
                  어려움 {bestDate.votes.no}명
                </p>
              ) : null}
            </div>

            <div className="rounded-lg bg-[#fff4df] p-4">
              <p className="text-sm font-black text-[#8a5a00]">추천 장소</p>
              <p className="mt-1 text-xl font-black">
                {bestPlace ? bestPlace.name : "후보 없음"}
              </p>
              {bestPlace ? (
                <p className="mt-1 text-sm font-semibold text-[#536258]">
                  {bestPlace.area} · {bestPlace.note}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex min-h-13 items-center justify-center rounded-lg bg-[#edf8f0] px-5 text-center text-sm font-black text-[#2d6a4f]">
              생성자 확정은 관리 링크에서 가능해요
            </div>
            <Link
              href={`/p/${meeting.slug}`}
              className="flex min-h-13 items-center justify-center rounded-lg border border-[#b8c6bb] bg-white px-5 text-base font-black text-[#17211b]"
            >
              투표 다시 보기
            </Link>
          </div>
        </section>

        <section className="grid gap-4">
          <ResultTable
            title="날짜 후보 순위"
            rows={meeting.dateOptions.map((option) => ({
              id: option.id,
              label: `${option.date} ${option.time}`,
              sub: option.hint,
              yes: option.votes.yes,
              maybe: option.votes.maybe,
              no: option.votes.no,
              score: scoreVotes(option.votes),
            }))}
          />

          <ResultTable
            title="장소 후보 순위"
            rows={meeting.placeOptions.map((option) => ({
              id: option.id,
              label: option.name,
              sub: `${option.area} · ${option.note}`,
              yes: option.votes.yes,
              maybe: option.votes.maybe,
              no: option.votes.no,
              score: scoreVotes(option.votes),
            }))}
          />

          <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">참여 현황</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {meeting.participants.map((name) => (
                <span
                  key={name}
                  className="rounded-md border border-[#dfe5dc] bg-[#fbfdfb] px-3 py-2 text-sm font-bold"
                >
                  {name} 참여 완료
                </span>
              ))}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

function ResultTable({
  title,
  rows,
}: {
  title: string;
  rows: {
    id: string;
    label: string;
    sub: string;
    yes: number;
    maybe: number;
    no: number;
    score: number;
  }[];
}) {
  const sortedRows = [...rows].sort((a, b) => b.score - a.score);

  return (
    <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm">
      <h2 className="text-xl font-black">{title}</h2>
      <div className="mt-4 grid gap-3">
        {sortedRows.map((row, index) => (
          <article
            key={row.id}
            className="rounded-lg border border-[#e3e9e1] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black text-[#de6b48]">
                  {index + 1}위 · 총 {totalVotes(row)}표
                </p>
                <h3 className="mt-1 text-lg font-black">{row.label}</h3>
                <p className="mt-1 text-sm leading-6 text-[#657268]">
                  {row.sub}
                </p>
              </div>
              <span className="rounded-md bg-[#edf8f0] px-2 py-1 text-xs font-bold text-[#2d6a4f]">
                {row.score}점
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold text-[#657268]">
              가능 {row.yes}명 · 애매 {row.maybe}명 · 어려움 {row.no}명
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
