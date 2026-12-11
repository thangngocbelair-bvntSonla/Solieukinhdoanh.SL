CREATE TABLE `portal_accounts` (
  `id` int AUTO_INCREMENT NOT NULL,
  `code` varchar(64) NOT NULL,
  `displayName` varchar(191) NOT NULL,
  `role` enum('AD','TB','TN','TVV','GUEST') NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `mustChangePassword` boolean NOT NULL DEFAULT true,
  `active` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `portal_accounts_id` PRIMARY KEY(`id`),
  CONSTRAINT `portal_accounts_code_unique` UNIQUE(`code`)
);

--> statement-breakpoint

CREATE TABLE `portal_sessions` (
  `id` int AUTO_INCREMENT NOT NULL,
  `accountId` int NOT NULL,
  `tokenHash` char(64) NOT NULL,
  `expiresAt` timestamp NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `portal_sessions_id` PRIMARY KEY(`id`),
  CONSTRAINT `portal_sessions_tokenHash_unique` UNIQUE(`tokenHash`),
  INDEX `portal_sessions_account_idx` (`accountId`),
  CONSTRAINT `portal_sessions_account_fk` FOREIGN KEY (`accountId`) REFERENCES `portal_accounts`(`id`) ON DELETE CASCADE
);
