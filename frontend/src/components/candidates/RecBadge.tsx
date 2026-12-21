import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import type { Recommendation } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<Recommendation, { cls: string; Icon: typeof CheckCircle2 }> = {
  Shortlist: { cls: "bg-[#064E3B] text-[#34D399] ring-emerald-400/30", Icon: CheckCircle2 },
  Maybe: { cls: "bg-[#78350F] text-[#FBBF24] ring-amber-400/30", Icon: CircleHelp },
  Reject: { cls: "bg-[#7F1D1D] text-[#F87171] ring-rose-400/30", Icon: XCircle },
};

export default function RecBadge({ value, testId, className }: { value: Recommendation; testId?: string; className?: string }) {
  const { cls, Icon } = STYLES[value];
  return (
    <span
      data-testid={testId}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        cls,
        className,
      )}
    >
      <Icon className="size-3.5" />
      {value}
    </span>
  );
}
