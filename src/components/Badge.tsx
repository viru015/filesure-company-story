import React from 'react';

interface BadgeProps {
  tone?: 'neutral' | 'green' | 'amber' | 'red' | 'navy';
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'bg-[#F0EEE8] text-[#454D5A] border-[#DCD8CE]',
  green: 'bg-[#E4F2EB] text-[#165B40] border-[#BFE0CE]',
  amber: 'bg-[#FDF1DF] text-[#8A4F08] border-[#F2D19E]',
  red: 'bg-[#FCEAEA] text-[#9B2323] border-[#F1C4C4]',
  navy: 'bg-[#E6ECF4] text-[#0F1E33] border-[#C6D3E3]',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
