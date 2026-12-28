import React from 'react';

export type BadgeTone = 'neutral' | 'green' | 'amber' | 'red' | 'charcoal' | 'navy';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F3F2ED] text-[#4A4D49] border-[#E0DDD4]',
  green: 'bg-[#EBF5F2] text-[#0D6E59] border-[#BFE0D7]',
  amber: 'bg-[#FDF5E8] text-[#9A5B13] border-[#EED2A4]',
  red: 'bg-[#FCF0F0] text-[#A32626] border-[#EFC4C4]',
  charcoal: 'bg-[#181918] text-white border-[#181918]',
  navy: 'bg-[#F0F1EE] text-[#181918] border-[#D7D8D3]',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border px-2 py-[2px] text-[11px] font-medium tracking-[0.01em] whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
