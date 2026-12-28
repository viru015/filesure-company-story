import React from 'react';

export type BadgeTone = 'neutral' | 'green' | 'amber' | 'red' | 'indigo' | 'charcoal' | 'navy';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F3F4F6] text-[#364153] border-[#E5E7EB]',
  green: 'bg-[#ECFDF5] text-[#007956] border-[#A7F3D0]',
  amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  red: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  indigo: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]',
  charcoal: 'bg-[#0D0D0E] text-white border-[#0D0D0E]',
  navy: 'bg-[#F3F4F6] text-[#0D0D0E] border-[#E5E7EB]',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-[2px] text-[11px] font-medium whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
