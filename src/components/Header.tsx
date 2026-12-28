import { ShieldCheck } from 'lucide-react';

interface HeaderProps {
  isFictional: boolean;
}

const NAV_ITEMS = [
  { href: '#overview', label: 'Overview' },
  { href: '#financials', label: 'Financials' },
  { href: '#story', label: 'Story' },
  { href: '#data-quality', label: 'Data Quality' },
  { href: '#filings', label: 'Filings' },
  { href: '#methodology', label: 'Methodology' },
];

export function Header({ isFictional }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E0D8] bg-[#F7F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#overview"
          className="flex items-center gap-2.5 text-[#0F1E33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#165B40]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-sm bg-[#0F1E33] text-white">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-bold tracking-tight">FileSure</span>
            <span className="hidden text-xs font-medium text-[#5A6577] sm:inline">
              Company Story
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-5 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-[#475365] transition-colors hover:text-[#0F1E33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#165B40]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isFictional && (
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#E6D2AE] bg-[#FDF6EA] px-2.5 py-1 text-[11px] font-medium text-[#824B0A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B76E14]" aria-hidden="true" />
              Fictional Dataset
            </span>
          )}
        </div>
      </div>

      {/* Compact mobile jump strip */}
      <nav
        aria-label="Mobile section navigation"
        className="flex items-center gap-4 overflow-x-auto border-t border-[#EAE7E0] px-4 py-2 text-xs font-medium text-[#475365] md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="whitespace-nowrap hover:text-[#0F1E33]"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
