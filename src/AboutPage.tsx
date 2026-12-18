import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Menu, MoveUpRight, X } from 'lucide-react';
import { LanguageSwitch, useLanguage, type Language } from './i18n';
import { translations } from './translations';
import WhatsAppButton from './WhatsAppButton';

type AboutCopy = (typeof translations)[Language]['about'];
const BASE_URL = import.meta.env.BASE_URL;

export default function AboutPage() {
  const { language } = useLanguage();
  const copy: AboutCopy = translations[language].about;
  const english = language === 'en';
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.title = english ? 'About SunRace — Move with Confidence' : 'Tentang SunRace — Move with Confidence';
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      english
        ? 'Learn about SunRace’s history, experience in electric mobility, and transportation philosophy.'
        : 'Kenali perjalanan SunRace, pengalaman dalam mobilitas listrik, dan filosofi solusi transportasi.',
    );
  }, [english]);

  return (
    <div className="site-shell" id="top">
      <div className="announcement-bar">
        <span>{copy.announcement}</span>
        <div className="announcement-actions">
          <a href="./#beranda">{copy.backHome} <ArrowUpRight size={13} /></a>
          <LanguageSwitch />
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner container">
          <a className="brand" href="./#beranda" aria-label={`SunRace ${copy.navigation[0]}`}>
            <img src={`${BASE_URL}Logo.png`} alt="" className="brand-logo" />
          </a>
          <nav className={`main-nav ${mobileOpen ? 'nav-open' : ''}`} aria-label={copy.navigationLabel}>
            {['./#beranda', './#produk', './#tentang', './#dealer', './#dukungan'].map((href, index) => (
              <a key={href} href={href} onClick={() => setMobileOpen(false)}>{copy.navigation[index]}</a>
            ))}
            <a className="mobile-nav-cta" href="./#dealer" onClick={() => setMobileOpen(false)}>
              {copy.dealerCta} <ArrowUpRight size={16} />
            </a>
          </nav>
          <div className="header-actions">
            <a className="header-cta" href="./#dealer">{copy.dealerCta} <ArrowUpRight size={16} /></a>
            <button
              className="menu-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? copy.menuClose : copy.menuOpen}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main className="about-page">
        <section className="about-page-hero section-pad">
          <div className="container">
            <span className="eyebrow"><i /> {copy.eyebrow}</span>
            <h1>{copy.heroTitle}<br /><em>{copy.heroAccent}</em></h1>
            <p>{copy.heroDescription}</p>
          </div>
        </section>

        <div className="about-photo-space about-photo-wide" role="img" aria-label={copy.photoWho} />

        <section className="about-detail-section">
          <div className="container about-detail-grid">
            <div className="about-detail-index">{copy.whoEyebrow}</div>
            <div className="about-detail-copy">
              <h2>{copy.whoTitle}</h2>
              {copy.whoParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </section>

        <section className="about-detail-section about-detail-tinted">
          <div className="container about-story-grid">
            <div className="about-detail-copy">
              <span className="eyebrow"><i /> {copy.storyEyebrow}</span>
              <h2>{copy.storyTitle}</h2>
              {copy.storyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="about-photo-space about-photo-story" role="img" aria-label={copy.photoStory} />
          </div>
        </section>

        <section className="about-detail-section about-philosophy">
          <div className="container about-philosophy-grid">
            <div>
              <span className="eyebrow eyebrow-light"><i /> {copy.philosophyEyebrow}</span>
              <h2>{copy.philosophyTitle}<br /><em>{copy.philosophyAccent}</em></h2>
            </div>
            <div className="about-philosophy-copy">
              {copy.philosophyParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </section>

        <div className="about-photo-space about-photo-wide" role="img" aria-label={copy.photoPhilosophy} />
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand-block">
            <a className="brand" href="./#beranda" aria-label={`SunRace ${copy.navigation[0]}`}>
              <img src={`${BASE_URL}Logo.png`} alt="" className="brand-logo" />
            </a>
            <p>{copy.footerDescription}</p>
          </div>
          <div className="footer-links">
            <strong>{copy.footerExplore}</strong>
            <a href="./#produk">{copy.footerProducts}</a>
            <a href="./#tentang">{copy.footerAbout}</a>
            <a href="./#dealer">{copy.footerDealers}</a>
            <a href="./#dukungan">{copy.footerSupport}</a>
          </div>
          <div className="footer-links">
            <strong>{copy.footerDiscover}</strong>
            <a href="./#kontak">{copy.footerContact}</a>
            <a href="https://www.sunrace.id/" target="_blank" rel="noreferrer">
              {copy.currentWebsite} <MoveUpRight size={13} />
            </a>
          </div>
          <div className="footer-newsletter">
            <strong>{copy.brandTagline}</strong>
            <p>{copy.footerNewsletter}</p>
            <a className="footer-follow" href="./#produk">{copy.footerFollow} <ArrowRight size={16} /></a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>{copy.copyright.replace('{year}', String(new Date().getFullYear()))}</span>
          <a href="#top">{copy.backToTop}</a>
        </div>
      </footer>
      <WhatsAppButton label={copy.whatsappLabel} />
    </div>
  );
}
