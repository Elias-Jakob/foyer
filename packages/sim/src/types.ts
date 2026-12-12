// Temporary mirror of the game service's types, so this package imports nothing from Drizzle.
// RoundResult mirrors `typeof roundResults.$inferSelect` (services/game/db/schema/roundResults.ts);
// services/game/utils/types.ts checks at compile time that the two stay compatible.

export type RoundResult = {
	id: number;
	gameId: number;
	roundId: number;
	companyId: number;
	capital: number;
	customers: number;
	quality: number;
	nDevelopers: number;
	nSalespeople: number;
	nSupport: number;
	hireDev: number;
	hireSal: number;
	price: number;
	marketing: number;
	ownership: number;
	locked: boolean;
	lockedAt: Date | null;
};

export type CauseAndEffect = {
	companyId: number;
	// causes
	nDevelopers: number;
	nSalespeople: number;
	nSupport: number;
	marketing: number;
	price: number;
	// saved effects
	quality: number;
	customers: number;
	capital: number;
	// unsaved effects
	attr?: number;
	churn?: number;
	newCustomers?: number;
	costOfService?: number;
	revenue?: number;
	profit?: number;
	burn?: number;
	runway?: number;

	valuation?: number;
	// TODO:
	// employeeContentment?: number;
	// productivity?: number;
};
