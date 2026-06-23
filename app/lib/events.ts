import "server-only";

import { PostgrestError } from "@supabase/supabase-js";
import {
  DateOption,
  Meeting,
  PlaceOption,
  VoteCounts,
  VoteState,
  emptyVotes,
} from "./domain";
import { getSupabaseAdminClient, isSupabaseConfigured } from "./supabase-server";
import { createPublicToken, createSlug, hashAdminToken } from "./tokens";
import {
  confirmEventSchema,
  createEventSchema,
  saveVoteSchema,
} from "./validation";

type EventRow = {
  id: string;
  slug: string;
  title: string;
  host_name: string;
  intro: string;
  status: Meeting["status"];
};

type DateOptionRow = {
  id: string;
  label: string;
  date_label: string;
  time_label: string;
  hint: string;
};

type LocationOptionRow = {
  id: string;
  name: string;
  area: string;
  note: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  provider: string | null;
  place_id: string | null;
  category: string | null;
  url: string | null;
};

type ParticipantRow = {
  id: string;
  nickname: string;
};

type DateVoteRow = {
  date_option_id: string;
  vote: VoteState;
};

type LocationVoteRow = {
  location_option_id: string;
  vote: VoteState;
};

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("Supabase 환경변수가 설정되지 않았습니다.");
  }
}

function assertConfigured() {
  if (!isSupabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }
}

function addVote(counts: VoteCounts, vote: VoteState) {
  counts[vote] += 1;
}

function createCounts(): VoteCounts {
  return { ...emptyVotes };
}

function isUniqueViolation(error: PostgrestError | null) {
  return error?.code === "23505";
}

function mapMeeting({
  event,
  dateOptions,
  locationOptions,
  participants,
  dateVotes,
  locationVotes,
}: {
  event: EventRow;
  dateOptions: DateOptionRow[];
  locationOptions: LocationOptionRow[];
  participants: ParticipantRow[];
  dateVotes: DateVoteRow[];
  locationVotes: LocationVoteRow[];
}): Meeting {
  const dateVoteCounts = new Map<string, VoteCounts>();
  const locationVoteCounts = new Map<string, VoteCounts>();

  for (const option of dateOptions) {
    dateVoteCounts.set(option.id, createCounts());
  }

  for (const option of locationOptions) {
    locationVoteCounts.set(option.id, createCounts());
  }

  for (const vote of dateVotes) {
    const counts = dateVoteCounts.get(vote.date_option_id);
    if (counts) {
      addVote(counts, vote.vote);
    }
  }

  for (const vote of locationVotes) {
    const counts = locationVoteCounts.get(vote.location_option_id);
    if (counts) {
      addVote(counts, vote.vote);
    }
  }

  return {
    slug: event.slug,
    title: event.title,
    host: event.host_name,
    intro: event.intro,
    status: event.status,
    participants: participants.map((participant) => participant.nickname),
    dateOptions: dateOptions.map<DateOption>((option) => ({
      id: option.id,
      label: option.label,
      date: option.date_label,
      time: option.time_label,
      hint: option.hint,
      votes: dateVoteCounts.get(option.id) ?? createCounts(),
    })),
    placeOptions: locationOptions.map<PlaceOption>((option) => ({
      id: option.id,
      name: option.name,
      area: option.area,
      note: option.note,
      address: option.address ?? "",
      lat: option.lat,
      lng: option.lng,
      provider: option.provider ?? "manual",
      placeId: option.place_id ?? "",
      category: option.category ?? "",
      url: option.url ?? "",
      votes: locationVoteCounts.get(option.id) ?? createCounts(),
    })),
  };
}

