import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiPost, errorMessage } from "@/lib/api";
import type { Job, JobCreate } from "@/lib/types";

export default function CreateJobDialog({ triggerLabel = "New job", testId = "create-job-button" }: { triggerLabel?: string; testId?: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const qc = useQueryClient();
  const navigate = useNavigate();

  const create = useMutation({
    mutationFn: (body: JobCreate) => apiPost<Job>("/jobs", body),
    onSuccess: (job) => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      toast.success("Job created — now add resumes");
      setOpen(false);
      setTitle("");
      setDescription("");
      navigate(`/jobs/${job.id}`);
    },
    onError: (e) => toast.error(errorMessage(e, "Could not create job")),
  });

  const valid = title.trim().length > 0 && description.trim().length >= 20;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button data-testid={testId} className="gap-2 shadow-[0_0_30px_-10px_rgba(16,185,129,0.7)] transition-transform duration-200 hover:-translate-y-0.5" />
        }
      >
        <Plus className="size-4" /> {triggerLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Create a job</DialogTitle>
          <DialogDescription>Every resume you add will be scored against this description.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) create.mutate({ title, description });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="job-title">Job title</Label>
            <Input
              id="job-title"
              data-testid="job-title-input"
              placeholder="e.g. Senior Backend Engineer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-desc">Job description</Label>
            <Textarea
              id="job-desc"
              data-testid="job-description-input"
              placeholder="Paste the full job description: responsibilities, required skills, experience, nice-to-haves…"
              className="h-48 font-mono text-xs leading-relaxed resize-none overflow-y-auto"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">{description.trim().length} characters · minimum 20</p>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!valid || create.isPending} data-testid="job-create-submit-button" className="gap-2">
              {create.isPending && <Loader2 className="size-4 animate-spin" />} Create job
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
