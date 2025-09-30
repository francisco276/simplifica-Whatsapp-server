CREATE TYPE "public"."user_role" AS ENUM('admin', 'user', 'reader');--> statement-breakpoint
CREATE TABLE "session_access" (
	"id" serial PRIMARY KEY NOT NULL,
	"sessionId" varchar(128) NOT NULL,
	"workspaceId" text NOT NULL,
	"userId" text NOT NULL,
	"grantedBy" text NOT NULL,
	CONSTRAINT "session_acess_table" UNIQUE("workspaceId","userId","sessionId")
);
--> statement-breakpoint
CREATE TABLE "templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(128),
	"workspaceId" text NOT NULL,
	"description" text,
	"message" text,
	"active" boolean DEFAULT true NOT NULL,
	"createdBy" varchar(128) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"updatedBy" varchar(128) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "workspaces" DROP CONSTRAINT "workspaces_id_unique";--> statement-breakpoint
ALTER TABLE "preferences" ALTER COLUMN "config" SET DEFAULT '{"notifications":{"onMessageSend":true},"privacy":{"doNotSyncPreviousChats":false}}'::jsonb;--> statement-breakpoint
ALTER TABLE "authorization" ADD COLUMN "role" "user_role" DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE "sessions" ADD COLUMN "createdBy" varchar(128) NOT NULL;--> statement-breakpoint
ALTER TABLE "session_access" ADD CONSTRAINT "session_access_workspaceId_workspaces_id_fk" FOREIGN KEY ("workspaceId") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "templates" ADD CONSTRAINT "templates_workspaceId_workspaces_id_fk" FOREIGN KEY ("workspaceId") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "authorization" ADD CONSTRAINT "unique_user_on_workspace" UNIQUE("work","userId");