import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { scoreColor } from "@/lib/types";

interface Props {
  score: number;
  size?: number;
  stroke?: number;
  testId?: string;
  labelClassName?: string;
}

// Radial gauge with an animated count-up of the match percentage.
export default function ScoreRing({ score, size = 56, stroke = 5, testId, labelClassName = "text-sm" }: Props) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? score : 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);

  useEffect(() => {
    if (reduce) {
      setShown(score);
      return;
    }
    const controls = animate(0, score, { duration: 1.1, ease: "easeOut", onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [score, reduce]);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} data-testid={testId}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#23283B" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - score / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 6px ${color}55)` }}
        />
      </svg>
      <span
        className={`absolute inset-0 grid place-items-center font-mono font-bold tracking-tighter text-white ${labelClassName}`}
      >
        {shown}%
      </span>
    </div>
  );
}
