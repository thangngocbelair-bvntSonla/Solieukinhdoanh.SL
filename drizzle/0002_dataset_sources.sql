CREATE TABLE `dataset_versions` (
  `id` int AUTO_INCREMENT NOT NULL,
  `status` enum('staging','active','archived') NOT NULL DEFAULT 'staging',
  `createdBy` int NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `activatedAt` timestamp NULL,
  CONSTRAINT `dataset_versions_id` PRIMARY KEY(`id`),
  INDEX `dataset_versions_status_idx` (`status`)
);

--> statement-breakpoint

CREATE TABLE `dataset_files` (
  `id` int AUTO_INCREMENT NOT NULL,
  `versionId` int NOT NULL,
  `kind` enum('APM01','BC02','KPI04') NOT NULL,
  `fileName` varchar(255) NOT NULL,
  `objectKey` varchar(512) NOT NULL,
  `sizeBytes` int NOT NULL,
  `contentType` varchar(127) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `dataset_files_id` PRIMARY KEY(`id`),
  CONSTRAINT `dataset_files_objectKey_unique` UNIQUE(`objectKey`),
  CONSTRAINT `dataset_files_version_kind_unique` UNIQUE(`versionId`,`kind`),
  INDEX `dataset_files_version_idx` (`versionId`),
  CONSTRAINT `dataset_files_version_fk` FOREIGN KEY (`versionId`) REFERENCES `dataset_versions`(`id`) ON DELETE CASCADE
);
