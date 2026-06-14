import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listFollowUps } from "@/lib/follow-ups.functions";
import { FollowUpList } from "@/components/follow-ups/follow-up-list";

export const Route = createFileRoute("/follow-ups")({ component: FollowUpsPage });

function FollowUpsPage() {
  const { data } = useQuery({ queryKey: ["followups-all"], queryFn: () => listFollowUps() });
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Follow-ups</h1>
      <FollowUpList rows={(data as never) ?? []} todayIso={todayIso} />
    </div>
  );
}
