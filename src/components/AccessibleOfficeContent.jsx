import React from 'react';
import {
  SITE_CONFIG,
  SERVICES,
  PORTFOLIO_PROJECTS,
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  VALUE_PILLARS,
} from '../data/siteData';

const isConfigured = (val) => Boolean(val && !String(val).includes('[YOUR_'));

/**
 * Semantic, screen-reader-accessible text mirror of the content painted onto the
 * 18 WebGL 3D wall frames. Ensures WCAG accessibility and allows search engines
 * executing JavaScript to index the exact copy displayed inside the 3D office.
 */
const AccessibleOfficeContent = React.memo(function AccessibleOfficeContent({
  onOpenContactWithSubject,
  onOpenQuickRead,
}) {
  return (
    <main className="sr-only" aria-label="UpScripts 3D Office Content">
      <nav aria-label="Standalone Pages">
        <a href="/services">IT Services</a>
        <a href="/portfolio">Portfolio &amp; Case Studies</a>
        <a href="/internships">3-Month Online Internships</a>
        <a href="/about">About UpScripts</a>
        <a href="/contact">Contact UpScripts</a>
      </nav>
      <section aria-labelledby="sr-hero-heading">
        <p>UpScripts — {SITE_CONFIG.locationFull}</p>
        <h1 id="sr-hero-heading">Engineering Digital Solutions &amp; Future Tech Talent.</h1>
        <p>
          From custom web development and network architecture to cybersecurity testing and
          hands-on online internships—UpScripts helps businesses scale securely and students
          grow faster.
        </p>
        <button type="button" onClick={onOpenQuickRead}>
          Open 2D Quick Read View
        </button>
      </section>

      <section aria-labelledby="sr-services-heading">
        <h2 id="sr-services-heading">IT Services</h2>
        {SERVICES.map((srv) => (
          <article key={srv.id}>
            <h3>{srv.title}</h3>
            <p>{srv.description}</p>
            <button
              type="button"
              onClick={() => onOpenContactWithSubject?.(srv.title, 'contact')}
            >
              Request {srv.title}
            </button>
          </article>
        ))}
      </section>

      <section aria-labelledby="sr-portfolio-heading">
        <h2 id="sr-portfolio-heading">Portfolio &amp; Case Studies</h2>
        {PORTFOLIO_PROJECTS.map((proj) => (
          <article key={proj.id}>
            <h3>
              {proj.title} — {proj.category}
            </h3>
            <p>{proj.summary}</p>
            <p>
              Challenge: {proj.challenge} Solution: {proj.solution}
            </p>
            <p>
              Client: {proj.client}. Result: {proj.impact}. Stack: {proj.stack.join(', ')}.
            </p>
          </article>
        ))}
      </section>

      <section aria-labelledby="sr-internships-heading">
        <h2 id="sr-internships-heading">3-Month Online Student Internships</h2>
        <p>Current cohort: {SITE_CONFIG.batchDates}. 100% online, project-based program.</p>
        {INTERNSHIP_TRACKS.map((track) => (
          <article key={track.title}>
            <h3>{track.title}</h3>
            <p>
              {track.skills} ({track.duration})
            </p>
          </article>
        ))}
        <ol>
          {INTERNSHIP_STEPS.map((s) => (
            <li key={s.step}>
              {s.title}: {s.description}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => onOpenContactWithSubject?.('Internship Application', 'internships')}
        >
          Apply for Internship
        </button>
      </section>

      <section aria-labelledby="sr-about-heading">
        <h2 id="sr-about-heading">About UpScripts</h2>
        <p>
          UpScripts is an IT services and student internship startup headquartered in{' '}
          {SITE_CONFIG.locationFull}. We partner with growing businesses to engineer modern web
          products, resilient networks, and secure workflows while mentoring future engineers.
        </p>
        <ul>
          {VALUE_PILLARS.map((pillar) => (
            <li key={pillar.title}>
              {pillar.title}: {pillar.description}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sr-contact-heading">
        <h2 id="sr-contact-heading">Contact UpScripts</h2>
        <p>Location: {SITE_CONFIG.locationFull}</p>
        {isConfigured(SITE_CONFIG.email) && <p>Email: {SITE_CONFIG.email}</p>}
        {isConfigured(SITE_CONFIG.phone) && <p>Phone / WhatsApp: {SITE_CONFIG.phone}</p>}
        <button
          type="button"
          onClick={() => onOpenContactWithSubject?.('General Inquiry', 'contact')}
        >
          Open Inquiry Form
        </button>
        <footer>
          <p>&copy; 2026 UpScripts. All rights reserved. {SITE_CONFIG.locationFull}.</p>
        </footer>
      </section>
    </main>
  );
});

export default AccessibleOfficeContent;
