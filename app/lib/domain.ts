export type VoteState = "yes" | "maybe" | "no";

export type VoteCounts = Record<VoteState, number>;

export type DateOption = {
  id: string;
  label: string;
  date: string;
  time: string;
  hint: string;
  votes: VoteCounts;
};

export type PlaceOption = {
  id: string;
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
  votes: VoteCounts;
};

export type Meeting = {
  slug: string;
  title: string;
  host: string;
  intro: string;
  status: "draft" | "voting" | "confirmed";
  participants: string[];
  dateOptions: DateOption[];
  placeOptions: PlaceOption[];
};

export const emptyVotes: VoteCounts = {
  yes: 0,
  maybe: 0,
  no: 0,
};

export const voteLabels: Record<VoteState, string> = {
  yes: "가능",
  maybe: "애매",
  no: "어려움",
};

export const voteTone: Record<VoteState, string> = {
  yes: "border-emerald-200 bg-emerald-50 text-emerald-800",
  maybe: "border-amber-200 bg-amber-50 text-amber-800",
  no: "border-rose-200 bg-rose-50 text-rose-800",
};

export function getShareLink(meeting: Pick<Meeting, "slug">) {
  return `moimpick.app/p/${meeting.slug}`;
}

export function scoreVotes(votes: VoteCounts) {
  return votes.yes * 2 + votes.maybe - votes.no * 2;
}

export function totalVotes(votes: VoteCounts) {
  return votes.yes + votes.maybe + votes.no;
}

export function getBestOption<T extends { votes: VoteCounts }>(options: T[]) {
  return options.reduce((best, option) =>
    scoreVotes(option.votes) > scoreVotes(best.votes) ? option : best,
  );
}
