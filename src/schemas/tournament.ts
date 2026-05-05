import { z } from "zod";

export const createTournamentSchema = z.object({
  name: z.string().min(1).max(80)
});

export type CreateTournamentInput = z.infer<typeof createTournamentSchema>;
