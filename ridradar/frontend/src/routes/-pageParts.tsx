import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  description,
  rightSlot,
}: {
  eyebrow: string;
  title: string;
  description: string;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="animate-enter mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="m-0 mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal-600">
          {eyebrow}
        </p>
        <h1 className="m-0 mb-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="m-0 max-w-2xl text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
