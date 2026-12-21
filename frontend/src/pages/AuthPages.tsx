import { SignIn, SignUp } from "@clerk/react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Logo from "@/components/layout/Logo";

function AuthLayout({ children, title, points }: { children: React.ReactNode; title: string; points: string[] }) {
  return (
    <div className="relative grid min-h-screen bg-[#090A0F] lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 p-12 lg:flex">
        <div className="pointer-events-none absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />
        <Link to="/" data-testid="auth-logo-link">
          <Logo />
        </Link>
        <div className="relative">
          <h2 className="max-w-md font-heading text-4xl font-bold leading-tight tracking-tight text-white">{title}</h2>
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-slate-300">
                <CheckCircle2 className="size-5 text-emerald-400" /> {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative font-mono text-xs uppercase tracking-[0.2em] text-slate-500">ResumeMatch · AI screening</p>
      </aside>
      <main className="relative flex flex-col items-center justify-center gap-8 px-4 py-12">
        <Link to="/" className="lg:hidden" data-testid="auth-logo-link-mobile">
          <Logo />
        </Link>
        {children}
      </main>
    </div>
  );
}

export function SignInPage() {
  return (
    <AuthLayout
      title="Welcome back. Your ranked shortlists are waiting."
      points={["Match % for every resume", "Matched vs. missing skills", "Export rankings to CSV"]}
    >
      <div data-testid="clerk-sign-in">
        <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
      </div>
    </AuthLayout>
  );
}

export function SignUpPage() {
  return (
    <AuthLayout
      title="Screen a stack of resumes in minutes, not days."
      points={["Unlimited jobs & candidates", "PDF, DOCX or pasted text", "Private to your account"]}
    >
      <div data-testid="clerk-sign-up">
        <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
      </div>
    </AuthLayout>
  );
}
