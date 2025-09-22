import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AnnouncementPost, AnnouncementReply } from "../api/announcements.api";
import { Heart, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const schema = z.object({ comment: z.string().min(1, "Digite um comentário").max(400) });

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

export function PostCard({ post }: { post: AnnouncementPost }) {
  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);
  const [replies, setReplies] = useState<AnnouncementReply[]>(post.comments ?? []);
  const { register, handleSubmit, reset, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onLike = () => {
    // otimista
    setLiked((v) => !v);
    setLikes((n) => (liked ? n - 1 : n + 1));
    // TODO: chamar backend
  };

  const onSubmit = handleSubmit((values) => {
    const next: AnnouncementReply = {
      user: "me",
      nameUser: "Você",
      nickNameUser: "voce",
      comment: values.comment.trim(),
      imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=You",
      createdAt: new Date().toISOString(),
    };
    setReplies((prev) => [next, ...prev]);
    reset({ comment: "" });
    // TODO: chamar backend
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="overflow-hidden border">
        {/* Cabeçalho */}
        <div className="flex items-center gap-3 p-4">
          <img
            src={post.imageURL || `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(post.nameUser)}`}
            alt={post.nameUser}
            className="h-10 w-10 rounded-full border object-cover"
          />
          <div className="min-w-0">
            <div className="truncate font-semibold leading-tight">{post.nameUser}</div>
            <div className="text-xs text-muted-foreground">@{post.nickNameUser || post.user} • {timeAgo(post.createdAt)}</div>
          </div>
        </div>

        {/* Título + descrição */}
        <div className="px-4">
          <h3 className="text-base font-semibold leading-tight">{post.title}</h3>
          {post.description && (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {post.description}
            </p>
          )}
        </div>

        {/* Galeria (se houver) */}
        {post.images && post.images.length > 0 && (
          <div className="mt-3 grid gap-1 px-4">
            {/* grid responsiva: 1 imagem => 16/9; 2+ => mosaico simples */}
            {post.images.length === 1 ? (
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg border bg-muted">
                <img
                  src={post.images[0].imageURL}
                  alt={post.images[0].imageName || "image"}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1">
                {post.images.slice(0, 4).map((img, i) => (
                  <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
                    <img
                      src={img.imageURL}
                      alt={img.imageName || `image-${i}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ações */}
        <div className="flex items-center gap-4 px-4 py-3">
          <Button variant="ghost" size="sm" onClick={onLike} className="gap-2">
            <Heart
              className={liked ? "fill-rose-500 text-rose-500" : "text-foreground"}
              size={18}
            />
            <span className="text-sm">{likes}</span>
          </Button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageCircle size={18} />
            <span>{replies.length}</span>
          </div>
        </div>

        <Separator />

        {/* Form de comentário */}
        <form onSubmit={onSubmit} className="flex items-start gap-2 px-4 py-3">
          <img
            src="https://api.dicebear.com/7.x/thumbs/svg?seed=You"
            className="mt-0.5 h-8 w-8 rounded-full border"
          />
          <textarea
            className="min-h-[42px] flex-1 resize-y rounded-md border bg-background p-2 text-sm outline-none ring-0 focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Escreva um comentário…"
            {...register("comment")}
          />
          <Button type="submit" size="sm" disabled={formState.isSubmitting || !formState.isValid}>
            Comentar
          </Button>
        </form>

        {/* Lista de comentários */}
        <div className="space-y-2 p-4 pt-0">
          {replies.length === 0 ? (
            <div className="rounded-md border bg-card/60 p-3 text-center text-sm text-muted-foreground">
              Seja o primeiro a comentar
            </div>
          ) : (
            replies.map((c, idx) => (
              <motion.div
                key={idx + c.user}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-start gap-2 rounded-md border bg-card/60 p-2"
              >
                <img
                  src={c.imageURL || `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(c.nameUser)}`}
                  alt={c.nameUser}
                  className="h-7 w-7 rounded-full border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="truncate text-sm font-medium">{c.nameUser}</div>
                    {c.createdAt && (
                      <div className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</div>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm">{c.comment}</p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </Card>
    </motion.div>
  );
}
