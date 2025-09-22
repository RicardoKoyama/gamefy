import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CampaignHeader } from "../components/CampaignHeader";
import { CampaignLeaderboard } from "../components/CampaignLeaderboard";
import { fetchCampaignDetail } from "../api/campaign-details.api";
import { CampaignComments } from "../components/CampaignComments"; // <= NOVO

function Skeleton() {
  return (
    <div className="space-y-4">
      <div className="h-56 w-full animate-pulse rounded-xl bg-muted/40" />
      <div className="h-10 w-56 animate-pulse rounded-md bg-muted/40" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border bg-muted/30" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-xl border bg-muted/30" />
    </div>
  );
}

export function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();

  const q = useQuery({
    queryKey: ["campaign-detail", id],
    queryFn: () => fetchCampaignDetail(id || ""),
    enabled: !!id,
  });

  if (q.isLoading || !q.data) return <Skeleton />;

  const data = q.data;

  return (
    <div className="space-y-4">
      <CampaignHeader data={data} />
      <CampaignLeaderboard data={data} />
      <CampaignComments data={data} /> {/* <= NOVO */}
    </div>
  );
}
