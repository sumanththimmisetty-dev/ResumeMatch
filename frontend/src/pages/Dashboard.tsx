import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { motion } from "motion/react";
import { ArrowUpRight, Briefcase, Gauge, Star, Users } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import CreateJobDialog from "@/components/jobs/CreateJobDialog";
import { apiGet } from "@/lib/api";
import type { JobSummary, Stats } from "@/lib/types";
import { scoreColor } from "@/lib/types";

function StatCard({ label, value, Icon, testId, accent }: { label: string; value: string; Icon: typeof Users; testId: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-[#23283B] bg-[#111420] p-5 transition-colors duration-300 hover:border-emerald-500/30">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">{label}</p>
        <Icon className={`size-4 ${accent ? "text-emerald-400" : "text-slate-500"}`} />
      </div>
      <p className="mt-3 font-mono text-3xl font-bold tracking-tighter text-white" data-testid={testId}>
        {value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const jobsQ = useQuery({ queryKey: ["jobs"], queryFn: () => apiGet<JobSummary[]>("/jobs") });
  const statsQ = useQuery({ queryKey: ["stats"], queryFn: () => apiGet<Stats>("/stats") });
  const stats = statsQ.isError ? undefined : statsQ.data;
  const jobs = jobsQ.isError ? [] : (jobsQ.data ?? []);

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="col-span-full rounded-2xl border border-[#23283B] bg-[#111420] p-6 md:col-span-7 md:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">Command center</p>
          <h1 className="mt-3 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl" data-testid="dashboard-greeting">
            {user?.firstName ? `Hi ${user.firstName}, who are we hiring?` : "Who are we hiring today?"}
          </h1>
          <p className="mt-3 max-w-lg text-slate-400">
            Create a job, drop in resumes, and let AI rank every candidate by how well they fit.
          </p>
          <div className="mt-6">
            <CreateJobDialog triggerLabel="Create a job" testId="hero-create-job-button" />
          </div>
        </section>
        <div className="col-span-full grid grid-cols-2 gap-4 md:col-span-5">
          <StatCard label="Jobs" value={String(stats?.jobs ?? "—")} Icon={Briefcase} testId="stat-jobs" />
          <StatCard label="Resumes" value={String(stats?.candidates ?? "—")} Icon={Users} testId="stat-candidates" />
          <StatCard label="Shortlisted" value={String(stats?.shortlisted ?? "—")} Icon={Star} testId="stat-shortlisted" accent />
          <StatCard label="Avg match" value={stats?.avg_score != null ? `${stats.avg_score}%` : "—"} Icon={Gauge} testId="stat-avg-score" />
        </div>
      </div>

      <div className="mt-12 flex items-end justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-white">Your jobs</h2>
          <p className="mt-1 text-sm text-slate-400">Open a job to upload resumes and see the ranked leaderboard.</p>
        </div>
        <CreateJobDialog />
      </div>

      <div className="mt-6" data-testid="jobs-list">
        {jobsQ.isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl border border-[#23283B] bg-[#111420]" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#23283B] bg-[#111420]/60 p-12 text-center" data-testid="jobs-empty-state">
            <Briefcase className="mx-auto size-10 text-slate-600" />
            <p className="mt-4 font-heading text-lg font-semibold text-white">No jobs yet</p>
            <p className="mt-1 text-sm text-slate-400">
              {jobsQ.isError ? "Couldn't load your jobs right now." : "Create your first job to start screening resumes."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((j, i) => (
              <motion.div key={j.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link
                  to={`/jobs/${j.id}`}
                  data-testid={`job-card-${j.id}`}
                  className="group flex h-full flex-col rounded-2xl border border-[#23283B] bg-[#111420] p-6 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_20px_50px_-20px_rgba(16,185,129,0.35)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-heading text-lg font-semibold leading-snug text-white">{j.title}</h3>
                    <ArrowUpRight className="size-5 shrink-0 text-slate-500 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">{j.description}</p>
                  <div className="mt-auto flex items-center gap-5 pt-6 font-mono text-xs text-slate-400">
                    <span>
                      <span className="text-base font-bold text-white">{j.candidate_count}</span> resumes
                    </span>
                    <span>
                      <span className="text-base font-bold text-emerald-400">{j.shortlisted}</span> shortlisted
                    </span>
                    {j.top_score != null && (
                      <span className="ml-auto rounded-full bg-white/5 px-2 py-1">
                        top <span style={{ color: scoreColor(j.top_score) }} className="font-bold">{j.top_score}%</span>
                      </span>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
