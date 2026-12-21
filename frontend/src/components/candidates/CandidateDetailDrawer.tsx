import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Briefcase, Mail, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ScoreRing from "@/components/candidates/ScoreRing";
import RecBadge from "@/components/candidates/RecBadge";
import { apiDelete, apiPatch, errorMessage } from "@/lib/api";
import type { Candidate, CandidateUpdate, Recommendation } from "@/lib/types";
import { scoreColor } from "@/lib/types";
import { cn } from "@/lib/utils";

const RECS: Recommendation[] = ["Shortlist", "Maybe", "Reject"];

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono font-semibold text-white">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#23283B]">
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-out"
          style={{ width: `${value}%`, background: scoreColor(value) }}
        />
      </div>
    </div>
  );
}

export default function CandidateDetailDrawer({ candidate, onClose }: { candidate: Candidate | null; onClose: () => void }) {
  const qc = useQueryClient();
  const invalidate = (jobId: string) => {
    qc.invalidateQueries({ queryKey: ["candidates", jobId] });
    qc.invalidateQueries({ queryKey: ["jobs"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
  };

  const update = useMutation({
    mutationFn: (v: { id: string; body: CandidateUpdate }) => apiPatch<Candidate>(`/candidates/${v.id}`, v.body),
    onSuccess: (c) => {
      invalidate(c.job_id);
      toast.success(`Marked ${c.name} as ${c.recommendation}`);
    },
    onError: (e) => toast.error(errorMessage(e, "Could not update")),
  });
  const remove = useMutation({
    mutationFn: (c: Candidate) => apiDelete<{ ok: boolean }>(`/candidates/${c.id}`),
    onSuccess: (_d, c) => {
      invalidate(c.job_id);
      toast.success("Candidate removed");
      onClose();
    },
    onError: (e) => toast.error(errorMessage(e, "Could not delete")),
  });

  const c = candidate;
  // Prefer the freshly patched recommendation while the list refetches.
  const rec = update.data && c && update.data.id === c.id ? update.data.recommendation : c?.recommendation;

  return (
    <Sheet open={!!c} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto border-l border-[#23283B] bg-[#0D1019] sm:max-w-xl" data-testid="candidate-drawer">
        {c && (
          <>
            <SheetHeader className="border-b border-[#23283B] p-6">
              <div className="flex items-center gap-5">
                <ScoreRing score={c.score} size={96} stroke={7} labelClassName="text-2xl" testId="drawer-score" />
                <div className="min-w-0">
                  <SheetTitle className="truncate font-heading text-2xl text-white" data-testid="drawer-candidate-name">
                    {c.name}
                  </SheetTitle>
                  <SheetDescription className="mt-1 space-y-1 text-slate-400">
                    {c.email && (
                      <span className="flex items-center gap-1.5 text-sm">
                        <Mail className="size-3.5" /> {c.email}
                      </span>
                    )}
                    {c.years_experience != null && (
                      <span className="flex items-center gap-1.5 text-sm">
                        <Briefcase className="size-3.5" /> {c.years_experience} yrs relevant experience
                      </span>
                    )}
                  </SheetDescription>
                  <div className="mt-2 flex items-center gap-2">
                    {rec && <RecBadge value={rec} testId="drawer-recommendation" />}
                    {rec !== c.ai_recommendation && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">AI said {c.ai_recommendation}</span>
                    )}
                  </div>
                </div>
              </div>
            </SheetHeader>

            <div className="space-y-7 p-6">
              <section>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">Your decision</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {RECS.map((r) => (
                    <Button
                      key={r}
                      variant="outline"
                      size="sm"
                      data-testid={`set-${r.toLowerCase()}-button`}
                      disabled={update.isPending}
                      onClick={() => update.mutate({ id: c.id, body: { recommendation: r } })}
                      className={cn(
                        "transition-colors duration-200",
                        rec === r && r === "Shortlist" && "border-emerald-500/60 bg-emerald-500/15 text-emerald-300",
                        rec === r && r === "Maybe" && "border-amber-500/60 bg-amber-500/15 text-amber-300",
                        rec === r && r === "Reject" && "border-rose-500/60 bg-rose-500/15 text-rose-300",
                      )}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">Fit breakdown</p>
                <Bar label="Skills match" value={c.breakdown.skills} />
                <Bar label="Experience fit" value={c.breakdown.experience} />
                <Bar label="Domain relevancy" value={c.breakdown.domain} />
              </section>

              <section className="rounded-xl border border-[#23283B] bg-[#111420] p-4">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">
                  <Sparkles className="size-3.5" /> AI summary
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-200" data-testid="drawer-summary">
                  {c.summary}
                </p>
                {c.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {c.highlights.map((h) => (
                      <li key={h} className="flex gap-2 text-sm text-slate-300">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-emerald-400" />
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">Matched skills · {c.matched_skills.length}</p>
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="drawer-matched-skills">
                  {c.matched_skills.length ? (
                    c.matched_skills.map((s) => (
                      <span key={s} className="rounded-full bg-[#064E3B] px-2.5 py-1 text-xs text-[#34D399]">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">None found</span>
                  )}
                </div>
              </section>
              <section>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">Missing skills · {c.missing_skills.length}</p>
                <div className="mt-2 flex flex-wrap gap-1.5" data-testid="drawer-missing-skills">
                  {c.missing_skills.length ? (
                    c.missing_skills.map((s) => (
                      <span key={s} className="rounded-full bg-[#7F1D1D] px-2.5 py-1 text-xs text-[#FECACA]">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-500">No gaps detected</span>
                  )}
                </div>
              </section>

              <div className="flex items-center justify-between border-t border-[#23283B] pt-5">
                <span className="truncate font-mono text-xs text-slate-500">{c.filename ?? "Pasted text"}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                  data-testid="delete-candidate-button"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(c)}
                >
                  <Trash2 className="size-4" /> Remove
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
