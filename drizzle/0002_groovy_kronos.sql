CREATE TABLE `legislation` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`category` enum('lei_municipal','diario_oficial','ldo','loa','conselho_gestor','direitos_moradores','obrigacoes_prefeitura','outras') NOT NULL,
	`documentUrl` text,
	`externalLink` text,
	`referenceNumber` varchar(100),
	`publishDate` timestamp,
	`addedBy` int NOT NULL,
	`published` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `legislation_id` PRIMARY KEY(`id`)
);
