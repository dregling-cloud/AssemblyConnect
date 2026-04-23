CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`showId` int NOT NULL,
	`performerId` int NOT NULL,
	`reviewerName` varchar(255) NOT NULL,
	`schoolName` varchar(255) NOT NULL,
	`reviewerEmail` varchar(320),
	`rating` int NOT NULL,
	`title` varchar(255),
	`body` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
