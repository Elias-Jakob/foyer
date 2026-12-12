import { games, companies, rounds, roundResults } from "@utils/db";

export type Game = typeof games.$inferSelect;
export type Company = typeof companies.$inferSelect;
export type Round = typeof rounds.$inferSelect;
export type RoundResult = typeof roundResults.$inferSelect;

export type { CauseAndEffect } from "@sim";

// packages/sim keeps its own copy of RoundResult so it imports nothing from Drizzle.
// These lines fail to compile if the two drift apart.
type SimRoundResult = import("@sim").RoundResult;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
export const roundResultMatchesSim: Same<RoundResult, SimRoundResult> = true;


