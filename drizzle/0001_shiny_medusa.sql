DROP INDEX "chat_session_id_index";--> statement-breakpoint
DROP INDEX "contact_session_id_and_workspace_id";--> statement-breakpoint
DROP INDEX "unique_id_per_session_id";--> statement-breakpoint
DROP INDEX "session_id_index";--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_sessionId_unique" UNIQUE("sessionId");