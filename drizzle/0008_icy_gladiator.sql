CREATE TABLE `usefulLinks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`url` varchar(500) NOT NULL,
	`category` enum('coleta_lixo','saude','educacao','transporte','documentos','outros') NOT NULL,
	`icon` varchar(50),
	`featured` int unsigned NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `usefulLinks_id` PRIMARY KEY(`id`)
);
