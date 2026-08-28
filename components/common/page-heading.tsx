import type { ReactNode } from "react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end lg:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#ff8bce]">{eyebrow}</p>}
        <h1 className="text-balance text-2xl font-extrabold tracking-[-0.035em] text-[#f2ede3] sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#aaa3c3]">{description}</p>}
      </div>
      {action && <div className="flex min-w-0 flex-wrap gap-2 sm:shrink-0 sm:justify-end">{action}</div>}
    </div>
  );
}
