export default function ResultsLoading() {
  return (
    <main className="min-h-screen bg-[#f6faf6] px-4 py-5 text-[#17211b]">
      <div className="mx-auto grid w-full max-w-5xl gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:py-8">
        <div className="h-96 animate-pulse rounded-lg bg-white" />
        <div className="h-96 animate-pulse rounded-lg bg-white" />
      </div>
    </main>
  );
}
