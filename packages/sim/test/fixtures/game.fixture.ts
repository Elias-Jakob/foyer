// =============================================================================
// FIXTURE: starting values and decisions for the snapshot game.
// Edit freely. After a change run `npm test -- -u` to rewrite the snapshot,
// then review the snapshot diff.
// =============================================================================
import type { RoundResult } from "../../src/types";

export const ROUNDS = 10;

// Starting state of each company (round 0).
export const START: Omit<RoundResult, "id" | "gameId" | "roundId" | "locked" | "lockedAt">[] = [
	{ companyId: 1, capital: 500_000, customers: 0, quality: 10, nDevelopers: 0, nSalespeople: 0, nSupport: 0, hireDev: 0, hireSal: 0, price: 1000, marketing: 0, ownership: 100 },
	{ companyId: 2, capital: 500_000, customers: 0, quality: 10, nDevelopers: 0, nSalespeople: 0, nSupport: 0, hireDev: 0, hireSal: 0, price: 1000, marketing: 0, ownership: 100 },
	{ companyId: 3, capital: 500_000, customers: 0, quality: 10, nDevelopers: 0, nSalespeople: 0, nSupport: 0, hireDev: 0, hireSal: 0, price: 1000, marketing: 0, ownership: 100 },
];

// What a company decides at the start of a round. Fields left out keep last round's value.
export type Decision = Partial<Pick<RoundResult, "nDevelopers" | "nSalespeople" | "nSupport" | "price" | "marketing">>;

// DECISIONS[round][companyId]: applied before calcEffects runs for that round.
// Rounds without an entry keep everything as it was.
export const DECISIONS: Record<number, Record<number, Decision>> = {
	0: {
		1: { nDevelopers: 2, nSalespeople: 2, nSupport: 1 },
		2: { nDevelopers: 1, nSalespeople: 3, nSupport: 0, price: 800 },
		3: { nDevelopers: 3, nSalespeople: 1, nSupport: 1, price: 1200, marketing: 5_000 },
	},
	3: {
		1: { nSupport: 2 },
		2: { price: 2600 }, // price shock test
	},
	6: {
		3: { nSalespeople: 3, marketing: 0 },
	},
};
