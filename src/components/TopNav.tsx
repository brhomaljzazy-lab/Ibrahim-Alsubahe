import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#case-study', label: 'Akira Report' },
  { href: '#demo', label: 'Workbench' },
  { href: '#entities', label: 'Entity Types' },
  { href: '#limitations', label: 'Limitations' },
];

export function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0C]/95 backdrop-blur-md border-b border-[#24242A]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B66] rounded"
        >
          ThreatTag
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-xs sm:text-sm font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white hover:underline underline-offset-4 decoration-[#D99B66] transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B66] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#demo"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#17171B] hover:bg-[#222228] border border-[#D99B66]/60 rounded-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B66]"
          >
            Open Workbench
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm border border-[#24242A] bg-[#121215] text-zinc-200 hover:bg-[#1A1A20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D99B66]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#24242A] bg-[#121215] px-4 py-4 space-y-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-[#1A1A20] hover:text-white rounded-sm"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <a
              href="#demo"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#17171B] border border-[#D99B66]/60 rounded-sm"
            >
              Open Workbench
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
