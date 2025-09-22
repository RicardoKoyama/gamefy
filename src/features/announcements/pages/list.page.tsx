import { useQuery } from "@tanstack/react-query";
import { fetchAnnouncements } from "../api/announcements.api";
import { PostCard } from "../components/PostCard";

function Skeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-muted/30 p-4">
          <div className="mb-3 h-8 w-52 animate-pulse rounded bg-muted/60" />
          <div className="h-36 w-full animate-pulse rounded bg-muted/40" />
        </div>
      ))}
    </div>
  );
}

export function AnnouncementsListPage() {
  const q = useQuery({ queryKey: ["announcements"], queryFn: fetchAnnouncements });

  if (q.isLoading || !q.data) return <Skeleton />;

  const posts = q.data.comments;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <h1 className="text-2xl font-extrabold tracking-wide">Comunicados</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fique por dentro das novidades, metas e anúncios oficiais.
        </p>
      </div>

      <div className="space-y-4">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </div>
  );
}
