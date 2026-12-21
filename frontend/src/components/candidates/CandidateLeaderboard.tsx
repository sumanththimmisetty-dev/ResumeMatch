import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ScoreRing from "@/components/candidates/ScoreRing";
import RecBadge from "@/components/candidates/RecBadge";
import type { Candidate, Recommendation } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "All" | Recommendation;
const FILTERS: Filter[] = ["All", "Shortlist", "Maybe", "Reject"];

function toCsv(jobTitle: string, rows: Candidate[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Rank", "Name", "Email", "Match %", "Recommendation", "AI Recommendation", "Skills %", "Experience %", "Domain %", "Matched Skills", "Missing Skills", "Summary", "File", "Added"];
  const lines = rows.map((c, i) =>
    [i + 1, c.name, c.email, c.score, c.recommendation, c.ai_recommendation, c.breakdown.skills, c.breakdown.experience, c.breakdown.domain, c.matched_skills.join("; "), c.missing_skills.join("; "), c.summary, c.filename, c.created_at]
      .map(esc)
      .join(","),
  );
  const blob = new Blob([[header.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${jobTitle.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}_rankings.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function CandidateLeaderboard({ jobTitle, candidates, loading, onOpen }: { jobTitle: string; candidates: Candidate[]; loading: boolean; onOpen: (c: Candidate) => void }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [q, setQ] = useState("");

  const ranked = useMemo(() => [...candidates].sort((a, b) => b.score - a.score), [candidates]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ranked.filter(
      (c) =>
        (filter === "All" || c.recommendation === filter) &&
        (!needle || c.name.toLowerCase().includes(needle) || c.matched_skills.some((s) => s.toLowerCase().includes(needle))),
    );
  }, [ranked, filter, q]);
  const counts = useMemo(() => {
    const m: Record<Filter, number> = { All: candidates.length, Shortlist: 0, Maybe: 0, Reject: 0 };
    candidates.forEach((c) => m[c.recommendation]++);
    return m;
  }, [candidates]);

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#23283B] bg-[#111420]/80 shadow-2xl" data-testid="candidate-leaderboard">
      <div className="flex flex-col gap-4 border-b border-[#23283B] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">Leaderboard</p>
          <h2 className="font-heading text-xl font-semibold text-white">Ranked by match %</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[#23283B] bg-[#0D1019] p-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                data-testid={`filter-${f.toLowerCase()}`}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-200",
                  filter === f ? "bg-emerald-500/15 text-emerald-300" : "text-slate-400 hover:text-white",
                )}
              >
                {f} <span className="font-mono text-[10px] opacity-70">{counts[f]}</span>
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              data-testid="candidate-search-input"
              placeholder="Name or skill"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-8 w-44 pl-8 text-sm"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            data-testid="export-csv-button"
            disabled={ranked.length === 0}
            onClick={() => toCsv(jobTitle, ranked)}
          >
            <Download className="size-4" /> CSV
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2 p-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#181D2E]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="p-12 text-center" data-testid="leaderboard-empty-state">
          <Users className="mx-auto size-10 text-slate-600" />
          <p className="mt-3 font-heading font-semibold text-white">
            {candidates.length === 0 ? "No candidates yet" : "No candidates match this filter"}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {candidates.length === 0 ? "Upload resumes on the left and they'll appear here, ranked." : "Try a different filter or search."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#23283B]">
          <AnimatePresence initial={false}>
            {rows.map((c) => {
              const rank = ranked.indexOf(c) + 1;
              return (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <button
                    type="button"
                    data-testid={`candidate-row-${c.id}`}
                    onClick={() => onOpen(c)}
                    className="group flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors duration-200 hover:bg-white/[0.03]"
                  >
                    <span
                      className={cn(
                        "w-8 font-mono text-sm font-bold",
                        rank === 1 ? "text-emerald-400" : rank <= 3 ? "text-slate-300" : "text-slate-500",
                      )}
                      data-testid="candidate-rank"
                    >
                      #{rank}
                    </span>
                    <ScoreRing score={c.score} size={48} stroke={4} labelClassName="text-[11px]" testId="candidate-score" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-white transition-colors duration-200 group-hover:text-emerald-300" data-testid="candidate-name">
                        {c.filename ?? (c.name === "Unknown Candidate" ? "Unknown Candidate" : c.name)}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {c.matched_skills.slice(0, 4).map((s) => (
                          <span key={s} className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-300">
                            {s}
                          </span>
                        ))}
                        {c.missing_skills.length > 0 && (
                          <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-[11px] text-rose-300">
                            −{c.missing_skills.length} missing
                          </span>
                        )}
                      </div>
                    </div>
                    <RecBadge value={c.recommendation} testId="candidate-recommendation" />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
