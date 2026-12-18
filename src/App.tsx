import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  ChevronDown,
  ChevronLeft,
  CircleHelp,
  Compass,
  Factory,
  Headphones,
  Leaf,
  MapPin,
  Menu,
  MoveUpRight,
  PackageCheck,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { products, type Product, type ProductCategory } from './data';
import { LanguageSwitch, useLanguage, type Language } from './i18n';
import { translations } from './translations';
import WhatsAppButton from './WhatsAppButton';

type HomeCopy = (typeof translations)[Language]['home'];

function BrandMark({ label }: { label: string }) {
  return (
    <a className="brand" href="#beranda" aria-label={label}>
      <img
        className="brand-logo"
        src={`${import.meta.env.BASE_URL}Logo.png`}
        alt="SunRace"
      />
    </a>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-heading ${light ? 'section-heading-light' : ''}`}>
      <span className="eyebrow"><i />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function ProductCard({
  product,
  onOpen,
  english,
  copy,
}: {
  product: Product;
  onOpen: (product: Product) => void;
  english: boolean;
  copy: HomeCopy;
}) {
  const category = english ? product.categoryEn : product.category;
  const eyebrow = english ? product.eyebrowEn : product.eyebrow;
  const imageAlt = english ? product.imageAltEn : product.imageAlt;
  const description = english ? product.descriptionEn : product.description;

  return (
    <article className="product-card">
      <button className="product-image" onClick={() => onOpen(product)} aria-label={copy.viewProduct.replace('{name}', product.name)}>
        <span className="product-category">{eyebrow}</span>
        <img src={product.image} alt={imageAlt} loading="lazy" />
        <span className="product-image-arrow"><ArrowUpRight size={19} /></span>
      </button>
      <div className="product-card-body">
        <div>
          <span className="product-type">{category}</span>
          <h3>{product.name}</h3>
          <p>{description}</p>
        </div>
        <button className="text-link" onClick={() => onOpen(product)}>
          {copy.productDetails} <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}

function ProductModal({
  product,
  onClose,
  english,
  copy,
}: {
  product: Product;
  onClose: () => void;
  english: boolean;
  copy: HomeCopy;
}) {
  const category = english ? product.categoryEn : product.category;
  const imageAlt = english ? product.imageAltEn : product.imageAlt;
  const description = english ? product.descriptionEn : product.description;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" onClick={onClose} aria-label={copy.modalClose}><X size={20} /></button>
        <div className="modal-image"><img src={product.image} alt={imageAlt} /></div>
        <div className="modal-copy">
          <span className="eyebrow"><i />{category}</span>
          <h2 id="modal-title">SunRace {product.name}</h2>
          <p>{description}</p>
          <div className="modal-note"><Sparkles size={17} /> {copy.productInfoNote}</div>
          <a className="button button-primary" href="#kontak" onClick={onClose}>{copy.askAboutProduct} <ArrowRight size={17} /></a>
        </div>
      </section>
    </div>
  );
}

function VideoModal({ onClose, copy }: { onClose: () => void; copy: HomeCopy }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="video-modal" role="dialog" aria-modal="true" aria-label={copy.youtubePlayerTitle}>
        <button className="modal-close" onClick={onClose} aria-label={copy.videoModalClose}><X size={20} /></button>
        <div className="video-modal-frame">
          <iframe
            src="https://www.youtube.com/embed/0vJO2ewMlsU?autoplay=1&mute=1&playsinline=1&rel=0"
            title={copy.youtubePlayerTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            loading="eager"
            allowFullScreen
          />
        </div>
      </section>
    </div>
  );
}

const BASE_URL = import.meta.env.BASE_URL;

const heroProducts = [
  {
    image: `${BASE_URL}Diva.png`,
    name: "SunRace Diva",
  },
  {
    image: `${BASE_URL}Atlass.png`,
    name: "SunRace Atlas",
  },
];

function HeroProductSlider() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroProducts.length);
    }, 6000);

    return () => window.clearInterval(interval);
  }, []);

  const product = heroProducts[activeIndex];

  return (
    <div className="hero-product-slider">
      <img
        key={product.image}
        src={product.image}
        alt={product.name}
        className="hero-product-image"
      />
    </div>
  );
}

export default function App() {
  const { language } = useLanguage();
  const copy = translations[language].home;
  const english = language === 'en';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [category, setCategory] = useState<ProductCategory>('Semua');
  const [search, setSearch] = useState('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [dealerArea, setDealerArea] = useState('');
  const [message, setMessage] = useState('');
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  useEffect(() => {
    document.title = english ? 'SunRace — Move with Confidence' : 'SunRace — Bergerak dengan Percaya Diri';
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      english
        ? 'Discover SunRace electric mobility for everyday journeys, families, and businesses.'
        : 'Temukan mobilitas listrik SunRace untuk perjalanan harian, keluarga, dan kebutuhan usaha.',
    );
  }, [english]);

  useEffect(() => {
    setMessage('');
  }, [language]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Semua' || product.category === category;
    const filterLabel = product.category === 'Sepeda listrik' ? copy.filters[1] : copy.filters[2];
    const matchesSearch = `${product.name} ${product.category} ${product.categoryEn} ${filterLabel} ${product.description} ${product.descriptionEn}`.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }), [category, copy.filters, search]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProduct(null);
        setVideoOpen(false);
        setMobileOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 920) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = activeProduct || videoOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeProduct, videoOpen]);

  const handleDealerSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const area = dealerArea.trim();
    if (!area) {
      setMessage(copy.dealerEmpty);
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Dealer SunRace ${area}`)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setMessage(copy.dealerOpened.replace('{area}', area));
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="site-shell">
      <div className="announcement-bar">
        <span><Zap size={14} /> {copy.announcement}</span>
        <div className="announcement-actions">
          <a href="#produk">{copy.announcementLink} <ArrowUpRight size={13} /></a>
          <LanguageSwitch />
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner container">
          <BrandMark label={`SunRace ${copy.navigation[0]}`} />
          <nav className={`main-nav ${mobileOpen ? 'nav-open' : ''}`} aria-label={copy.navigationLabel}>
            {['#beranda', '#produk', '#tentang', '#dealer', '#dukungan'].map((href, index) => (
              <a key={href} href={href} onClick={closeMobile}>{copy.navigation[index]}</a>
            ))}
            <a className="mobile-nav-cta" href="#dealer" onClick={closeMobile}>{copy.dealerCta} <ArrowUpRight size={16} /></a>
          </nav>
          <div className="header-actions">
            <a className="header-cta" href="#dealer">{copy.dealerCta} <ArrowUpRight size={16} /></a>
            <button className="menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? copy.menuClose : copy.menuOpen} aria-expanded={mobileOpen}>
              {mobileOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="beranda">
          <div className="hero-texture" />
          <div className="hero-content container">
            <div className="hero-copy">
              <span className="hero-kicker"><span className="kicker-line" /> {copy.heroKicker}</span>
              <h1>{copy.heroTitle}<br /><em>{copy.heroTitleAccent}</em></h1>
              <p>{copy.heroDescription}</p>
              <div className="hero-buttons">
                <a className="button button-light" href="#produk">{copy.exploreProducts} <ArrowUpRight size={17} /></a>
                <button className="hero-text-link" type="button" onClick={() => setVideoOpen(true)}><span className="play-icon"><Play size={13} fill="currentColor" /></span> {copy.getToKnowSunRace}</button>
              </div>
              <div className="hero-footnote"><span className="hero-footnote-dot" /> {copy.heroFootnote}</div>
            </div>
            <div className="hero-visual">
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
              <div className="hero-image-glow" />
              <div className="hero-product-tag"><span>01 / {copy.collectionTag}</span><strong>Move with confidence.</strong></div>
              <HeroProductSlider />
              <div className="hero-side-note">{copy.heroSideNote}</div>
              <div className="hero-scroll"><span /> {copy.heroScroll}</div>
            </div>
          </div>
          <div className="hero-bottom-line" />
        </section>

        <section className="trust-strip" aria-label={copy.trustLabel}>
          <div className="container trust-grid">
            <div className="trust-intro">{copy.trustIntro}</div>
            <div className="trust-item"><ShieldCheck /><span><strong>{copy.trustItems[0][0]}</strong><small>{copy.trustItems[0][1]}</small></span></div>
            <div className="trust-item"><Leaf /><span><strong>{copy.trustItems[1][0]}</strong><small>{copy.trustItems[1][1]}</small></span></div>
            <div className="trust-item"><Headphones /><span><strong>{copy.trustItems[2][0]}</strong><small>{copy.trustItems[2][1]}</small></span></div>
          </div>
        </section>

        <section className="products-section section-pad" id="produk">
          <div className="container">
            <div className="products-topline">
              <SectionHeading eyebrow={copy.collectionEyebrow} title={copy.collectionTitle} description={copy.collectionDescription} />
              <a className="text-link desktop-link" href="#kontak">{copy.recommendations} <ArrowUpRight size={16} /></a>
            </div>
            <div className="catalog-toolbar">
              <div className="filter-tabs" role="group" aria-label={copy.filtersLabel}>
                {(['Semua', 'Sepeda listrik', 'Kendaraan niaga'] as ProductCategory[]).map((item, index) => (
                  <button key={item} className={category === item ? 'filter-active' : ''} onClick={() => setCategory(item)}>{copy.filters[index]}</button>
                ))}
              </div>
              <label className="catalog-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={copy.searchPlaceholder} aria-label={copy.searchLabel} />{search && <button onClick={() => setSearch('')} aria-label={copy.clearSearch}><X size={15} /></button>}</label>
            </div>
            <div className="product-grid">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setActiveProduct} english={english} copy={copy} />)}
              {visibleProducts.length === 0 && <div className="empty-state">{copy.noProducts}</div>}
            </div>
            <div className="catalog-bottom"><span>{copy.showingModels.replace('{visible}', String(visibleProducts.length)).replace('{total}', String(products.length))}</span><a href="#kontak" className="text-link">{copy.askCollection} <ArrowRight size={16} /></a></div>
          </div>
        </section>

        <section className="brand-story" id="tentang">
          <div className="story-image-wrap" role="img" aria-label={copy.storyPhotoAlt} />
          <div className="story-copy">
            <span className="eyebrow"><i /> {copy.storyEyebrow}</span>
            <h2>{copy.storyTitle}<br /><em>{copy.storyTitleAccent}</em></h2>
            <p className="story-lead">{copy.storyLead}</p>
            <p>{copy.storyDescription}</p>
            <a className="button button-outline" href="./about.html">{copy.storyLink} <ArrowUpRight size={17} /></a>
            <div className="story-signature"><span className="signature-mark">SR</span><span><strong>SunRace</strong><small>{copy.brandTagline}</small></span></div>
          </div>
        </section>

        <section className="experience-section section-pad">
          <div className="container">
            <div className="experience-header">
              <SectionHeading eyebrow={copy.experienceEyebrow} title={copy.experienceTitle} description={copy.experienceDescription} />
              <div className="experience-aside">{copy.experienceAside}</div>
            </div>
            <div className="experience-grid">
              <article className="experience-card experience-dark">
                <div className="experience-icon"><Factory /></div><span className="experience-number">{copy.experienceCards[0][0]}</span>
                <h3>{copy.experienceCards[0][1]}</h3><p>{copy.experienceCards[0][2]}</p><a href="#tentang" aria-label={copy.experienceCards[0][3]}><ArrowUpRight /></a>
              </article>
              <article className="experience-card experience-photo">
                <img src="https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1100&q=85" alt={english ? 'Bicycle lifestyle' : 'Gaya hidup bersepeda'} loading="lazy" />
                <div className="experience-photo-shade" /><span className="experience-number">{copy.experienceCards[1][0]}</span><div className="experience-photo-copy"><h3>{copy.experienceCards[1][1]}</h3><p>{copy.experienceCards[1][2]}</p></div><a href="#produk" aria-label={copy.experienceCards[1][3]}><ArrowUpRight /></a>
              </article>
              <article className="experience-card experience-green">
                <div className="experience-icon"><PackageCheck /></div><span className="experience-number">{copy.experienceCards[2][0]}</span>
                <h3>{copy.experienceCards[2][1]}</h3><p>{copy.experienceCards[2][2]}</p><a href="#dukungan" aria-label={copy.experienceCards[2][3]}><ArrowUpRight /></a>
              </article>
            </div>
          </div>
        </section>

        <section className="dealer-section" id="dealer">
          <div className="dealer-map-pattern" />
          <div className="container dealer-content">
            <div className="dealer-copy">
              <span className="eyebrow eyebrow-light"><i /> {copy.dealerEyebrow}</span>
              <h2>{copy.dealerTitle}</h2>
              <p>{copy.dealerDescription}</p>
              <form className="dealer-search" onSubmit={handleDealerSearch}>
              <MapPin size={19} /><input value={dealerArea} onChange={(event) => { setDealerArea(event.target.value); setMessage(''); }} placeholder={copy.dealerInput} aria-label={copy.dealerInput} /><button type="submit" aria-label={copy.dealerSearch}><ArrowRight size={19} /></button>
              </form>
              {message && <p className="dealer-message" role="status">{message}</p>}
              <span className="dealer-hint">{copy.dealerHint}</span>
            </div>
            <div className="dealer-visual">
              <div className="map-card map-card-back"><span className="map-road road-a" /><span className="map-road road-b" /><span className="map-road road-c" /><span className="map-pin pin-a"><MapPin /></span><span className="map-pin pin-b"><MapPin /></span></div>
              <div className="dealer-circle"><Compass size={37} /><span>{copy.dealerMapTitle}</span></div>
              <div className="dealer-mini-card"><span className="mini-pin"><MapPin size={16} /></span><span><strong>{copy.dealerCardTitle}</strong><small>{copy.dealerCardDescription}</small></span><ArrowUpRight size={18} /></div>
            </div>
          </div>
        </section>

        <section className="support-section section-pad" id="dukungan">
          <div className="container">
            <div className="support-head">
              <SectionHeading eyebrow={copy.supportEyebrow} title={copy.supportTitle} description={copy.supportDescription} />
              <a className="text-link" href="#kontak">{copy.contactTeam} <ArrowUpRight size={16} /></a>
            </div>
            <div className="support-grid">
              {[Wrench, ShieldCheck, BatteryCharging, CircleHelp].map((Icon, index) => (
                <a className="support-card" href="#kontak" key={copy.supportCards[index][0]}>
                  <span className="support-card-icon"><Icon /></span>
                  <span className="support-card-copy"><strong>{copy.supportCards[index][0]}</strong><small>{copy.supportCards[index][1]}</small></span>
                  <ArrowUpRight />
                </a>
              ))}
            </div>
            <div className="faq-row">
              <div className="faq-intro"><span className="eyebrow"><i /> {copy.faqEyebrow}</span><h3>{copy.faqTitle}</h3><p>{copy.faqDescription}</p></div>
              <div className="faq-list">
                {copy.faqs.map(([question, answer], index) => (
                  <div className={`faq-item ${faqOpen === index ? 'faq-expanded' : ''}`} key={question}>
                    <button onClick={() => setFaqOpen(faqOpen === index ? null : index)} aria-expanded={faqOpen === index}><span>{question}</span>{faqOpen === index ? <ChevronLeft className="faq-chevron-up" /> : <ChevronDown />}</button>
                    {faqOpen === index && <p>{answer}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="contact-banner" id="kontak">
          <div className="contact-banner-glow" />
          <div className="container contact-content">
            <div><span className="eyebrow eyebrow-light"><i /> {copy.contactEyebrow}</span><h2>{copy.contactTitle}</h2><p>{copy.contactDescription}</p></div>
            <div className="contact-actions"><a className="button button-light" href="https://www.sunrace.id/contact" target="_blank" rel="noreferrer">{copy.contactSunRace} <ArrowUpRight size={17} /></a><a className="contact-secondary" href="#dealer">{copy.nearbyDealer} <ArrowRight size={16} /></a></div>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand-block"><BrandMark label={`SunRace ${copy.navigation[0]}`} /><p>{copy.footerDescription}</p></div>
          <div className="footer-links"><strong>{copy.footerExplore}</strong><a href="#produk">{copy.footerProducts}</a><a href="#tentang">{copy.footerAbout}</a><a href="#dealer">{copy.footerDealers}</a><a href="#dukungan">{copy.footerSupport}</a></div>
          <div className="footer-links"><strong>{copy.footerDiscover}</strong><a href="#produk">{copy.announcementLink}</a><a href="./about.html">{copy.footerStory}</a><a href="#kontak">{copy.footerContact}</a><a href="https://www.sunrace.id/" target="_blank" rel="noreferrer">{copy.currentWebsite} <MoveUpRight size={13} /></a></div>
          <div className="footer-newsletter"><strong>{copy.footerStayInLoop}</strong><p>{copy.footerNews}</p><a className="footer-follow" href="https://www.sunrace.id/" target="_blank" rel="noreferrer">{copy.footerFollow} <ArrowUpRight size={16} /></a></div>
        </div>
        <div className="container footer-bottom"><span>{copy.copyright.replace('{year}', String(new Date().getFullYear()))}</span><span>{copy.brandTagline}</span><a href="#beranda">{copy.backToTop}</a></div>
      </footer>

      <WhatsAppButton label={copy.whatsappLabel} />
      {activeProduct && <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} english={english} copy={copy} />}
      {videoOpen && <VideoModal onClose={() => setVideoOpen(false)} copy={copy} />}
    </div>
  );
}
