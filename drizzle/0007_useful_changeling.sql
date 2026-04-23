CREATE TABLE `payment_tokens` (
	`id` int AUTO_INCREMENT NOT NULL,
	`token` varchar(64) NOT NULL,
	`leadId` int NOT NULL,
	`performerId` int NOT NULL,
	`performerEmail` varchar(320) NOT NULL,
	`priceCents` int NOT NULL,
	`isExclusive` boolean NOT NULL,
	`used` boolean NOT NULL DEFAULT false,
	`expiresAt` bigint NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `payment_tokens_id` PRIMARY KEY(`id`),
	CONSTRAINT `payment_tokens_token_unique` UNIQUE(`token`)
);
