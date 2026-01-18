CREATE TABLE `aggregatedNews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`summary` text,
	`content` text,
	`sourceUrl` text NOT NULL,
	`sourceName` varchar(255) NOT NULL,
	`author` varchar(255),
	`imageUrl` text,
	`topicId` int,
	`relevanceScore` int DEFAULT 0,
	`publishedAt` timestamp,
	`approved` boolean NOT NULL DEFAULT false,
	`featured` boolean NOT NULL DEFAULT false,
	`contentHash` varchar(64) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aggregatedNews_id` PRIMARY KEY(`id`),
	CONSTRAINT `aggregatedNews_contentHash_unique` UNIQUE(`contentHash`)
);
--> statement-breakpoint
CREATE TABLE `newsAggregatorLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`topicId` int,
	`status` enum('success','error','partial') NOT NULL,
	`newsFound` int NOT NULL DEFAULT 0,
	`newsAdded` int NOT NULL DEFAULT 0,
	`errorMessage` text,
	`executionTime` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsAggregatorLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `newsTopics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`keywords` text NOT NULL,
	`description` text,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `newsTopics_id` PRIMARY KEY(`id`)
);
