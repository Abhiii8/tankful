-- Tankful MySQL Schema for cPanel (Database: Loadmarx_Tankful)
-- Run this in phpMyAdmin after selecting database `Loadmarx_Tankful`.

CREATE TABLE IF NOT EXISTS `vehicles` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(80) NOT NULL,
  `fuel` ENUM('petrol', 'diesel', 'cng', 'lpg', 'ev') NOT NULL DEFAULT 'petrol',
  `tank` DOUBLE NULL,
  `sample` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `fills` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `vehicle_id` VARCHAR(64) NOT NULL,
  `fill_date` DATE NOT NULL,
  `odo` DOUBLE NOT NULL,
  `price` DOUBLE NOT NULL,
  `qty` DOUBLE NOT NULL,
  `amount` DOUBLE NOT NULL,
  `full_tank` TINYINT(1) NOT NULL DEFAULT 1,
  `missed` TINYINT(1) NOT NULL DEFAULT 0,
  `remain_range` DOUBLE NULL,
  `station` VARCHAR(120) NOT NULL DEFAULT '',
  `note` VARCHAR(255) NOT NULL DEFAULT '',
  `sample` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_vehicle_date` (`vehicle_id`, `fill_date`, `odo`),
  CONSTRAINT `fk_fills_vehicle` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
