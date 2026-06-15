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
          // Accept either a custom header (cron-job.org etc.) or
          // Vercel Cron's `Authorization: Bearer <secret>`.
          const headerSecret = request.headers.get("x-cron-secret");
          const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
          if (headerSecret !== secret && bearer !== secret) {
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
