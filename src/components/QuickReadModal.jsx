import React, { useEffect } from 'react';
import {
  X,
  ArrowUpRight,
  MapPin,
  Mail,
  Phone,
  GraduationCap,
  CheckCircle2,
  Linkedin,
  Instagram,
  Github,
} from 'lucide-react';
import {
  SITE_CONFIG,
  SERVICES,
  PORTFOLIO_PROJECTS,
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  VALUE_PILLARS,
} from '../data/siteData';

/**
 * Accessible, fast scrollable 2D "Quick Read" overlay displaying all UpScripts
 * services, portfolio case studies, internships, about pillars, and contact info
 * for visitors on slow connections, assistive readers, or quick skimming.
 */
export default function QuickReadModal({
  isOpen,
  onClose,
  onOpenContactWithSubject,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="UpScripts Quick Read Overview"
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-t-3xl border border-[#E32E2C]/20 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-8"
        style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom, 0px))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden"
        />

        <div className="sticky top-0 z-10 -mx-2 mb-5 flex items-center justify-between rounded-2xl bg-white/95 px-2 py-2 backdrop-blur-md border-b border-black/[0.06]">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="UpScripts" className="h-6 w-auto" />
            <span className="font-display text-base font-extrabold text-[#141112]">
              Up<span className="text-brand-gradient">Scripts</span> — Quick Read
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 text-xs font-bold text-[#141112] hover:border-[#E32E2C]/40 hover:text-[#C52323]"
            aria-label="Return to 3D Office"
          >
            <span>Back to 3D</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Hero Summary */}
        <section className="rounded-3xl border border-black/[0.07] bg-[#FAF8F7] p-5 sm:p-7">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#C52323]">
            <MapPin className="h-3.5 w-3.5" />
            {SITE_CONFIG.locationFull}
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#141112] sm:text-3xl">
            Engineering Digital{' '}
            <span className="text-brand-gradient">Solutions</span> &amp; Future Tech
            Talent.
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#44403C]">
            From custom web development and network architecture to cybersecurity testing
            and hands-on online internships—UpScripts helps businesses scale securely and
            students grow faster.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContactWithSubject?.('General Inquiry', 'contact');
              }}
              className="btn-3d-brand inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white"
            >
              Get in Touch
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContactWithSubject?.('Internship Application', 'internships');
              }}
              className="btn-3d-white inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#A61F1F]"
            >
              <GraduationCap className="h-3.5 w-3.5 text-[#F96525]" />
              Apply for Internship
            </button>
          </div>
        </section>

        {/* Services */}
        <section className="mt-8">
          <h3 className="font-display text-lg font-extrabold text-[#141112]">
            Services (6 Core Capabilities)
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((srv, idx) => (
              <div
                key={srv.id}
                className="flex flex-col rounded-2xl border border-black/[0.08] bg-white p-4"
              >
                <span className="font-mono text-[10px] font-bold uppercase text-[#C52323]">
                  0{idx + 1} • {srv.tag}
                </span>
                <h4 className="mt-1 font-display text-sm font-bold text-[#141112]">
                  {srv.title}
                </h4>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#57534E]">
                  {srv.description}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenContactWithSubject?.(srv.title, 'contact');
                  }}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#C52323] hover:text-[#F96525]"
                >
                  Request Service
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Portfolio */}
        <section className="mt-8">
          <h3 className="font-display text-lg font-extrabold text-[#141112]">
            Portfolio &amp; Case Studies
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {PORTFOLIO_PROJECTS.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase text-[#C52323]">
                    {p.category}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#141112]">
                    {p.impact}
                  </span>
                </div>
                <h4 className="mt-1 font-display text-sm font-bold text-[#141112]">
                  {p.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{p.summary}</p>
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {p.stack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-black/[0.06] bg-white px-2 py-0.5 font-mono text-[10px] text-[#57534E]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Internships */}
        <section className="mt-8 rounded-3xl bg-brand-gradient p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/85">
                3-Month Online Program • {SITE_CONFIG.batchDates}
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold">
                Online Student Internships
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContactWithSubject?.('Internship Application', 'internships');
              }}
              className="btn-3d-white rounded-full px-5 py-2 text-xs font-bold text-[#A61F1F]"
            >
              Apply Now
            </button>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {INTERNSHIP_TRACKS.map((t) => (
              <div
                key={t.title}
                className="rounded-xl border border-white/25 bg-white/12 p-3"
              >
                <p className="font-display text-sm font-bold">{t.title}</p>
                <p className="mt-0.5 text-xs text-white/90">{t.skills}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-white/95">
            {INTERNSHIP_STEPS.map((s) => (
              <span key={s.step} className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {s.step}. {s.title}
              </span>
            ))}
          </div>
        </section>

        {/* About & Value Pillars */}
        <section className="mt-8">
          <h3 className="font-display text-lg font-extrabold text-[#141112]">
            About &amp; Why UpScripts
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {VALUE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-black/[0.08] bg-white p-4"
              >
                <p className="font-mono text-[10px] font-bold uppercase text-[#C52323]">
                  {pillar.metric}
                </p>
                <h4 className="mt-1 font-display text-sm font-bold text-[#141112]">
                  {pillar.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact & Footer */}
        <footer className="mt-8 flex flex-col justify-between gap-4 border-t border-black/[0.08] pt-5 text-xs text-[#57534E] sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 font-semibold text-[#141112]">
              <Mail className="h-3.5 w-3.5 text-[#E32E2C]" />
              {SITE_CONFIG.email}
            </p>
            <p className="flex items-center gap-1.5 font-semibold text-[#141112]">
              <Phone className="h-3.5 w-3.5 text-[#E32E2C]" />
              {SITE_CONFIG.phone}
            </p>
            <p className="pt-1">© 2026 UpScripts. All rights reserved.</p>
            <nav aria-label="Dedicated pages" className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] font-semibold text-[#C52323]">
              <a href="/services" className="hover:underline">Services</a>
              <a href="/portfolio" className="hover:underline">Portfolio</a>
              <a href="/internships" className="hover:underline">Internships</a>
              <a href="/about" className="hover:underline">About</a>
              <a href="/contact" className="hover:underline">Contact</a>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {[
              { name: 'LinkedIn', href: SITE_CONFIG.socials.linkedin, Icon: Linkedin },
              { name: 'Instagram', href: SITE_CONFIG.socials.instagram, Icon: Instagram },
              { name: 'GitHub', href: SITE_CONFIG.socials.github, Icon: Github },
            ].map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={name}
                className="btn-3d-white flex h-9 w-9 items-center justify-center rounded-xl text-[#57534E] hover:text-[#C52323]"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}
