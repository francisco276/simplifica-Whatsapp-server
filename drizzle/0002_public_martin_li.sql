ALTER TABLE "sessions" DROP CONSTRAINT "sessions_sessionId_unique";--> statement-breakpoint
CREATE INDEX "chat_session_id_index" ON "chat" USING btree ("sessionId");--> statement-breakpoint
CREATE INDEX "session_id_index" ON "sessions" USING btree ("sessionId");--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "unique_id_per_session_id" UNIQUE("sessionId","id");