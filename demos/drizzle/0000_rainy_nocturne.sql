CREATE TABLE "demo_meta" (
	"id" serial PRIMARY KEY NOT NULL,
	"file" varchar(1024) NOT NULL,
	"map" varchar(256) NOT NULL,
	"cfg" varchar(1024) NOT NULL,
	"start" integer NOT NULL,
	"end" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "demo_player" (
	"demo_id" integer NOT NULL,
	"steam_id" integer NOT NULL,
	"name" varchar(256) NOT NULL,
	CONSTRAINT "demo_player_demo_id_steam_id_name_pk" PRIMARY KEY("demo_id","steam_id","name")
);
--> statement-breakpoint
ALTER TABLE "demo_player" ADD CONSTRAINT "demo_player_demo_id_demo_meta_id_fk" FOREIGN KEY ("demo_id") REFERENCES "public"."demo_meta"("id") ON DELETE cascade ON UPDATE no action;