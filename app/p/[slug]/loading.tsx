export default function PollLoading() {
  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 lg:py-8">
        <div className="h-44 animate-pulse rounded-lg bg-white" />
        <div className="h-36 animate-pulse rounded-lg bg-[#17211b]/10" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-lg bg-white" />
          <div className="h-80 animate-pulse rounded-lg bg-white" />
        </div>
      </div>
    </main>
  );
}
