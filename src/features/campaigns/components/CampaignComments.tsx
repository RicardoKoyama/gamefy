import { Card } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import type { CampaignDetail, Comment } from "../api/campaign-details.api";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const schema = z.object({
  comment: z.string().min(1, "Digite um comentário").max(400, "Máx. 400 caracteres"),
});

function timeAgo(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.floor(ms / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} d`;
}

export function CampaignComments({ data }: { data: CampaignDetail }) {
  const [comments, setComments] = useState<Comment[]>(() => data.comments ?? []);
  const count = comments.length;
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = handleSubmit((values) => {
    // otimista (mock). Troque por chamada ao backend
    const next: Comment = {
      user: "me",
      name: "Você",
      nickname: "voce",
      comment: values.comment.trim(),
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [next, ...prev]);
    reset({ comment: "" });
  });

  const sorted = useMemo(
    () => [...comments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [comments]
  );

  return (
    <Card className="overflow-hidden border">
      <div className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Comentários</h3>
          <div className="text-sm text-muted-foreground">{count} comentário{count !== 1 ? "s" : ""}</div>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="mb-4 flex items-start gap-2">
          <textarea
            className="min-h-[44px] flex-1 resize-y rounded-md border bg-background p-2 text-sm outline-none ring-0 focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Escreva um comentário…"
            {...register("comment")}
          />
          <Button type="submit" disabled={formState.isSubmitting || !formState.isValid}>
            Publicar
          </Button>
        </form>

        {/* Lista */}
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {sorted.map((c, idx) => (
            <motion.li
              key={c.user + c.createdAt + idx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.03 }}
              className="flex items-start gap-3 rounded-lg border bg-card/50 p-3"
            >
              <img
                src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(c.name || c.user)}`}
                alt={c.name}
                className="h-8 w-8 rounded-full border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="truncate text-sm font-medium">{c.name || c.user}</div>
                  <div className="text-xs text-muted-foreground">• {timeAgo(c.createdAt)}</div>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{c.comment}</p>
              </div>
            </motion.li>
          ))}
          {sorted.length === 0 && (
            <li className="rounded-lg border bg-card/50 p-6 text-center text-sm text-muted-foreground">
              Seja o primeiro a comentar!
            </li>
          )}
        </motion.ul>
      </div>
    </Card>
  );
}
