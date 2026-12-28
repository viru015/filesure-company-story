import React from 'react';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  accent?: 'default' | 'teal' | 'danger' | 'indigo';
  rightSlot?: React.ReactNode;
}

const EYEBROW_COLOR: Record<NonNullable<SectionHeadingProps['accent']>, string> = {
  default: 'text-[#6B7280]',
  teal: 'text-[#007956]',
  danger: 'text-[#B91C1C]',
  indigo: 'text-[#4F39F6]',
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
          className={`text-[12px] font-medium tracking-[0.1em] uppercase ${EYEBROW_COLOR[accent]}`}
        >
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-2 font-serif text-[36px] leading-[1.06] font-light tracking-[-0.02em] text-[#0D0D0E] sm:text-[44px]"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[15.5px] leading-[1.6] font-light text-[#4A5565]">
            {description}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
