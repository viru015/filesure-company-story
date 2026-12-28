import React from 'react';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  accent?: 'default' | 'teal' | 'danger';
  rightSlot?: React.ReactNode;
}

const EYEBROW_COLOR: Record<NonNullable<SectionHeadingProps['accent']>, string> = {
  default: 'text-[var(--fs-ink-muted)]',
  teal: 'text-[var(--fs-accent)]',
  danger: 'text-[var(--fs-danger)]',
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  accent = 'default',
  rightSlot,
}: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <p
          className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${EYEBROW_COLOR[accent]}`}
        >
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-2 font-serif text-[34px] leading-[1.08] font-normal tracking-[-0.015em] text-[var(--fs-ink)] sm:text-[42px]"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[15px] leading-[1.62] text-[var(--fs-ink-secondary)]">
            {description}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
