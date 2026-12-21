import { Link, Navigate } from "react-router-dom";
import { Show } from "@clerk/react";
import { motion } from "motion/react";
import { ArrowUpRight, BrainCircuit, FileText, ListOrdered, Sparkles, UploadCloud } from "lucide-react";
import Logo from "@/components/layout/Logo";
import ScoreRing from "@/components/candidates/ScoreRing";
import RecBadge from "@/components/candidates/RecBadge";
import { buttonVariants } from "@/components/ui/button";
import type { Recommendation } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMO: { name: string; role: string; score: number; rec: Recommendation }[] = [
  { name: "Priya Raman", role: "Sr. Backend Engineer · 7 yrs", score: 92, rec: "Shortlist" },
  { name: "Marcus Delgado", role: "Platform Engineer · 5 yrs", score: 81, rec: "Shortlist" },
  { name: "Aiko Tanaka", role: "Full-stack Dev · 3 yrs", score: 64, rec: "Maybe" },
  { name: "Liam O'Connor", role: "QA Analyst · 4 yrs", score: 38, rec: "Reject" },
];

const STEPS = [
  { Icon: FileText, title: "Describe the role", body: "Paste your job description once. It becomes the yardstick for every candidate." },
  { Icon: UploadCloud, title: "Drop in resumes", body: "Upload a stack of PDF or DOCX files, or paste raw text. We parse each one." },
  { Icon: BrainCircuit, title: "AI scores the fit", body: "Each resume gets a match %, matched & missing skills and a clear verdict." },
  { Icon: ListOrdered, title: "Act on the ranking", body: "A live leaderboard ranks everyone. Override verdicts and export to CSV." },
];

function SignedOutLanding() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090A0F] text-white">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-emerald-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-[420px] w-[420px] rounded-full bg-indigo-500/15 blur-[140px]" />

      <header className="relative z-10 mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/sign-in" data-testid="landing-signin-link" className={cn(buttonVariants({ variant: "ghost" }), "text-slate-300 hover:text-white")}>
            Sign in
          </Link>
          <Link to="/sign-up" data-testid="landing-signup-link" className={buttonVariants({ variant: "default" })}>
            Get started
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
            <Sparkles className="size-3.5" /> AI resume screening
          </p>
          <h1 className="font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Rank every resume by how well it <span className="text-emerald-400">actually fits</span> the job.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            ResumeMatch reads each resume against your job description, scores the match from 0–100%, and hands you a ranked
            shortlist — with the evidence behind every verdict.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/sign-up"
              data-testid="hero-get-started-button"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-base shadow-[0_0_40px_-8px_rgba(16,185,129,0.6)] transition-transform duration-200 hover:-translate-y-0.5")}
            >
              Start screening free <ArrowUpRight className="size-4" />
            </Link>
            <Link
              to="/sign-in"
              data-testid="hero-signin-button"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-6 text-base")}
            >
              I have an account
            </Link>
          </div>
          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[
              ["~20s", "per resume"],
              ["0–100%", "match score"],
              ["CSV", "one-click export"],
            ].map(([k, v]) => (
              <div key={v}>
                <dt className="font-mono text-xl font-bold text-white">{k}</dt>
                <dd className="mt-1 text-xs text-slate-400">{v}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="relative lg:col-span-6"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#23283B] bg-[#111420]/90 p-5 shadow-2xl backdrop-blur" data-testid="landing-demo-leaderboard">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-emerald-400/10 to-transparent" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">Live ranking</p>
                <p className="font-heading text-lg font-semibold">Senior Backend Engineer</p>
              </div>
              <span className="rounded-full bg-white/5 px-2.5 py-1 font-mono text-xs text-slate-400">4 candidates</span>
            </div>
            <ul className="space-y-2.5">
              {DEMO.map((d, i) => (
                <motion.li
                  key={d.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.12, type: "spring", stiffness: 260, damping: 26 }}
                  className="flex items-center gap-4 rounded-xl border border-white/5 bg-[#181D2E] p-3"
                >
                  <span className="w-5 font-mono text-sm text-slate-500">#{i + 1}</span>
                  <ScoreRing score={d.score} size={46} stroke={4} labelClassName="text-[11px]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{d.name}</p>
                    <p className="truncate text-xs text-slate-400">{d.role}</p>
                  </div>
                  <RecBadge value={d.rec} className="hidden sm:inline-flex" />
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="absolute -left-6 -top-6 hidden animate-float rounded-xl border border-emerald-400/30 bg-[#0d1f1a]/90 px-4 py-3 shadow-xl backdrop-blur md:block">
            <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">Matched</p>
            <p className="text-sm font-semibold text-white">Python · Kubernetes · AWS</p>
          </div>
          <div className="absolute -bottom-6 -right-4 hidden animate-float-slow rounded-xl border border-rose-400/30 bg-[#24121a]/90 px-4 py-3 shadow-xl backdrop-blur md:block">
            <p className="font-mono text-[10px] uppercase tracking-widest text-rose-300">Missing</p>
            <p className="text-sm font-semibold text-white">Kafka · Terraform</p>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">How it works</p>
        <h2 className="mt-3 max-w-2xl font-heading text-3xl font-bold tracking-tight sm:text-4xl">From a pile of PDFs to a ranked shortlist.</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, title, body }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className={cn(
                "group rounded-2xl border border-[#23283B] bg-[#111420] p-6 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-emerald-500/40",
                i % 2 === 1 && "lg:translate-y-6 lg:hover:translate-y-5",
              )}
            >
              <span className="grid size-10 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-400/30 transition-colors duration-300 group-hover:bg-emerald-500/20">
                <Icon className="size-5" />
              </span>
              <p className="mt-5 font-mono text-xs text-slate-500">0{i + 1}</p>
              <h3 className="mt-1 font-heading text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>
      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ResumeMatch · AI-assisted screening. Always apply human judgement.
      </footer>
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <Show when="signed-in">
        <Navigate to="/dashboard" replace />
      </Show>
      <Show when="signed-out">
        <SignedOutLanding />
      </Show>
    </>
  );
}
