import { z } from "zod";

export const createPlayerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional() // tighten validation later
});

export type CreatePlayerInput = z.infer<typeof createPlayerSchema>;
