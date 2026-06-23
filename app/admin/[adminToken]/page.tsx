import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminConfirmPanel } from "../../components/admin-confirm-panel";
import { SetupRequired } from "../../components/setup-required";
import {
  getBestOption,
  getShareLink,
  scoreVotes,
} from "../../lib/domain";
import {
  DatabaseNotConfiguredError,
  getEventByAdminToken,
} from "../../lib/events";

export default async function AdminPage({
  params,
}: {
  params: Promise<{ adminToken: string }>;
}) {
  const { adminToken } = await params;
  let meeting;

  try {
    meeting = await getEventByAdminToken(adminToken);
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return <SetupRequired />;
    }

    throw error;
  }

  if (!meeting) {
    notFound();
  }

  const bestDate =
    meeting.dateOptions.length > 0 ? getBestOption(meeting.dateOptions) : null;
  const bestPlace =
    meeting.placeOptions.length > 0 ? getBestOption(meeting.placeOptions) : null;

  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link
            href={`/p/${meeting.slug}/results`}
            className="inline-flex min-h-10 items-center rounded-lg px-1 text-sm font-bold text-[#2d6a4f]"
          >
            결과로
          </Link>
          <span className="rounded-md bg-[#17211b] px-3 py-2 text-xs font-bold text-white">
            생성자 관리
          </span>
        </div>

        <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm sm:p-7">
          <p className="text-sm font-black text-[#de6b48]">{meeting.host}님</p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            약속을 확정할 준비가 됐어요.
          </h1>
          <p className="mt-3 text-base leading-7 text-[#536258]">
            현재 투표 기준 추천 조합을 확인하고, 확정 메시지를 친구들에게
            공유하는 화면입니다. 저장과 알림 전송은 다음 단계에서 연결합니다.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <div className="rounded-lg bg-[#edf8f0] p-4">
              <p className="text-sm font-black text-[#2d6a4f]">확정 날짜</p>
              <p className="mt-1 text-xl font-black">
                {bestDate ? `${bestDate.date} · ${bestDate.time}` : "후보 없음"}
              </p>
              {bestDate ? (
                <p className="mt-1 text-sm font-semibold text-[#536258]">
                  점수 {scoreVotes(bestDate.votes)}점
                </p>
              ) : null}
            </div>
            <div className="rounded-lg bg-[#fff4df] p-4">
              <p className="text-sm font-black text-[#8a5a00]">확정 장소</p>
              <p className="mt-1 text-xl font-black">
                {bestPlace ? bestPlace.name : "후보 없음"}
              </p>
              {bestPlace ? (
                <p className="mt-1 text-sm font-semibold text-[#536258]">
                  {bestPlace.area}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-[#dfe5dc] p-4">
            <p className="text-sm font-black text-[#344038]">
              공유 메시지 미리보기
            </p>
            <p className="mt-2 text-sm leading-6 text-[#536258]">
              {meeting.title} 확정!{" "}
              {bestDate && bestPlace
                ? `${bestDate.date} ${bestDate.time}, ${bestPlace.name}에서 만나요.`
                : "후보를 확인해 주세요."}{" "}
              자세한 내용은 {getShareLink(meeting)}에서 확인해줘.
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <AdminConfirmPanel
              adminToken={adminToken}
              dateOptionId={bestDate?.id}
              locationOptionId={bestPlace?.id}
              initialStatus={meeting.status}
            />
            <Link
              href={`/p/${meeting.slug}`}
              className="flex min-h-13 items-center justify-center rounded-lg border border-[#b8c6bb] bg-white px-5 text-base font-black text-[#17211b]"
            >
              투표 화면 확인
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
