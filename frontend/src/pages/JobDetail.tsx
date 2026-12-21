import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ChevronDown, Trash2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import ResumeUploadZone from "@/components/candidates/ResumeUploadZone";
import type { QueueItem } from "@/components/candidates/ResumeUploadZone";
import CandidateLeaderboard from "@/components/candidates/CandidateLeaderboard";
import CandidateDetailDrawer from "@/components/candidates/CandidateDetailDrawer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiDelete, apiGet, apiPost, apiUpload, errorMessage } from "@/lib/api";
import type { Candidate, CandidateText, Job } from "@/lib/types";

type Task = { item: QueueItem; run: () => Promise<Candidate> };

export default function JobDetail() {
  const { id = "" } = useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const jobQ = useQuery({ queryKey: ["job", id], queryFn: () => apiGet<Job>(`/jobs/${id}`) });
  const candQ = useQuery({ queryKey: ["candidates", id], queryFn: () => apiGet<Candidate[]>(`/jobs/${id}/candidates`) });
  const job = jobQ.isError ? undefined : jobQ.data;
  const candidates = candQ.isError ? [] : (candQ.data ?? []);
  const open = candidates.find((c) => c.id === openId) ?? null;

  const delJob = useMutation({
    mutationFn: () => apiDelete<{ ok: boolean }>(`/jobs/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Job deleted");
      navigate("/dashboard");
    },
    onError: (e) => toast.error(errorMessage(e, "Could not delete job")),
  });

  // AI calls run strictly one at a time (one in-flight model request per user).
  const analyze = useMutation({
    mutationFn: async (tasks: Task[]) => {
      for (const t of tasks) {
        setQueue((q) => q.map((x) => (x.id === t.item.id ? { ...x, status: "analyzing" } : x)));
        try {
          const c = await t.run();
          setQueue((q) => q.map((x) => (x.id === t.item.id ? { ...x, status: "done", label: c.name, detail: `${c.score}% · ${c.recommendation}` } : x)));
          qc.invalidateQueries({ queryKey: ["candidates", id] });
        } catch (e) {
          setQueue((q) => q.map((x) => (x.id === t.item.id ? { ...x, status: "error", detail: errorMessage(e, "Failed") } : x)));
        }
      }
    },
    onMutate: () => setBusy(true),
    onSettled: () => {
      setBusy(false);
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Screening complete");
    },
  });

  const enqueue = (tasks: Task[]) => {
    if (busy) {
      toast.info("Please wait for the current batch to finish");
      return;
    }
    setQueue(tasks.map((t) => t.item));
    analyze.mutate(tasks);
  };

  const onFiles = (files: File[]) =>
    enqueue(
      files.map((f) => ({
        item: { id: crypto.randomUUID(), label: f.name, status: "pending" },
        run: () => {
          const fd = new FormData();
          fd.append("file", f);
          return apiUpload<Candidate>(`/jobs/${id}/candidates/upload`, fd);
        },
      })),
    );

  const onText = (name: string, text: string) =>
    enqueue([
      {
        item: { id: crypto.randomUUID(), label: name || "Pasted resume", status: "pending" },
        run: () => apiPost<Candidate>(`/jobs/${id}/candidates/text`, { name: name || null, text } satisfies CandidateText),
      },
    ]);

  return (
    <AppShell>
      <Link to="/dashboard" data-testid="back-to-jobs-link" className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors duration-200 hover:text-white">
        <ArrowLeft className="size-4" /> All jobs
      </Link>

      <section className="mt-4 rounded-2xl border border-[#23283B] bg-[#111420] p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">Job</p>
            <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white" data-testid="job-title">
              {job?.title ?? (jobQ.isError ? "Job unavailable" : "Loading…")}
            </h1>
          </div>
          <Dialog>
            <DialogTrigger render={<Button variant="ghost" size="sm" className="gap-1.5 self-start text-rose-400 hover:bg-rose-500/10 hover:text-rose-300" data-testid="delete-job-button" />}>
              <Trash2 className="size-4" /> Delete job
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete this job?</DialogTitle>
                <DialogDescription>This removes the job and all {candidates.length} screened candidates. This can't be undone.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" data-testid="delete-job-cancel-button" />}>Cancel</DialogClose>
                <Button variant="destructive" data-testid="delete-job-confirm-button" disabled={delJob.isPending} onClick={() => delJob.mutate()}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        {job && (
          <div className="mt-4">
            <p
              className="whitespace-pre-line text-sm leading-relaxed text-slate-400 max-h-48 min-h-24 overflow-y-auto p-3 rounded-md bg-[#0D1019] border border-[#23283B]"
              data-testid="job-description"
            >
              {job.description}
            </p>
          </div>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <ResumeUploadZone queue={queue} busy={busy} onFiles={onFiles} onText={onText} />
          </div>
        </div>
        <div className="lg:col-span-8">
          <CandidateLeaderboard
            jobTitle={job?.title ?? "job"}
            candidates={candidates}
            loading={candQ.isLoading}
            onOpen={(c) => setOpenId(c.id)}
          />
        </div>
      </div>

      <CandidateDetailDrawer candidate={open} onClose={() => setOpenId(null)} />
    </AppShell>
  );
}
