import { VoteExperience } from "../../components/vote-experience";
import { SetupRequired } from "../../components/setup-required";
import { DatabaseNotConfiguredError, getEventBySlug } from "../../lib/events";
import { notFound } from "next/navigation";

export default async function PollPage({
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

  return <VoteExperience meeting={meeting} />;
}
