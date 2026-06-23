export function SetupRequired() {
  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <section className="mx-auto max-w-2xl rounded-lg border border-[#dfe5dc] bg-white p-5 shadow-sm">
        <p className="text-sm font-black text-[#de6b48]">설정 필요</p>
        <h1 className="mt-2 text-3xl font-black">Supabase 연결이 필요해요.</h1>
        <p className="mt-3 text-base leading-7 text-[#536258]">
          `.env.local`에 `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`를 넣고
          `supabase/migrations/0001_initial_schema.sql`을 적용하면 실제 데이터로
          동작합니다.
        </p>
      </section>
    </main>
  );
}
