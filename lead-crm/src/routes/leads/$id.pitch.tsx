import { createFileRoute, Link } from "@tanstack/react-router";
import { PitchGenerator } from "@/components/pitch/pitch-generator";

export const Route = createFileRoute("/leads/$id/pitch")({ component: PitchPage });

function PitchPage() {
  const { id } = Route.useParams();
  return (
    <div>
      <div className="mb-6">
        <Link to="/leads/$id" params={{ id }} className="text-sm text-[var(--color-primary)]">
          ← Back to lead
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Generate Outreach</h1>
      </div>
      <PitchGenerator leadId={id} />
    </div>
  );
}
