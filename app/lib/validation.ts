import { z } from "zod";

export const voteStateSchema = z.enum(["yes", "maybe", "no"]);

const nonEmptyText = z.string().trim().min(1).max(120);

export const createEventSchema = z.object({
  title: nonEmptyText,
  host: nonEmptyText,
  intro: z.string().trim().min(1).max(500),
  dateOptions: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        date: z.string().trim().min(1).max(80),
        time: z.string().trim().min(1).max(80),
        hint: z.string().trim().max(160).default(""),
      }),
    )
    .min(1)
    .max(10),
  locationOptions: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(120),
        area: z.string().trim().max(80).default(""),
        note: z.string().trim().max(160).default(""),
        address: z.string().trim().max(240).optional().default(""),
        lat: z.number().finite().optional().nullable(),
        lng: z.number().finite().optional().nullable(),
        provider: z.string().trim().max(40).optional().default("manual"),
        placeId: z.string().trim().max(120).optional().default(""),
        category: z.string().trim().max(120).optional().default(""),
        url: z.string().trim().url().optional().or(z.literal("")).default(""),
      }),
    )
    .min(1)
    .max(10),
});

export const saveVoteSchema = z.object({
  nickname: nonEmptyText,
  participantId: z.string().uuid().optional(),
  dateVotes: z.record(z.string().uuid(), voteStateSchema).default({}),
  locationVotes: z.record(z.string().uuid(), voteStateSchema).default({}),
  comment: z.string().trim().max(500).optional(),
});

export const confirmEventSchema = z.object({
  dateOptionId: z.string().uuid(),
  locationOptionId: z.string().uuid(),
});

export const placeSearchSchema = z.object({
  query: z.string().trim().min(2).max(80),
});
