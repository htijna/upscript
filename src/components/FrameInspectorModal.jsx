import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Send,
  GraduationCap,
  Linkedin,
  Instagram,
  Github,
  RotateCcw,
} from 'lucide-react';
import {
  SITE_CONFIG,
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  VALUE_PILLARS,
  CONTACT_SUBJECTS,
} from '../data/siteData';

export default function FrameInspectorModal({
  frame,
  contactSubject = 'Web Design & Development',
  onClose,
  onOpenContactWithSubject,
  onJumpToRoom,
  onSignalPulse,
}) {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: contactSubject,
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);

  const [internForm, setInternForm] = useState({
    name: '',
    email: '',
    college: '',
    track: 'Web Development',
    portfolio: '',
  });
  const [internSent, setInternSent] = useState(false);

  useEffect(() => {
    setContactForm((prev) => ({ ...prev, subject: contactSubject }));
    setContactSent(false);
    setInternSent(false);
  }, [frame, contactSubject]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!frame) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [frame, onClose]);

  if (!frame) return null;

  const isContact = frame.kind === 'contact';
  const isIntern = frame.kind === 'internships';
  const isService = frame.kind === 'service';
  const isPortfolio = frame.kind === 'portfolio';
  const isAbout = frame.kind === 'about';
  const isHero = frame.kind === 'hero' || frame.kind === 'console';
  const isFooterInfo = frame.kind === 'footer';

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSent(true);
    onSignalPulse?.();
  };

  const handleInternSubmit = (e) => {
    e.preventDefault();
    setInternSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-h-[84dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-3xl border border-[#E32E2C]/20 bg-white/97 p-5 pb-7 shadow-[0_28px_80px_-20px_rgba(20,17,18,0.45)] backdrop-blur-xl sm:rounded-3xl sm:p-7"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile bottom-sheet handle bar */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden"
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#57534E] active:scale-95 hover:text-[#141112]"
          aria-label="Close inspector and return to corridor"
        >
          <X className="h-4 w-4" />
        </button>

        {/* ===== HERO / WELCOME FRAME ===== */}
        {isHero && (
          <div>
            <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
              {frame.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#141112]">
              Engineering Digital{' '}
              <span className="text-brand-gradient">Solutions</span> &amp; Future Tech
              Talent.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
              From custom web development and network architecture to cybersecurity
              testing and hands-on online internships—UpScripts helps businesses scale
              securely and students grow faster.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToRoom?.('services');
                }}
                className="btn-3d-brand inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white sm:text-sm"
              >
                Walk to Services Studio
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenContactWithSubject?.('Internship Application', 'internships')
                }
                className="btn-3d-white inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-[#A61F1F] sm:text-sm"
              >
                <GraduationCap className="h-4 w-4 text-[#F96525]" />
                Apply for Internship
              </button>
            </div>
          </div>
        )}

        {/* ===== SERVICE FRAME ===== */}
        {isService && frame.payload && (
          <div>
            <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
              {frame.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#141112]">
              {frame.payload.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
              {frame.payload.description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {frame.highlights?.map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-[#E32E2C]/15 bg-[#FFF7F5] px-3 py-1 text-xs font-semibold text-[#A61F1F]"
                >
                  {h}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-5">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-[#57534E] hover:text-[#141112]"
              >
                ← Back to 3D Studio
              </button>
              <button
                type="button"
                onClick={() => onOpenContactWithSubject?.(frame.payload.title, 'contact')}
                className="btn-3d-brand inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white sm:text-sm"
              >
                Request This Service
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===== PORTFOLIO CASE STUDY FRAME ===== */}
        {isPortfolio && frame.payload && (
          <div>
            <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
              {frame.payload.category} • {frame.payload.client}
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#141112]">
              {frame.payload.title}
            </h2>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {frame.payload.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-3 text-center"
                >
                  <p className="font-display text-base font-extrabold text-brand-gradient sm:text-lg">
                    {m.value}
                  </p>
                  <p className="text-[10px] font-semibold text-[#57534E]">{m.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#44403C]">
              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#141112]">
                  Challenge
                </h4>
                <p className="mt-1">{frame.payload.challenge}</p>
              </div>
              <div>
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#141112]">
                  UpScripts Solution
                </h4>
                <p className="mt-1">{frame.payload.solution}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {frame.payload.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-black/[0.07] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#57534E]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-5">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-[#57534E] hover:text-[#141112]"
              >
                ← Back to Gallery Hall
              </button>
              <button
                type="button"
                onClick={() => {
                  const map = {
                    'Web Apps': 'Web Design & Development',
                    Cybersecurity: 'Cybersecurity Testing',
                    Networking: 'Network Design & Troubleshooting',
                    Automation: 'Digital Transformation',
                  };
                  onOpenContactWithSubject?.(
                    map[frame.payload.category] || 'General Inquiry',
                    'contact'
                  );
                }}
                className="btn-3d-brand inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white"
              >
                Build Something Similar
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===== INTERNSHIPS APPLICATION FRAME ===== */}
        {isIntern && (
          <div>
            {internSent ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-[#141112]">
                  Application Received!
                </h3>
                <p className="mt-2 text-sm text-[#44403C]">
                  Thanks, <span className="font-bold text-[#141112]">{internForm.name}</span>!
                  Your application for{' '}
                  <span className="font-bold text-[#C52323]">{internForm.track}</span> is
                  logged. We&apos;ll email {internForm.email} within 48 hours.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-3d-brand mt-5 rounded-full px-6 py-2.5 text-xs font-bold text-white"
                >
                  Return to 3D Office
                </button>
              </div>
            ) : (
              <>
                <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
                  3-Month Online Program • {SITE_CONFIG.batchDates}
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#141112]">
                  Apply for Student Internship
                </h2>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {INTERNSHIP_STEPS.map((s) => (
                    <div
                      key={s.step}
                      className="rounded-xl border border-black/[0.06] bg-[#FAFAFA] p-2.5"
                    >
                      <p className="font-mono text-[10px] font-bold text-[#E32E2C]">
                        STEP {s.step}
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-[#141112]">
                        {s.title}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleInternSubmit} className="mt-4 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={internForm.name}
                      onChange={(e) =>
                        setInternForm({ ...internForm, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={internForm.email}
                      onChange={(e) =>
                        setInternForm({ ...internForm, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="College / Semester *"
                      value={internForm.college}
                      onChange={(e) =>
                        setInternForm({ ...internForm, college: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    />
                    <select
                      value={internForm.track}
                      onChange={(e) =>
                        setInternForm({ ...internForm, track: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    >
                      {INTERNSHIP_TRACKS.map((t) => (
                        <option key={t.title} value={t.title}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="url"
                    placeholder="GitHub / Portfolio URL (Optional)"
                    value={internForm.portfolio}
                    onChange={(e) =>
                      setInternForm({ ...internForm, portfolio: e.target.value })
                    }
                    className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-3d-brand flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                  >
                    Submit Internship Application
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* ===== ABOUT & 3 PILLARS FRAME ===== */}
        {isAbout && (
          <div>
            <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
              Executive Boardroom • Thrissur, Kerala
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#141112]">
              About &amp; Why <span className="text-brand-gradient">UpScripts</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#44403C]">
              UpScripts is an IT services and student internship startup headquartered in
              Thrissur, Kerala—delivering dependable software, hardened infrastructure,
              and project-based mentorship.
            </p>
            <div className="mt-4 space-y-2.5">
              {VALUE_PILLARS.map((p, idx) => (
                <div
                  key={p.title}
                  className="rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#141112]">
                      0{idx + 1}. {p.title}
                    </h4>
                    <span className="font-mono text-[10px] font-bold text-[#C52323]">
                      {p.metric}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E]">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== CONTACT & INTERACTIVE INQUIRY FORM FRAME ===== */}
        {isContact && (
          <div>
            {contactSent ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-[#141112]">
                  Message Sent!
                </h3>
                <p className="mt-2 text-sm text-[#44403C]">
                  Thank you, <span className="font-bold text-[#141112]">{contactForm.name}</span>.
                  Your inquiry regarding{' '}
                  <span className="font-bold text-[#C52323]">{contactForm.subject}</span>{' '}
                  has been received—we&apos;ll reply to {contactForm.email}.
                </p>
                <div className="mt-5 flex justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setContactSent(false);
                      setContactForm({
                        name: '',
                        email: '',
                        subject: CONTACT_SUBJECTS[0],
                        message: '',
                      });
                    }}
                    className="btn-3d-white inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#A61F1F]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Send Another
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-3d-brand rounded-full px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Back to Lounge
                  </button>
                </div>
              </div>
            ) : (
              <>
                <span className="inline-block rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
                  Client Consultation Lounge • Thrissur, Kerala
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#141112]">
                  Get in Touch with <span className="text-brand-gradient">UpScripts</span>
                </h2>

                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3 py-2 text-xs">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E32E2C]" />
                    <span className="truncate font-semibold text-[#141112]">
                      {SITE_CONFIG.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3 py-2 text-xs">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#E32E2C]" />
                    <span className="truncate font-mono font-semibold text-[#141112]">
                      {SITE_CONFIG.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-3 py-2 text-xs">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#E32E2C]" />
                    <span className="truncate font-mono font-semibold text-[#141112]">
                      {SITE_CONFIG.phone}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleContactSubmit} className="mt-4 space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Your Name *"
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                    />
                  </div>

                  <select
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, subject: e.target.value })
                    }
                    className="w-full rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                  >
                    {CONTACT_SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>

                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us about your project, timeline, or internship inquiry... *"
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, message: e.target.value })
                    }
                    className="w-full resize-none rounded-xl border border-black/[0.1] bg-[#FAFAFA] px-3.5 py-2.5 text-base text-[#141112] outline-none focus:border-[#E32E2C] focus:bg-white sm:text-sm"
                  />

                  <button
                    type="submit"
                    className="btn-3d-brand flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
                  >
                    Send Message
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* ===== COMPANY INFO / FOOTER DIRECTORY ===== */}
        {isFooterInfo && (
          <div className="text-center">
            <img
              src="/logo.png"
              alt="UpScripts"
              className="mx-auto h-10 w-auto object-contain"
            />
            <h2 className="mt-3 font-display text-xl font-extrabold text-[#141112]">
              Up<span className="text-brand-gradient">Scripts</span>
            </h2>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-[#57534E]">
              <MapPin className="h-3.5 w-3.5 text-[#E32E2C]" />
              {SITE_CONFIG.locationFull}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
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
                  className="btn-3d-white flex h-10 w-10 items-center justify-center rounded-xl text-[#57534E] hover:text-[#C52323]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <p className="mt-5 border-t border-black/[0.06] pt-4 text-xs text-[#57534E]">
              © 2026 UpScripts. All rights reserved.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
