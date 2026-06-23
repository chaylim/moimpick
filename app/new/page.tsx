import Link from "next/link";
import { NewEventForm } from "../components/new-event-form";

export default function NewMeetingPage() {
  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center rounded-lg px-1 text-sm font-bold text-[#2d6a4f]"
        >
          홈으로
        </Link>

        <section className="mt-2 rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm sm:p-7">
          <p className="text-sm font-black text-[#de6b48]">새 약속 만들기</p>
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            친구들에게 보낼 초대장을 준비해요.
          </h1>
          <p className="mt-3 text-base leading-7 text-[#536258]">
            입력한 후보는 Supabase Postgres에 저장되고, 생성자에게는 별도의
            관리 링크가 발급됩니다.
          </p>

          <NewEventForm />
        </section>
      </div>
    </main>
  );
}
