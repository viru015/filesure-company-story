import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  isFictional: boolean;
}

const NAV_ITEMS = [
  { id: 'overview', href: '#overview', label: 'Company Story' },
  { id: 'financials', href: '#financials', label: 'Financials' },
  { id: 'story', href: '#story', label: 'Timeline' },
  { id: 'data-quality', href: '#data-quality', label: 'Data Quality' },
  { id: 'filings', href: '#filings', label: 'Filings' },
];

export function Header({ isFictional }: HeaderProps) {
  const [activeId, setActiveId] = useState<string>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* 36px cool sky-blue -> lavender announcement bar */}
      {isFictional && (
        <div className="seq-announcement flex h-9 items-center justify-center border-b border-black/[0.04] px-4 text-center text-[12px] text-[#1F2937]">
          <span className="truncate">
            <span className="font-medium">Fictional Dataset:</span>{' '}
            Every company detail and figure is illustrative.{' '}
            <a
              href="#data-quality"
              className="underline decoration-[#4F39F6]/40 underline-offset-2 transition-colors hover:text-[#0D0D0E]"
            >
              Inspect 3 unresolved flags
            </a>
          </span>
        </div>
      )}

      {/* 66px translucent blurred navbar */}
      <div
        className={`backdrop-blur-[10px] backdrop-saturate-[1.2] transition-all duration-200 ${
          scrolled
            ? 'border-b border-black/[0.08] bg-gradient-to-b from-white to-white/85'
            : 'border-b border-transparent bg-white/80'
        }`}
      >
        <div className="mx-auto flex h-[66px] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
          {/* Left: FileSure geometric cluster mark */}
          <a
            href="#overview"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 text-[#0D0D0E]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="8" cy="8" r="3" stroke="#0D0D0E" strokeWidth="1.6" />
              <circle cx="16" cy="8" r="3" stroke="#0D0D0E" strokeWidth="1.6" />
              <circle cx="8" cy="16" r="3" stroke="#0D0D0E" strokeWidth="1.6" />
              <circle cx="16" cy="16" r="3" fill="#4F39F6" />
            </svg>
            <span className="text-[16px] font-semibold tracking-[-0.025em] whitespace-nowrap">
              FileSure
            </span>
          </a>

          {/* Center: 5 clean flat text links */}
          <nav
            aria-label="Primary sections"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`text-[14px] whitespace-nowrap transition-colors ${
                    isActive
                      ? 'font-medium text-[#0D0D0E]'
                      : 'font-normal text-[#4A5565] hover:text-[#0D0D0E]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: quiet link + black rounded-[16px] primary button */}
          <div className="flex items-center gap-3">
            <a
              href="#methodology"
              className="hidden text-[14px] font-normal whitespace-nowrap text-[#4A5565] transition-colors hover:text-[#0D0D0E] lg:inline-block"
            >
              Methodology
            </a>
            <a
              href="#filings"
              className="seq-btn-primary hidden h-[36px] px-4 text-[13px] whitespace-nowrap lg:inline-flex"
            >
              Explore filings
            </a>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-[#0D0D0E] transition-colors hover:bg-[#F9FAFB] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-b border-[#E5E7EB] bg-white px-5 py-4 shadow-[0_12px_32px_rgba(0,0,0,0.08)] lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-[10px] px-3 py-2.5 text-[14px] transition-colors ${
                      isActive
                        ? 'bg-[#F3F4F6] font-medium text-[#0D0D0E]'
                        : 'text-[#4A5565] hover:bg-[#F9FAFB] hover:text-[#0D0D0E]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#4F39F6]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                </li>
              );
            })}
            <li>
              <a
                href="#methodology"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-[10px] px-3 py-2.5 text-[14px] text-[#4A5565] hover:bg-[#F9FAFB] hover:text-[#0D0D0E]"
              >
                Methodology
              </a>
            </li>
          </ul>
          <div className="mt-3 border-t border-[#F3F4F6] pt-3">
            <a
              href="#filings"
              onClick={() => setMobileOpen(false)}
              className="seq-btn-primary h-10 w-full"
            >
              Explore filings
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
