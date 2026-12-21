import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, ClipboardPaste, FileText, Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface QueueItem {
  id: string;
  label: string;
  status: "pending" | "analyzing" | "done" | "error";
  detail?: string;
}

interface Props {
  queue: QueueItem[];
  busy: boolean;
  onFiles: (files: File[]) => void;
  onText: (name: string, text: string) => void;
}

const ACCEPT = ".pdf,.docx,.txt";

export default function ResumeUploadZone({ queue, busy, onFiles, onText }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");

  const pick = (list: FileList | null) => {
    if (!list) return;
    const files = Array.from(list).filter((f) => /\.(pdf|docx|txt)$/i.test(f.name));
    if (files.length) onFiles(files);
  };

  return (
    <div className="rounded-2xl border border-[#23283B] bg-[#111420] p-5">
      <div
        role="button"
        tabIndex={0}
        data-testid="resume-dropzone"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files);
        }}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-6 py-10 text-center transition-[border-color,background-color] duration-300",
          drag ? "border-emerald-400 bg-emerald-500/10" : "border-[#2E3550] bg-[#0D1019] hover:border-emerald-500/50 hover:bg-emerald-500/5",
        )}
      >
        {busy && <div className="pointer-events-none absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-transparent via-emerald-400/15 to-transparent" />}
        <span className="grid size-12 place-items-center rounded-xl bg-emerald-500/10 ring-1 ring-emerald-400/30 transition-transform duration-300 group-hover:-translate-y-1">
          <UploadCloud className="size-6 text-emerald-400" />
        </span>
        <p className="mt-4 font-heading font-semibold text-white">Drop resumes here or click to browse</p>
        <p className="mt-1 text-xs text-slate-400">PDF, DOCX or TXT · multiple files · max 10 MB each</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          multiple
          hidden
          data-testid="resume-file-input"
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      <Button
        variant="outline"
        className="mt-3 w-full gap-2"
        data-testid="paste-resume-button"
        onClick={() => setPasteOpen(true)}
      >
        <ClipboardPaste className="size-4" /> Paste resume text
      </Button>

      <AnimatePresence initial={false}>
        {queue.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1"
            data-testid="analysis-queue"
          >
            {queue.map((q) => (
              <motion.li
                layout
                key={q.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "flex items-center gap-3 rounded-lg border px-3 py-2 text-sm",
                  q.status === "analyzing" && "animate-pulse border-emerald-500/40 bg-emerald-500/10 ring-1 ring-emerald-500/50",
                  q.status === "pending" && "border-[#23283B] bg-[#0D1019]",
                  q.status === "done" && "border-[#23283B] bg-[#0D1019]",
                  q.status === "error" && "border-rose-500/40 bg-rose-500/10",
                )}
                data-testid={`queue-item-${q.status}`}
              >
                {q.status === "analyzing" && <Loader2 className="size-4 shrink-0 animate-spin text-emerald-400" />}
                {q.status === "pending" && <FileText className="size-4 shrink-0 text-slate-500" />}
                {q.status === "done" && <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />}
                {q.status === "error" && <AlertCircle className="size-4 shrink-0 text-rose-400" />}
                <span className="min-w-0 flex-1 truncate text-slate-200">{q.label}</span>
                <span className="shrink-0 truncate font-mono text-[11px] text-slate-400" title={q.detail}>
                  {q.status === "analyzing" ? "AI scoring…" : q.status === "pending" ? "queued" : q.detail}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <Dialog open={pasteOpen} onOpenChange={setPasteOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Paste a resume</DialogTitle>
            <DialogDescription>Paste the plain text of one resume. The AI will extract the name if you leave it blank.</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim().length < 50) return;
              onText(name.trim(), text.trim());
              setName("");
              setText("");
              setPasteOpen(false);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="paste-name">Candidate name (optional)</Label>
              <Input id="paste-name" data-testid="paste-name-input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="paste-text">Resume text</Label>
              <Textarea
                id="paste-text"
                data-testid="paste-text-input"
                className="min-h-64 font-mono text-xs"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste the resume content here…"
              />
              <p className="text-xs text-muted-foreground">{text.trim().length} characters · minimum 50</p>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={text.trim().length < 50} data-testid="paste-submit-button">
                Analyze resume
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
