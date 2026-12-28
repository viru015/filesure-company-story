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
    const onScroll = () => setScrolled(window.scrollY > 12);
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
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[var(--fs-border)] bg-[#FAF9F6]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-[var(--fs-bg)]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Original FileSure geometric brand mark */}
        <a
          href="#overview"
          className="group flex items-center gap-2.5 text-[var(--fs-ink)]"
          onClick={() => setMobileOpen(false)}
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--fs-ink)] text-white transition-transform duration-200 group-hover:scale-[1.03]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="2" y="2" width="12" height="2.4" rx="1" fill="currentColor" />
              <rect x="2" y="6.8" width="8.5" height="2.4" rx="1" fill="currentColor" />
              <rect x="2" y="11.6" width="5" height="2.4" rx="1" fill="#34D399" />
            </svg>
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-[-0.02em]">FileSure</span>
            <span className="hidden text-[12px] font-normal text-[var(--fs-ink-muted)] sm:inline">
              Intelligence
            </span>
          </span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary sections" className="hidden items-center gap-5 lg:flex lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-1 text-[13px] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'font-medium text-[var(--fs-ink)]'
                    : 'font-normal text-[var(--fs-ink-muted)] hover:text-[var(--fs-ink)]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 -bottom-[2px] left-0 h-[1.5px] bg-[var(--fs-accent)] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Right slot: disclosure & mobile toggle */}
        <div className="flex items-center gap-3">
          {isFictional && (
            <span className="hidden items-center gap-1.5 rounded-[4px] border border-[var(--fs-warning-border)] bg-[var(--fs-warning-soft)] px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-[var(--fs-warning)] sm:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--fs-warning)]"
                aria-hidden="true"
              />
              Fictional Dataset
            </span>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--fs-border)] bg-white text-[var(--fs-ink)] transition-colors hover:border-[var(--fs-border-strong)] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Elegant mobile dropdown menu */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[var(--fs-border)] bg-white px-5 py-4 shadow-[var(--fs-shadow-md)] lg:hidden"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-[6px] px-3 py-2.5 text-[14px] transition-colors ${
                      isActive
                        ? 'bg-[var(--fs-bg-subtle)] font-medium text-[var(--fs-ink)]'
                        : 'text-[var(--fs-ink-secondary)] hover:bg-[var(--fs-bg)] hover:text-[var(--fs-ink)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--fs-accent)]"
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
                className="flex items-center justify-between rounded-[6px] px-3 py-2.5 text-[14px] text-[var(--fs-ink-secondary)] hover:bg-[var(--fs-bg)] hover:text-[var(--fs-ink)]"
              >
                Methodology
              </a>
            </li>
          </ul>
          {isFictional && (
            <div className="mt-3 border-t border-[var(--fs-border-subtle)] pt-3">
              <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--fs-warning-border)] bg-[var(--fs-warning-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--fs-warning)]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[var(--fs-warning)]"
                  aria-hidden="true"
                />
                Fictional Dataset · Illustrative Only
              </span>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
