import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Send,
  Linkedin,
  Instagram,
  Github,
  RotateCcw,
  MessageCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  SITE_CONFIG,
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  CONTACT_SUBJECTS,
} from '../data/siteData';

/**
 * Helper to submit form data via Web3Forms or Formspree if configured in SITE_CONFIG.
 * Falls back cleanly to local confirmation + pre-filled WhatsApp / mailto options when unset.
 */
async function submitLeadPayload(payload, formName) {
  const web3Key = (SITE_CONFIG.web3formsAccessKey || '').trim();
  const formspreeUrl = (SITE_CONFIG.formspreeEndpoint || '').trim();

  if (web3Key) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3Key,
        subject: `[UpScripts] ${formName}: ${payload.subject || payload.track || 'New Lead'}`,
        from_name: payload.name,
        ...payload,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Submission failed. Please try WhatsApp or email.');
    }
    return { delivered: true, provider: 'email' };
  }

  if (formspreeUrl) {
    const res = await fetch(formspreeUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ form: formName, ...payload }),
    });
    if (!res.ok) {
      throw new Error('Submission failed. Please try WhatsApp or email.');
    }
    return { delivered: true, provider: 'email' };
  }

  // No remote endpoint configured yet — return local preview confirmation
  return { delivered: false, provider: 'local' };
}

