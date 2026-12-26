import { motion } from "framer-motion";
import { Check, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { LAUNCH_CITY, UPCOMING_CATEGORIES } from "@/constants";
import { useCategories, useVoteCategory } from "@/hooks/useCategories";

const EMOJIS: Record<string, string> = {
  basketball: "🏀",
  tennis: "🎾",
  travel: "✈️",
  party: "🎶",
  cycling: "🚴",
  hiking: "🏔️",
};

// "Coming to Bhopal": categories that aren't live yet. People vote for what
// opens next. Counts come straight from the server, nothing is padded.
export function ComingToBhopal() {
  const { data, isLoading, isError } = useCategories();
  const vote = useVoteCategory();

  // Fall back to the static list so the section never disappears.
  const items =
    data?.upcoming ??
    UPCOMING_CATEGORIES.map((c) => ({ id: c.id, label: c.label, votes: 0, voted: false }));
  const showCounts = !!data;
  const top = Math.max(0, ...items.map((c) => c.votes));
  const leaderId = top > 0 ? items.find((c) => c.votes === top)?.id : undefined;

  const onVote = (id: string, label: string, voted: boolean) => {
    vote.mutate(id, {
      onSuccess: (res) => {
        if (res.voted && !voted) toast.success(`Voted for ${label}`);
      },
      onError: () => toast.error("Couldn't save your vote. Try again."),
    });
  };

  return (
    <section>
      <div className="flex items-end justify-between mb-1">
        <h2 className="font-display font-bold text-base">Coming to {LAUNCH_CITY}</h2>
        <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          {items.length} in line
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground mb-3">
        We're starting with a few. Vote for what you'd actually show up to. We decide what opens next from these votes.
      </p>

      <div className="space-y-2">
        {items.map((c) => {
          const share = top > 0 ? Math.round((c.votes / top) * 100) : 0;
          return (
            <motion.button
              key={c.id}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading || isError}
              onClick={() => onVote(c.id, c.label, c.voted)}
              aria-pressed={c.voted}
              className={`relative w-full overflow-hidden rounded-xl border text-left transition-colors disabled:opacity-60 ${
                c.voted
                  ? "border-primary/40 bg-primary/[0.06]"
                  : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              {showCounts && (
                <div
                  className="absolute inset-y-0 left-0 bg-white/[0.03] transition-[width] duration-500"
                  style={{ width: `${share}%` }}
                />
              )}
              <div className="relative flex items-center gap-2.5 p-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-base shrink-0">
                  {EMOJIS[c.id] || "•"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-display font-bold text-sm truncate">{c.label}</p>
                    {c.id === leaderId && (
                      <span className="text-[8px] font-mono uppercase tracking-wider text-primary border border-primary/30 rounded-full px-1.5 py-px">
                        Leading
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5 num">
                    {showCounts ? `${c.votes} ${c.votes === 1 ? "vote" : "votes"}` : "Not live yet"}
                  </p>
                </div>
                <div
                  className={`shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider ${
                    c.voted
                      ? "bg-primary text-primary-foreground"
                      : "bg-white/[0.06] border border-white/[0.08] text-foreground/80"
                  }`}
                >
                  {c.voted ? <Check size={11} strokeWidth={3} /> : <ChevronUp size={12} strokeWidth={2.5} />}
                  {c.voted ? "Voted" : "Vote"}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
