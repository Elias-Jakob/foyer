import { describe, expect, it } from "vitest";
import { calcEffects } from "../src";
import type { CauseAndEffect, RoundResult } from "../src/types";
import { DECISIONS, ROUNDS, START } from "./fixtures/game.fixture";

// Plays the fixture game the way the scheduler does: every company's next state is
// calculated from the same start-of-round results of all companies.
function play(): CauseAndEffect[][] {
	let state: RoundResult[] = START.map((s, i) => ({
		...s, id: i + 1, gameId: 1, roundId: 1, locked: false, lockedAt: null,
	}));
	const history: CauseAndEffect[][] = [];

	for (let round = 0; round < ROUNDS; round++) {
		const decisions = DECISIONS[round] ?? {};
		state = state.map(r => ({ ...r, ...decisions[r.companyId] }));
		const results = state.map(r => calcEffects(r, state));
		history.push(results);
		state = results.map((r, i) => ({ ...state[i]!, ...pickStored(r), roundId: round + 2 }));
	}
	return history;
}

// Only the fields the game service writes back to round_results carry over.
const pickStored = (r: CauseAndEffect) => ({
	capital: r.capital, customers: r.customers, quality: r.quality,
	nDevelopers: r.nDevelopers, nSalespeople: r.nSalespeople, nSupport: r.nSupport,
	price: r.price, marketing: r.marketing,
});

describe("calcEffects: 3 companies, 10 rounds", () => {
	it("matches the snapshot", () => {
		expect(play()).toMatchSnapshot();
	});
});