function buildWhatsAppUrl(text) {
  const digits = (SITE_CONFIG.whatsappNumber || SITE_CONFIG.phone || '').replace(/\D/g, '');
  const encoded = encodeURIComponent(text);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export default function FrameInspectorModal({
  frame,
  contactSubject = 'Web Design & Development',
  onClose,
  onSignalPulse,
  onSubmitSuccess,
}) {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: contactSubject,
    message: '',
  });
  const [contactStatus, setContactStatus] = useState({
    sending: false,
    sent: false,
    deliveredRemotely: false,
    error: '',
  });

  const [internForm, setInternForm] = useState({
    name: '',
    email: '',
    college: '',
    track: 'Web Development',
    portfolio: '',
  });
  const [internStatus, setInternStatus] = useState({
    sending: false,
    sent: false,
    deliveredRemotely: false,
    error: '',
  });

  useEffect(() => {
    setContactForm((prev) => ({ ...prev, subject: contactSubject }));
    setContactStatus({ sending: false, sent: false, deliveredRemotely: false, error: '' });
    setInternStatus({ sending: false, sent: false, deliveredRemotely: false, error: '' });
  }, [frame, contactSubject]);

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
  const isFooterInfo = frame.kind === 'footer';

  const hasValidEmail =
    SITE_CONFIG.email && !SITE_CONFIG.email.includes('[YOUR_EMAIL]');

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ sending: true, sent: false, deliveredRemotely: false, error: '' });
    try {
      const result = await submitLeadPayload(contactForm, 'Website Inquiry');
      setContactStatus({
        sending: false,
        sent: true,
        deliveredRemotely: result.delivered,
        error: '',
      });
      onSignalPulse?.();
      onSubmitSuccess?.();
    } catch (err) {
      setContactStatus({
        sending: false,
        sent: false,
        deliveredRemotely: false,
        error: err.message || 'Could not send right now.',
      });
    }
  };

  const handleInternSubmit = async (e) => {
    e.preventDefault();
    setInternStatus({ sending: true, sent: false, deliveredRemotely: false, error: '' });
    try {
      const result = await submitLeadPayload(internForm, 'Internship Application');
      setInternStatus({
        sending: false,
        sent: true,
        deliveredRemotely: result.delivered,
        error: '',
      });
      onSubmitSuccess?.();
    } catch (err) {
      setInternStatus({
        sending: false,
        sent: false,
        deliveredRemotely: false,
        error: err.message || 'Could not submit right now.',
      });
    }
  };

  const contactSummaryText = `Hi UpScripts! My name is ${contactForm.name || '[Name]'} (${
    contactForm.email || '[Email]'
  }). Subject: ${contactForm.subject}. Message: ${contactForm.message}`;

  const internSummaryText = `Hi UpScripts! I'd like to apply for the ${
    internForm.track
  } internship. Name: ${internForm.name}, Email: ${internForm.email}, College: ${
    internForm.college
  }${internForm.portfolio ? `, Portfolio: ${internForm.portfolio}` : ''}.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/38 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        isIntern
          ? 'Apply for UpScripts Student Internship'
          : isContact
          ? 'Contact UpScripts'
          : isFooterInfo
          ? 'About UpScripts'
          : 'UpScripts Information'
      }
    >
      <div
        className="relative max-h-[86dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-3xl border border-[#E32E2C]/20 bg-white/98 p-5 pb-7 shadow-[0_28px_80px_-20px_rgba(20,17,18,0.45)] backdrop-blur-xl sm:rounded-3xl sm:p-7"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden"
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#57534E] active:scale-95 hover:text-[#141112]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* ===== INTERNSHIPS APPLICATION FORM ===== */}
        {isIntern && (
          <div>
            {internStatus.sent ? (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-[#141112]">
                  Application Ready!
                </h3>
                <p className="mt-2 text-sm text-[#44403C]">
                  Thanks, <span className="font-bold text-[#141112]">{internForm.name}</span>!{' '}
                  {internStatus.deliveredRemotely
                    ? `Your ${internForm.track} application was emailed to UpScripts. We'll respond to ${internForm.email} within 48 hours.`
                    : `Your ${internForm.track} application is recorded. You can also send it directly via WhatsApp below for instant follow-up.`}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <a
                    href={buildWhatsAppUrl(internSummaryText)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-3d-brand inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-3d-white rounded-full px-5 py-2.5 text-xs font-bold text-[#141112]"
                  >
                    Back to 3D Office
                  </button>
                </div>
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

                {internStatus.error && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{internStatus.error}</span>
                  </div>
                )}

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
                    disabled={internStatus.sending}
                    className="btn-3d-brand flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white disabled:opacity-70"
                  >
                    {internStatus.sending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Internship Application
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* ===== CONTACT & INTERACTIVE INQUIRY FORM ===== */}
        {isContact && (
          <div>
            {contactStatus.sent ? (
              <div className="py-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-[#141112]">
                  {contactStatus.deliveredRemotely ? 'Message Sent!' : 'Inquiry Saved!'}
                </h3>
                <p className="mt-2 text-sm text-[#44403C]">
                  Thank you,{' '}
                  <span className="font-bold text-[#141112]">{contactForm.name}</span>.{' '}
                  {contactStatus.deliveredRemotely
                    ? `Your inquiry about ${contactForm.subject} was delivered to UpScripts. We'll reply to ${contactForm.email}.`
                    : `Your inquiry about ${contactForm.subject} is prepared. Tap WhatsApp below to send it directly to our team right away.`}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <a
                    href={buildWhatsAppUrl(contactSummaryText)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-3d-brand inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send via WhatsApp
                  </a>
                  {hasValidEmail && (
                    <a
                      href={`mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
                        `[UpScripts] ${contactForm.subject}`
                      )}&body=${encodeURIComponent(contactSummaryText)}`}
                      className="btn-3d-white inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-[#A61F1F]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Open Email App
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setContactStatus({
                        sending: false,
                        sent: false,
                        deliveredRemotely: false,
                        error: '',
                      });
                      setContactForm({
                        name: '',
                        email: '',
                        subject: CONTACT_SUBJECTS[0],
                        message: '',
                      });
                    }}
                    className="btn-3d-white inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-[#57534E]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    New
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

                {contactStatus.error && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{contactStatus.error}</span>
                  </div>
                )}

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

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                      type="submit"
                      disabled={contactStatus.sending}
                      className="btn-3d-brand flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white disabled:opacity-70"
                    >
                      {contactStatus.sending ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        `Hi UpScripts! I'd like to discuss: ${contactForm.subject}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-3d-white inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-bold text-[#A61F1F] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E32E2C]" />
                      WhatsApp
                    </a>
                  </div>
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