async function fetchMeetingByEvent(event: EventRow) {
  const supabase = getSupabaseAdminClient();

  const [
    dateOptionsResult,
    locationOptionsResult,
    participantsResult,
  ] = await Promise.all([
    supabase
      .from("date_options")
      .select("id,label,date_label,time_label,hint")
      .eq("event_id", event.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("location_options")
      .select("id,name,area,note,address,lat,lng,provider,place_id,category,url")
      .eq("event_id", event.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("participants")
      .select("id,nickname")
      .eq("event_id", event.id)
      .order("created_at", { ascending: true }),
  ]);

  if (dateOptionsResult.error) throw dateOptionsResult.error;
  if (locationOptionsResult.error) throw locationOptionsResult.error;
  if (participantsResult.error) throw participantsResult.error;

  const dateOptions = dateOptionsResult.data ?? [];
  const locationOptions = locationOptionsResult.data ?? [];
  const dateOptionIds = dateOptions.map((option) => option.id);
  const locationOptionIds = locationOptions.map((option) => option.id);

  const [dateVotesResult, locationVotesResult] = await Promise.all([
    dateOptionIds.length > 0
      ? supabase
          .from("date_votes")
          .select("date_option_id,vote")
          .in("date_option_id", dateOptionIds)
      : Promise.resolve({ data: [], error: null }),
    locationOptionIds.length > 0
      ? supabase
          .from("location_votes")
          .select("location_option_id,vote")
          .in("location_option_id", locationOptionIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (dateVotesResult.error) throw dateVotesResult.error;
  if (locationVotesResult.error) throw locationVotesResult.error;

  return mapMeeting({
    event,
    dateOptions,
    locationOptions,
    participants: participantsResult.data ?? [],
    dateVotes: dateVotesResult.data ?? [],
    locationVotes: locationVotesResult.data ?? [],
  });
}

export async function getEventBySlug(slug: string) {
  assertConfigured();

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("events")
    .select("id,slug,title,host_name,intro,status")
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return fetchMeetingByEvent(data);
}

export async function getEventByAdminToken(adminToken: string) {
  assertConfigured();

  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("events")
    .select("id,slug,title,host_name,intro,status")
    .eq("admin_token_hash", hashAdminToken(adminToken))
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return fetchMeetingByEvent(data);
}

export async function createEvent(input: unknown) {
  assertConfigured();

  const payload = createEventSchema.parse(input);
  const supabase = getSupabaseAdminClient();
  const adminToken = createPublicToken(24);
  let event: EventRow | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data, error } = await supabase
      .from("events")
      .insert({
        slug: createSlug(),
        admin_token_hash: hashAdminToken(adminToken),
        title: payload.title,
        host_name: payload.host,
        intro: payload.intro,
        status: "voting",
      })
      .select("id,slug,title,host_name,intro,status")
      .single();

    if (!error && data) {
      event = data;
      break;
    }

    if (!isUniqueViolation(error)) {
      throw error;
    }
  }

  if (!event) {
    throw new Error("고유한 공유 링크를 생성하지 못했습니다.");
  }

  const { error: dateError } = await supabase.from("date_options").insert(
    payload.dateOptions.map((option, index) => ({
      event_id: event.id,
      label: option.label,
      date_label: option.date,
      time_label: option.time,
      hint: option.hint,
      sort_order: index,
    })),
  );

  if (dateError) throw dateError;

  const { error: locationError } = await supabase
    .from("location_options")
    .insert(
      payload.locationOptions.map((option, index) => ({
        event_id: event.id,
        name: option.name,
        area: option.area,
        note: option.note,
        address: option.address,
        lat: option.lat,
        lng: option.lng,
        provider: option.provider,
        place_id: option.placeId,
        category: option.category,
        url: option.url,
        sort_order: index,
      })),
    );

  if (locationError) throw locationError;

  return {
    meeting: await fetchMeetingByEvent(event),
    adminToken,
  };
}

export async function saveGuestVote(slug: string, input: unknown) {
  assertConfigured();

  const payload = saveVoteSchema.parse(input);
  const supabase = getSupabaseAdminClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id,slug,title,host_name,intro,status")
    .eq("slug", slug)
    .maybeSingle();

  if (eventError) throw eventError;
  if (!event) return null;

  let participantId = payload.participantId;

  if (participantId) {
    const { data: participant, error } = await supabase
      .from("participants")
      .select("id")
      .eq("id", participantId)
      .eq("event_id", event.id)
      .maybeSingle();

    if (error) throw error;
    if (!participant) {
      participantId = undefined;
    }
  }

  if (participantId) {
    const { error } = await supabase
      .from("participants")
      .update({ nickname: payload.nickname })
      .eq("id", participantId)
      .eq("event_id", event.id);

    if (error) throw error;
  } else {
    const { data, error } = await supabase
      .from("participants")
      .insert({ event_id: event.id, nickname: payload.nickname })
      .select("id")
      .single();

    if (error) throw error;
    participantId = data.id;
  }

  const dateEntries = Object.entries(payload.dateVotes);
  if (dateEntries.length > 0) {
    const { error } = await supabase.from("date_votes").upsert(
      dateEntries.map(([dateOptionId, vote]) => ({
        participant_id: participantId,
        date_option_id: dateOptionId,
        vote,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "participant_id,date_option_id" },
    );

    if (error) throw error;
  }

  const locationEntries = Object.entries(payload.locationVotes);
  if (locationEntries.length > 0) {
    const { error } = await supabase.from("location_votes").upsert(
      locationEntries.map(([locationOptionId, vote]) => ({
        participant_id: participantId,
        location_option_id: locationOptionId,
        vote,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "participant_id,location_option_id" },
    );

    if (error) throw error;
  }

  if (payload.comment) {
    const { error } = await supabase.from("comments").insert({
      event_id: event.id,
      participant_id: participantId,
      nickname: payload.nickname,
      body: payload.comment,
    });

    if (error) throw error;
  }

  return {
    participantId,
    meeting: await fetchMeetingByEvent(event),
  };
}

export async function confirmEvent(adminToken: string, input: unknown) {
  assertConfigured();

  const payload = confirmEventSchema.parse(input);
  const supabase = getSupabaseAdminClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id,slug,title,host_name,intro,status")
    .eq("admin_token_hash", hashAdminToken(adminToken))
    .maybeSingle();

  if (eventError) throw eventError;
  if (!event) return null;

  const { error } = await supabase
    .from("events")
    .update({
      status: "confirmed",
      confirmed_date_option_id: payload.dateOptionId,
      confirmed_location_option_id: payload.locationOptionId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", event.id);

  if (error) throw error;

  return getEventByAdminToken(adminToken);
}
