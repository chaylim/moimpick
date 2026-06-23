import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-10">
        <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm sm:p-8">
          <p className="text-sm font-black text-[#de6b48]">MoimPick</p>
          <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
            약속 날짜와 장소,
            <br />
            친구들이 직접 골라요.
          </h1>
          <p className="mt-4 text-base leading-7 text-[#536258] sm:text-lg">
            링크 하나를 공유하면 친구들이 회원가입 없이 닉네임만 입력하고
            날짜, 시간, 장소를 30초 안에 투표할 수 있어요.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/new"
              className="flex min-h-13 items-center justify-center rounded-lg bg-[#2d6a4f] px-5 text-base font-black text-white transition hover:bg-[#24573f]"
            >
              새 약속 만들기
            </Link>
            <Link
              href="/new"
              className="flex min-h-13 items-center justify-center rounded-lg border border-[#b8c6bb] bg-white px-5 text-base font-black text-[#17211b] transition hover:bg-[#edf8f0]"
            >
              1분 만에 초대장 준비
            </Link>
          </div>
        </section>

        <section className="rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm sm:p-6">
          <div className="rounded-lg bg-[#17211b] p-4 text-white">
            <p className="text-sm font-bold text-[#ffb38a]">
              민지님의 초대장
            </p>
            <h2 className="mt-2 text-3xl font-black">토요일 저녁 번개</h2>
            <p className="mt-3 text-sm leading-6 text-[#dbe7de]">
              오랜만에 얼굴 보고 밥 먹자! 편한 시간과 장소만 톡톡 골라줘.
            </p>
          </div>

          <div className="mt-4 grid gap-3">
            {[
              ["6월 27일 토요일", "오후 6:00", "저녁 먹기 딱 좋은 시간"],
              ["6월 27일 토요일", "오후 8:00", "일 끝나고 오기 좋아요"],
              ["6월 28일 일요일", "오후 1:00", "카페까지 이어가기 편해요"],
            ].map(([date, time, hint]) => (
              <div
                key={`${date}-${time}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#e3e9e1] p-4"
              >
                <div>
                  <p className="text-sm font-black text-[#17211b]">
                    {date}
                  </p>
                  <p className="text-sm font-semibold text-[#657268]">
                    {time} · {hint}
                  </p>
                </div>
                <span className="rounded-md bg-[#edf8f0] px-2 py-1 text-xs font-bold text-[#2d6a4f]">
                  예시
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
