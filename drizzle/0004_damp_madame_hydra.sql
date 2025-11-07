CREATE TABLE `newsImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`newsId` int NOT NULL,
	`mediaId` int NOT NULL,
	`order` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `newsImages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `news` ADD `externalLink` text;