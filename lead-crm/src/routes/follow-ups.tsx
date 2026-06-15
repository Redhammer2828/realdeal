import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { listFollowUps } from "@/lib/follow-ups.functions";
import { FollowUpList } from "@/components/follow-ups/follow-up-list";
import { PageHeader } from "@/components/ui/page-header";

export const Route = createFileRoute("/follow-ups")({ component: FollowUpsPage });

function FollowUpsPage() {
  const { data } = useQuery({ queryKey: ["followups-all"], queryFn: () => listFollowUps() });
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-3xl">
      <PageHeader
        icon={CalendarClock}
        title="Follow-ups"
        subtitle="Every scheduled touch, overdue first."
      />
      <FollowUpList rows={(data as never) ?? []} todayIso={todayIso} />
    </div>
  );
}
