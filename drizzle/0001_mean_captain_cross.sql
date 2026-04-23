CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `categories_name_unique` UNIQUE(`name`),
	CONSTRAINT `categories_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `lead_purchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`performerId` int NOT NULL,
	`userId` int NOT NULL,
	`amountCents` int NOT NULL,
	`stripePaymentIntentId` varchar(255),
	`stripeStatus` varchar(50),
	`purchasedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lead_purchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`showId` int NOT NULL,
	`performerId` int NOT NULL,
	`categoryId` int NOT NULL,
	`teacherName` varchar(255) NOT NULL,
	`schoolName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(30),
	`preferredDates` text,
	`message` text,
	`city` varchar(100) NOT NULL,
	`state` varchar(50) NOT NULL,
	`status` enum('exclusive','open','purchased','expired') NOT NULL DEFAULT 'exclusive',
	`exclusivePrice` int NOT NULL DEFAULT 1000,
	`openPrice` int NOT NULL DEFAULT 500,
	`exclusiveExpiresAt` bigint NOT NULL,
	`notifiedPerformer` boolean NOT NULL DEFAULT false,
	`notifiedCategory` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `performer_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`businessName` varchar(255) NOT NULL,
	`contactName` varchar(255) NOT NULL,
	`contactEmail` varchar(320) NOT NULL,
	`contactPhone` varchar(30),
	`bio` text,
	`website` varchar(500),
	`photoUrl` text,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`rejectionReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `performer_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`settingKey` varchar(100) NOT NULL,
	`value` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_settingKey_unique` UNIQUE(`settingKey`)
);
--> statement-breakpoint
CREATE TABLE `shows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`performerId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(300) NOT NULL,
	`description` text,
	`categoryId` int NOT NULL,
	`gradeLevel` enum('pre-k','k-5','middle','high','all') NOT NULL DEFAULT 'all',
	`states` json,
	`travelRadius` int,
	`setupRequirements` text,
	`duration` varchar(100),
	`youtubeVideoUrl` varchar(500),
	`photoUrls` json,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shows_id` PRIMARY KEY(`id`),
	CONSTRAINT `shows_slug_unique` UNIQUE(`slug`)
);
