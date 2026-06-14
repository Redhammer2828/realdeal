import { createFileRoute } from "@tanstack/react-router";
import { processEmailQueue } from "@/lib/email.functions";

// Cron / automation endpoint. Point a scheduler (Vercel Cron, cron-job.org,
// GitHub Action) at GET /api/process-emails with header `x-cron-secret: <EMAIL_CRON_SECRET>`.
// It sends every due email in the queue.
export const Route = createFileRoute("/api/process-emails")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env.EMAIL_CRON_SECRET;
        if (secret) {
          const provided = request.headers.get("x-cron-secret");
          if (provided !== secret) {
            return new Response("Unauthorized", { status: 401 });
          }
        }
        try {
          const result = await processEmailQueue();
          return Response.json(result);
        } catch (e) {
          return new Response(e instanceof Error ? e.message : "error", { status: 500 });
        }
      },
    },
  },
});
