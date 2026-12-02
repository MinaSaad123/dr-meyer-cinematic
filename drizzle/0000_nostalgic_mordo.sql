CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`body` text NOT NULL,
	`rating` integer NOT NULL,
	`created_at` integer NOT NULL,
	`client_hash` text NOT NULL
);
