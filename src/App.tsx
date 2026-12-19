import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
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
import HeroWaveCanvas from './HeroWaveCanvas';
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

type OrbitForm = {
  spread: number;
  flatten: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  depth: number;
};

type OrbitParticle = {
  core: boolean;
  x: number;
  y: number;
  z: number;
  angle: number;
  orbit: number;
  radius: number;
  size: number;
  gold: boolean;
  pushX: number;
  pushY: number;
  drawX: number;
  drawY: number;
  drawSize: number;
};

type BackgroundLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  length: number;
  lengthSquared: number;
  family: number;
  hits: { node: number; progress: number }[];
};

type LightNode = {
  x: number;
  y: number;
  pulse: number;
  gold: boolean;
};

type LineTrail = {
  segment: number;
  progress: number;
  direction: number;
  idleDirection: number;
  inwardDirection: number;
  speed: number;
  length: number;
  gold: boolean;
};

type BackgroundRipple = {
  x: number;
  y: number;
  startedAt: number;
  active: boolean;
};

const CONFIG = {
  particleCount: 680,
  compactParticleCount: 240,
  compactBreakpoint: 768,
  maxDpr: 1.5,
  orbitCount: 3,
  coreRatio: 0.32,
  morphIntervalMs: 4500,
  morphEaseMs: 450,
  rotationSpeed: 0.000075,
  focusedRotationMultiplier: 1.55,
  maxTilt: 0.24,
  tiltEaseMs: 280,
  repulsionRadius: 64,
  repulsionStrength: 12,
  repulsionEaseMs: 120,
  colors: {
    sage: 'rgba(221, 235, 222, 1)',
    gold: 'rgba(211, 188, 140, 1)',
  },
  opacity: {
    back: 0.2,
    front: 0.58,
  },
  presets: [
    { spread: 1.08, flatten: 0.82, tiltX: 0.28, tiltY: -0.12, tiltZ: -0.16, depth: 0.82 },
    { spread: 0.96, flatten: 0.68, tiltX: -0.5, tiltY: 0.34, tiltZ: 0.42, depth: 1.05 },
    { spread: 0.88, flatten: 0.94, tiltX: 0.14, tiltY: -0.42, tiltZ: 0.7, depth: 0.72 },
    { spread: 0.76, flatten: 0.64, tiltX: -0.34, tiltY: 0.2, tiltZ: -0.5, depth: 0.92 },
  ] satisfies OrbitForm[],
  backgroundOpacity: 0.09,
  backgroundLineWidth: 0.9,
  patterns: [
    { angle: 27, tileWidth: 190, tileHeight: 160, offsetX: 0, offsetY: 0, startStop: 0.45, centerStop: 0.453, endStop: 0.457 },
    { angle: 115, tileWidth: 230, tileHeight: 200, offsetX: 0, offsetY: 0, startStop: 0.48, centerStop: 0.482, endStop: 0.486 },
    { angle: 0, tileWidth: 150, tileHeight: 180, offsetX: 0, offsetY: 0, startStop: 0.495, centerStop: 0.498, endStop: 0.501 },
  ],
  maxTrails: 8,
  mobileMaxTrails: 4,
  mobileBreakpoint: 768,
  trailSpeed: 22,
  routingSpeedMultiplier: 1.32,
  typingIdleMs: 1700,
  tailLength: 62,
  trailAlpha: 0.84,
  trailCoreWidth: 1,
  trailHaloWidth: 2.2,
  trailHaloAlpha: 0.12,
  headGlowSize: 12,
  headGlowAlpha: 0.78,
  goldRatio: 0.22,
  innerOrbitFadeRadius: 0.54,
  leftTextMaskOpacity: 0.66,
  nodeFadeSpeed: 1.8,
  nodeRadius: 1.25,
  cursorRadius: 78,
  cursorHighlight: 0.2,
  rippleMaxRadius: 150,
  rippleDurationMs: 1150,
  rippleMaxCount: 3,
  textMaskFadePx: 44,
  leftMaskEnd: 0.3,
  lineColors: {
    background: '#a8c1a6',
    sage: 'rgba(230, 239, 229, 1)',
    gold: 'rgba(211, 188, 140, 1)',
    ripple: 'rgba(225, 237, 223, 1)',
  },
};

const LINE_PULSE_CONFIG = CONFIG;

function DealerOrbitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const visual = canvas?.parentElement;
    const section = canvas?.closest<HTMLElement>('.dealer-section');
    const context = canvas?.getContext('2d');
    if (!canvas || !visual || !section || !context) return;

    const lineCanvas = section.querySelector<HTMLCanvasElement>('.dealer-line-pulse-canvas');
    const lineContext = lineCanvas?.getContext('2d') ?? null;
    const searchForm = section.querySelector<HTMLElement>('.dealer-search');
    const searchInput = searchForm?.querySelector('input');
    const dealerCopy = section.querySelector<HTMLElement>('.dealer-copy');
    const compass = section.querySelector<HTMLElement>('.dealer-circle');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const formKeys: (keyof OrbitForm)[] = ['spread', 'flatten', 'tiltX', 'tiltY', 'tiltZ', 'depth'];
    const currentForm: OrbitForm = { ...CONFIG.presets[0] };
    const batches: OrbitParticle[][] = [[], [], [], []];
    let particles: OrbitParticle[] = [];
    let compact = false;
    let width = 0;
    let height = 0;
    let lineWidth = 0;
    let lineHeight = 0;
    let dpr = 1;
    let sectionRect: DOMRect | null = null;
    let visualRect: DOMRect | null = null;
    let compassRect: DOMRect | null = null;
    let textBounds: { left: number; top: number; right: number; bottom: number } | null = null;
    let visible = false;
    let searching = false;
    let tilted = false;
    let pointerInside = false;
    let listenersAttached = false;
    let cursorX = 0;
    let cursorY = 0;
    let lineCursorX = 0;
    let lineCursorY = 0;
    let cursorInVisual = false;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let targetPatternX = 0;
    let targetPatternY = 0;
    let targetMapX = 0;
    let targetMapY = 0;
    let targetMiniX = 0;
    let targetMiniY = 0;
    let targetCircleX = 0;
    let targetCircleY = 0;
    let targetCompassAngle = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;
    let currentPatternX = 0;
    let currentPatternY = 0;
    let currentMapX = 0;
    let currentMapY = 0;
    let currentMiniX = 0;
    let currentMiniY = 0;
    let currentCircleX = 0;
    let currentCircleY = 0;
    let currentCompassAngle = 0;
    let targetPresetIndex = 0;
    let nextMorphAt = performance.now() + CONFIG.morphIntervalMs;
    let lineRoutingUntil = 0;
    let lineRouting = false;
    let lineInputFocused = false;
    let lineHasTyped = false;
    let compactLines = false;
    let lines: BackgroundLine[] = [];
    let nodes: LightNode[] = [];
    let trails: LineTrail[] = [];
    let nextSegmentIndex = 0;
    const ripples: BackgroundRipple[] = Array.from({ length: LINE_PULSE_CONFIG.rippleMaxCount }, () => ({
      x: 0,
      y: 0,
      startedAt: 0,
      active: false,
    }));
    let nextRipple = 0;
    let frame = 0;
    let boundsFrame = 0;
    let resizeFrame = 0;
    let lastFrameTime = 0;
    const hoveredTargets = new Set<EventTarget>();

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const lerp = (current: number, target: number, amount: number) => current + (target - current) * amount;
    const write = (property: string, value: number, unit = 'px') => {
      section.style.setProperty(property, `${value}${unit}`);
    };
    const createGlowSprite = (size: number, centerColor: string, edgeColor: string) => {
      const sprite = document.createElement('canvas');
      sprite.width = size;
      sprite.height = size;
      const spriteContext = sprite.getContext('2d');
      if (!spriteContext) throw new Error('Unable to create the dealer glow sprite canvas context.');
      const gradient = spriteContext.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, centerColor);
      gradient.addColorStop(0.28, centerColor);
      gradient.addColorStop(1, edgeColor);
      spriteContext.fillStyle = gradient;
      spriteContext.fillRect(0, 0, size, size);
      return sprite;
    };
    const cometSprite = createGlowSprite(
      CONFIG.headGlowSize,
      'rgba(255, 246, 219, 0.78)',
      'rgba(211, 188, 140, 0)',
    );

    const createParticles = (count: number) => {
      const coreCount = Math.round(count * CONFIG.coreRatio);
      const nextParticles: OrbitParticle[] = [];
      for (let index = 0; index < count; index += 1) {
        const core = index < coreCount;
        if (core) {
          const point = index + 0.5;
          const y = 1 - (2 * point) / coreCount;
          const radius = Math.sqrt(1 - y * y);
          const angle = index * 2.399963229728653;
          nextParticles.push({
            core,
            x: Math.cos(angle) * radius,
            y,
            z: Math.sin(angle) * radius,
            angle,
            orbit: 0,
            radius: 0.9 + Math.random() * 0.2,
            size: 0.55 + Math.random() * 0.8,
            gold: Math.random() < CONFIG.goldRatio,
            pushX: 0,
            pushY: 0,
            drawX: 0,
            drawY: 0,
            drawSize: 0,
          });
        } else {
          const orbit = (index - coreCount) % CONFIG.orbitCount;
          nextParticles.push({
            core,
            x: 0,
            y: 0,
            z: 0,
            angle: Math.random() * Math.PI * 2,
            orbit,
            radius: 0.94 + Math.random() * 0.12,
            size: 0.55 + Math.random() * 0.8,
            gold: Math.random() < CONFIG.goldRatio,
            pushX: 0,
            pushY: 0,
            drawX: 0,
            drawY: 0,
            drawSize: 0,
          });
        }
      }
      return nextParticles;
    };

    const rebuildLineNetwork = () => {
      if (!sectionRect || lineWidth <= 0 || lineHeight <= 0) return;
      lines = [];
      nodes = [];
      trails = [];
      const families = LINE_PULSE_CONFIG.patterns;

      for (let family = 0; family < families.length; family += 1) {
        const pattern = families[family];
        const radians = (pattern.angle * Math.PI) / 180;
        const normalX = Math.sin(radians);
        const normalY = -Math.cos(radians);
        const tangentX = Math.cos(radians);
        const tangentY = Math.sin(radians);
        const gradientLength = Math.abs(pattern.tileWidth * normalX) + Math.abs(pattern.tileHeight * normalY);
        const columns = Math.ceil(lineWidth / pattern.tileWidth);
        const rows = Math.ceil(lineHeight / pattern.tileHeight);

        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const tileX = column * pattern.tileWidth + pattern.offsetX;
            const tileY = row * pattern.tileHeight + pattern.offsetY;
            const offset = (pattern.centerStop - 0.5) * gradientLength;
            const centerX = tileX + pattern.tileWidth / 2 + offset * normalX;
            const centerY = tileY + pattern.tileHeight / 2 + offset * normalY;
            let min = Number.NEGATIVE_INFINITY;
            let max = Number.POSITIVE_INFINITY;

            if (Math.abs(tangentX) > 0.000001) {
              const edgeA = (tileX - centerX) / tangentX;
              const edgeB = (tileX + pattern.tileWidth - centerX) / tangentX;
              min = Math.max(min, Math.min(edgeA, edgeB));
              max = Math.min(max, Math.max(edgeA, edgeB));
            } else if (centerX < tileX || centerX > tileX + pattern.tileWidth) {
              continue;
            }
            if (Math.abs(tangentY) > 0.000001) {
              const edgeA = (tileY - centerY) / tangentY;
              const edgeB = (tileY + pattern.tileHeight - centerY) / tangentY;
              min = Math.max(min, Math.min(edgeA, edgeB));
              max = Math.min(max, Math.max(edgeA, edgeB));
            } else if (centerY < tileY || centerY > tileY + pattern.tileHeight) {
              continue;
            }
            if (min >= max) continue;

            const x1 = centerX + tangentX * min;
            const y1 = centerY + tangentY * min;
            const x2 = centerX + tangentX * max;
            const y2 = centerY + tangentY * max;
            const dx = x2 - x1;
            const dy = y2 - y1;
            lines.push({
              x1,
              y1,
              x2,
              y2,
              dx,
              dy,
              length: Math.hypot(dx, dy),
              lengthSquared: dx * dx + dy * dy,
              family,
              hits: [],
            });
          }
        }
      }

      const uniqueNodes = new Map<string, number>();
      for (let first = 0; first < lines.length; first += 1) {
        const lineA = lines[first];
        for (let second = first + 1; second < lines.length; second += 1) {
          const lineB = lines[second];
          if (lineA.family === lineB.family) continue;
          const denominator = lineA.dx * lineB.dy - lineA.dy * lineB.dx;
          if (Math.abs(denominator) < 0.001) continue;
          const offsetX = lineB.x1 - lineA.x1;
          const offsetY = lineB.y1 - lineA.y1;
          const progressA = (offsetX * lineB.dy - offsetY * lineB.dx) / denominator;
          const progressB = (offsetX * lineA.dy - offsetY * lineA.dx) / denominator;
          if (progressA < 0 || progressA > 1 || progressB < 0 || progressB > 1) continue;
          const x = lineA.x1 + lineA.dx * progressA;
          const y = lineA.y1 + lineA.dy * progressA;
          const key = `${Math.round(x * 2)}:${Math.round(y * 2)}`;
          let nodeIndex = uniqueNodes.get(key);
          if (nodeIndex === undefined) {
            nodeIndex = nodes.length;
            uniqueNodes.set(key, nodeIndex);
            nodes.push({ x, y, pulse: 0, gold: Math.random() < LINE_PULSE_CONFIG.goldRatio });
          }
          lineA.hits.push({ node: nodeIndex, progress: progressA });
          lineB.hits.push({ node: nodeIndex, progress: progressB });
        }
      }

      const centerX = compassRect
        ? compassRect.left + compassRect.width / 2 - sectionRect.left
        : lineWidth / 2;
      const centerY = compassRect
        ? compassRect.top + compassRect.height / 2 - sectionRect.top
        : lineHeight / 2;
      const trailCount = compactLines ? CONFIG.mobileMaxTrails : CONFIG.maxTrails;
      for (let index = 0; index < trailCount && lines.length > 0; index += 1) {
        const segment = index % lines.length;
        const line = lines[segment];
        const distanceA = Math.hypot(line.x1 - centerX, line.y1 - centerY);
        const distanceB = Math.hypot(line.x2 - centerX, line.y2 - centerY);
        const inwardDirection = distanceA > distanceB ? 1 : -1;
        const idleDirection = Math.random() < 0.5 ? -1 : 1;
        trails.push({
          segment,
          progress: idleDirection > 0 ? 0 : 1,
          direction: idleDirection,
          idleDirection,
          inwardDirection,
          speed: LINE_PULSE_CONFIG.trailSpeed * (0.82 + Math.random() * 0.36),
          length: LINE_PULSE_CONFIG.tailLength * (0.78 + Math.random() * 0.38),
          gold: Math.random() < LINE_PULSE_CONFIG.goldRatio,
        });
      }
      nextSegmentIndex = lines.length > 0 ? trailCount % lines.length : 0;
    };

    const refreshBounds = () => {
      sectionRect = section.getBoundingClientRect();
      visualRect = visual.getBoundingClientRect();
      compassRect = compass?.getBoundingClientRect() ?? null;
      const copyRect = dealerCopy?.getBoundingClientRect();
      textBounds = copyRect && sectionRect
        ? {
          left: copyRect.left - sectionRect.left,
          top: copyRect.top - sectionRect.top,
          right: copyRect.right - sectionRect.left,
          bottom: copyRect.bottom - sectionRect.top,
        }
        : null;
      if (pointerInside) updatePointer(cursorX + (visualRect?.left ?? 0), cursorY + (visualRect?.top ?? 0));
    };

    const drawFrame = (time: number, delta: number) => {
      if (width <= 0 || height <= 0) return;
      const motionFactor = 1 - Math.exp(-Math.min(delta, 64) / CONFIG.morphEaseMs);
      const tiltFactor = 1 - Math.exp(-Math.min(delta, 64) / CONFIG.tiltEaseMs);
      const repulsionFactor = 1 - Math.exp(-Math.min(delta, 64) / CONFIG.repulsionEaseMs);

      if (!searching && !reducedMotion.matches && time >= nextMorphAt) {
        targetPresetIndex = (targetPresetIndex + 1) % CONFIG.presets.length;
        nextMorphAt = time + CONFIG.morphIntervalMs;
      }
      const targetForm = CONFIG.presets[targetPresetIndex];
      for (const key of formKeys) {
        currentForm[key] = lerp(currentForm[key], targetForm[key], motionFactor);
      }

      currentTiltX = lerp(currentTiltX, targetTiltX + (tilted ? -0.08 : 0), tiltFactor);
      currentTiltY = lerp(currentTiltY, targetTiltY + (tilted ? 0.12 : 0), tiltFactor);
      currentPatternX = lerp(currentPatternX, targetPatternX, tiltFactor);
      currentPatternY = lerp(currentPatternY, targetPatternY, tiltFactor);
      currentMapX = lerp(currentMapX, targetMapX, tiltFactor);
      currentMapY = lerp(currentMapY, targetMapY, tiltFactor);
      currentMiniX = lerp(currentMiniX, targetMiniX, tiltFactor);
      currentMiniY = lerp(currentMiniY, targetMiniY, tiltFactor);
      currentCircleX = lerp(currentCircleX, targetCircleX, tiltFactor);
      currentCircleY = lerp(currentCircleY, targetCircleY, tiltFactor);
      const angleDelta = ((targetCompassAngle - currentCompassAngle + 540) % 360) - 180;
      currentCompassAngle += angleDelta * tiltFactor;

      write('--pattern-x', currentPatternX);
      write('--pattern-y', currentPatternY);
      write('--map-x', currentMapX);
      write('--map-y', currentMapY);
      write('--mini-x', currentMiniX);
      write('--mini-y', currentMiniY);
      write('--circle-x', currentCircleX);
      write('--circle-y', currentCircleY);
      write('--compass-angle', currentCompassAngle, 'deg');

      context.clearRect(0, 0, width, height);
      for (const batch of batches) batch.length = 0;
      const centerX = width / 2;
      const centerY = height * 0.45;
      const coreRadius = Math.min(width, height) * 0.25 * currentForm.spread;
      const orbitRadiusX = Math.min(width * 0.41, 215) * currentForm.spread;
      const orbitRadiusY = Math.min(height * 0.34, 132) * currentForm.flatten;
      const angle = reducedMotion.matches ? 0 : time * CONFIG.rotationSpeed * (searching ? CONFIG.focusedRotationMultiplier : 1);
      const tiltX = currentForm.tiltX + currentTiltX;
      const tiltY = currentForm.tiltY + currentTiltY;
      const tiltZ = currentForm.tiltZ + (tilted ? 0.08 : 0);
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);
      const cosZ = Math.cos(tiltZ);
      const sinZ = Math.sin(tiltZ);
      const cursorIsActive = pointerInside && cursorInVisual && finePointer.matches && !reducedMotion.matches;
      const searchGoldBoost = searching ? 1.2 : 1;
      const hoverGoldBoost = tilted ? 1.3 : 1;

      for (const particle of particles) {
        const particleAngle = particle.angle + angle * (particle.core ? 0.42 : 1 + particle.orbit * 0.035);
        const layer = 0.72 + particle.orbit * 0.105;
        let x: number;
        let y: number;
        let z: number;
        if (particle.core) {
          x = particle.x * coreRadius * particle.radius;
          y = particle.y * coreRadius * particle.radius;
          z = particle.z * coreRadius * 0.78;
        } else {
          x = Math.cos(particleAngle) * orbitRadiusX * layer * particle.radius;
          y = Math.sin(particleAngle) * orbitRadiusY * (0.76 + particle.orbit * 0.12) * particle.radius;
          z = Math.sin(particleAngle * 1.35 + particle.orbit) * 72 * currentForm.depth;
        }

        const rotatedY = y * cosX - z * sinX;
        const rotatedZ = y * sinX + z * cosX;
        const rotatedX = x * cosY + rotatedZ * sinY;
        const depth = -x * sinY + rotatedZ * cosY;
        const projectedX = rotatedX * cosZ - rotatedY * sinZ;
        const projectedY = rotatedX * sinZ + rotatedY * cosZ;
        const perspective = clamp(1 + depth / 680, 0.72, 1.28);
        const baseX = centerX + projectedX * perspective;
        const baseY = centerY + projectedY * perspective;
        let repelX = 0;
        let repelY = 0;
        if (cursorIsActive) {
          const dx = baseX - cursorX;
          const dy = baseY - cursorY;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < CONFIG.repulsionRadius) {
            const strength = ((CONFIG.repulsionRadius - distance) / CONFIG.repulsionRadius) ** 2 * CONFIG.repulsionStrength;
            repelX = (dx / distance) * strength;
            repelY = (dy / distance) * strength;
          }
        }
        particle.pushX = lerp(particle.pushX, repelX, repulsionFactor);
        particle.pushY = lerp(particle.pushY, repelY, repulsionFactor);
        particle.drawX = baseX + particle.pushX;
        particle.drawY = baseY + particle.pushY;
        particle.drawSize = particle.size * clamp(1 + depth / 420, 0.68, 1.42);
        const front = depth > 0;
        batches[(front ? 2 : 0) + (particle.gold ? 1 : 0)].push(particle);
      }

      for (let index = 0; index < batches.length; index += 1) {
        const batch = batches[index];
        if (!batch.length) continue;
        const gold = index % 2 === 1;
        const front = index >= 2;
        context.beginPath();
        for (const particle of batch) {
          context.moveTo(particle.drawX + particle.drawSize, particle.drawY);
          context.arc(particle.drawX, particle.drawY, particle.drawSize, 0, Math.PI * 2);
        }
        context.fillStyle = gold ? CONFIG.colors.gold : CONFIG.colors.sage;
        context.globalAlpha = (front ? CONFIG.opacity.front : CONFIG.opacity.back)
          * (gold ? searchGoldBoost * hoverGoldBoost : 1);
        context.fill();
      }
      context.globalAlpha = 1;
      drawLinePulse(time, delta);
    };

    const lineOpacityAt = (x: number, y: number) => {
      const localX = x - currentPatternX;
      const mask = clamp(localX / (lineWidth * LINE_PULSE_CONFIG.leftMaskEnd), 0, 1);
      let textFade = 1;
      if (textBounds) {
        const outsideX = Math.max(textBounds.left - x, 0, x - textBounds.right);
        const outsideY = Math.max(textBounds.top - y, 0, y - textBounds.bottom);
        const distance = Math.hypot(outsideX, outsideY);
        const fade = clamp(distance / LINE_PULSE_CONFIG.textMaskFadePx, 0, 1);
        const smoothFade = fade * fade * (3 - 2 * fade);
        textFade = 1 - LINE_PULSE_CONFIG.leftTextMaskOpacity * (1 - smoothFade);
      }
      let orbitFade = 1;
      if (sectionRect && compassRect) {
        const centerX = compassRect.left + compassRect.width / 2 - sectionRect.left;
        const centerY = compassRect.top + compassRect.height / 2 - sectionRect.top;
        const radiusX = Math.min(lineWidth * 0.41, 215) * 1.08;
        const radiusY = Math.min(lineHeight * 0.34, 132) * 0.94 * 1.08;
        const distance = Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY);
        const fade = clamp(
          (distance - LINE_PULSE_CONFIG.innerOrbitFadeRadius) / (0.9 - LINE_PULSE_CONFIG.innerOrbitFadeRadius),
          0,
          1,
        );
        orbitFade = fade * fade * (3 - 2 * fade);
      }
      return mask * textFade * orbitFade;
    };

    const strokeLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string | CanvasGradient,
      lineWidthValue: number,
      alpha: number,
    ) => {
      if (!lineContext || alpha <= 0.006) return;
      lineContext.strokeStyle = color;
      lineContext.lineWidth = lineWidthValue;
      lineContext.lineCap = 'round';
      lineContext.globalAlpha = alpha;
      lineContext.beginPath();
      lineContext.moveTo(x1, y1);
      lineContext.lineTo(x2, y2);
      lineContext.stroke();
    };

    const drawCometTrail = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      gold: boolean,
      intensity: number,
    ) => {
      if (!lineContext || intensity <= 0.006) return;
      const gradient = lineContext.createLinearGradient(x1, y1, x2, y2);
      const tint = gold ? '211, 188, 140' : '230, 239, 229';
      gradient.addColorStop(0, `rgba(${tint}, 0)`);
      gradient.addColorStop(0.55, `rgba(${tint}, 0.14)`);
      gradient.addColorStop(0.82, `rgba(${tint}, 0.44)`);
      gradient.addColorStop(1, `rgba(255, 247, 224, 0.82)`);
      strokeLine(
        x1,
        y1,
        x2,
        y2,
        gradient,
        CONFIG.trailHaloWidth,
        intensity * CONFIG.trailHaloAlpha,
      );
      strokeLine(x1, y1, x2, y2, gradient, CONFIG.trailCoreWidth, intensity);
      lineContext.globalAlpha = intensity * CONFIG.headGlowAlpha;
      const glowSize = CONFIG.headGlowSize;
      lineContext.drawImage(cometSprite, x2 - glowSize / 2, y2 - glowSize / 2, glowSize, glowSize);
      lineContext.globalAlpha = 1;
    };

    const drawLinePulse = (time: number, delta: number) => {
      if (!lineCanvas || !lineContext || lineWidth <= 0 || lineHeight <= 0) return;
      lineContext.clearRect(0, 0, lineWidth, lineHeight);
      if (reducedMotion.matches) return;
      lineContext.save();
      const orbitCenterX = compassRect && sectionRect
        ? compassRect.left + compassRect.width / 2 - sectionRect.left
        : lineWidth * 0.76;
      const orbitCenterY = compassRect && sectionRect
        ? compassRect.top + compassRect.height / 2 - sectionRect.top
        : lineHeight * 0.45;
      const orbitRadiusX = Math.min(lineWidth * 0.41, 215) * 1.08 + 8;
      const orbitRadiusY = Math.min(lineHeight * 0.34, 132) * 0.94 * 1.08 + 8;
      if (sectionRect && compassRect) {
        lineContext.beginPath();
        lineContext.rect(0, 0, lineWidth, lineHeight);
        lineContext.ellipse(orbitCenterX, orbitCenterY, orbitRadiusX, orbitRadiusY, 0, 0, Math.PI * 2);
        lineContext.clip('evenodd');
      }

      lineContext.strokeStyle = LINE_PULSE_CONFIG.lineColors.background;
      lineContext.lineWidth = LINE_PULSE_CONFIG.backgroundLineWidth;
      lineContext.lineCap = 'butt';
      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        const x1 = line.x1 + currentPatternX;
        const y1 = line.y1 + currentPatternY;
        const x2 = line.x2 + currentPatternX;
        const y2 = line.y2 + currentPatternY;
        lineContext.globalAlpha = LINE_PULSE_CONFIG.backgroundOpacity * lineOpacityAt(
          (x1 + x2) / 2,
          (y1 + y2) / 2,
        );
        lineContext.beginPath();
        lineContext.moveTo(x1, y1);
        lineContext.lineTo(x2, y2);
        lineContext.stroke();
      }

      const routing = (lineInputFocused && !lineHasTyped) || time < lineRoutingUntil;
      if (routing !== lineRouting) {
        lineRouting = routing;
        for (let index = 0; index < trails.length; index += 1) {
          trails[index].direction = routing ? trails[index].inwardDirection : trails[index].idleDirection;
        }
      }

      const frameSeconds = Math.min(delta, 64) / 1000;
      const nodeDecay = LINE_PULSE_CONFIG.nodeFadeSpeed * frameSeconds;
      for (let index = 0; index < nodes.length; index += 1) {
        nodes[index].pulse = Math.max(0, nodes[index].pulse - nodeDecay);
      }

      for (let index = 0; index < trails.length; index += 1) {
        const trail = trails[index];
        let line = lines[trail.segment];
        if (!line || line.length <= 0) continue;
        const previous = trail.progress;
        const speed = trail.speed * (routing ? LINE_PULSE_CONFIG.routingSpeedMultiplier : 1);
        const next = previous + (trail.direction * speed * frameSeconds) / line.length;
        const wrapped = next < 0 || next > 1;
        const crossingEnd = wrapped ? (trail.direction > 0 ? 1 : 0) : next;
        for (let hit = 0; hit < line.hits.length; hit += 1) {
          const crossing = line.hits[hit];
          const passed = trail.direction > 0
            ? previous < crossing.progress && crossingEnd >= crossing.progress
            : previous > crossing.progress && crossingEnd <= crossing.progress;
          if (passed) nodes[crossing.node].pulse = 1;
        }

        if (wrapped) {
          trail.segment = nextSegmentIndex % lines.length;
          nextSegmentIndex += 1;
          line = lines[trail.segment];
          const distanceA = Math.hypot(line.x1 - orbitCenterX, line.y1 - orbitCenterY);
          const distanceB = Math.hypot(line.x2 - orbitCenterX, line.y2 - orbitCenterY);
          trail.inwardDirection = distanceA > distanceB ? 1 : -1;
          trail.direction = routing ? trail.inwardDirection : trail.idleDirection;
          trail.progress = trail.direction > 0 ? 0 : 1;
          continue;
        }
        trail.progress = next;
        const travelProgress = trail.direction > 0 ? trail.progress : 1 - trail.progress;
        const fadeIn = clamp((travelProgress * line.length) / 18, 0, 1);
        const fadeOut = clamp(((1 - travelProgress) * line.length) / 18, 0, 1);
        const endpointFade = Math.min(fadeIn, fadeOut);
        const tail = clamp(trail.progress - (trail.direction * trail.length) / line.length, 0, 1);
        const x1 = line.x1 + line.dx * tail + currentPatternX;
        const y1 = line.y1 + line.dy * tail + currentPatternY;
        const x2 = line.x1 + line.dx * trail.progress + currentPatternX;
        const y2 = line.y1 + line.dy * trail.progress + currentPatternY;
        const mask = lineOpacityAt((x1 + x2) / 2, (y1 + y2) / 2);
        drawCometTrail(x1, y1, x2, y2, trail.gold, endpointFade * mask * LINE_PULSE_CONFIG.trailAlpha);
      }

      const cursorActive = pointerInside && finePointer.matches;
      if (cursorActive) {
        for (let index = 0; index < lines.length; index += 1) {
          const line = lines[index];
          const x1 = line.x1 + currentPatternX;
          const y1 = line.y1 + currentPatternY;
          const projection = clamp(
            ((lineCursorX - x1) * line.dx + (lineCursorY - y1) * line.dy) / line.lengthSquared,
            0,
            1,
          );
          const nearX = x1 + line.dx * projection;
          const nearY = y1 + line.dy * projection;
          const distance = Math.hypot(lineCursorX - nearX, lineCursorY - nearY);
          if (distance >= LINE_PULSE_CONFIG.cursorRadius) continue;
          const strength = (1 - distance / LINE_PULSE_CONFIG.cursorRadius) * LINE_PULSE_CONFIG.cursorHighlight;
          const halfLength = Math.min(20 / line.length, 0.12);
          const from = Math.max(0, projection - halfLength);
          const to = Math.min(1, projection + halfLength);
          const highlightAlpha = strength * lineOpacityAt(nearX, nearY);
          drawCometTrail(
            x1 + line.dx * from,
            y1 + line.dy * from,
            x1 + line.dx * to,
            y1 + line.dy * to,
            false,
            highlightAlpha * 0.3,
          );
        }
      }

      for (let rippleIndex = 0; rippleIndex < ripples.length; rippleIndex += 1) {
        const ripple = ripples[rippleIndex];
        if (!ripple.active) continue;
        const age = (time - ripple.startedAt) / LINE_PULSE_CONFIG.rippleDurationMs;
        if (age >= 1) {
          ripple.active = false;
          continue;
        }
        const progress = clamp(age, 0, 1);
        const radius = progress * LINE_PULSE_CONFIG.rippleMaxRadius;
        const alpha = (1 - progress) * lineOpacityAt(ripple.x, ripple.y);

        lineContext.strokeStyle = LINE_PULSE_CONFIG.lineColors.ripple;
        lineContext.lineWidth = 1;
        lineContext.globalAlpha = Math.min(0.18, alpha * 0.16);
        lineContext.beginPath();
        lineContext.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
        lineContext.stroke();

        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
          const line = lines[lineIndex];
          const offsetX = ripple.x - (line.x1 + currentPatternX);
          const offsetY = ripple.y - (line.y1 + currentPatternY);
          const projection = clamp(
            (offsetX * line.dx + offsetY * line.dy) / line.lengthSquared,
            0,
            1,
          );
          const nearX = line.x1 + line.dx * projection + currentPatternX;
          const nearY = line.y1 + line.dy * projection + currentPatternY;
          const waveDistance = Math.abs(Math.hypot(nearX - ripple.x, nearY - ripple.y) - radius);
          if (waveDistance >= 4) continue;
          const touch = (1 - waveDistance / 4) * alpha * lineOpacityAt(nearX, nearY);
          const halfLength = Math.min(18 / line.length, 0.1);
          const from = Math.max(0, projection - halfLength);
          const to = Math.min(1, projection + halfLength);
          strokeLine(
            line.x1 + line.dx * from + currentPatternX,
            line.y1 + line.dy * from + currentPatternY,
            line.x1 + line.dx * to + currentPatternX,
            line.y1 + line.dy * to + currentPatternY,
            LINE_PULSE_CONFIG.lineColors.ripple,
            1,
            Math.min(0.18, touch * 0.18),
          );
        }

        for (let nodeIndex = 0; nodeIndex < nodes.length; nodeIndex += 1) {
          const node = nodes[nodeIndex];
          const distance = Math.hypot(node.x + currentPatternX - ripple.x, node.y + currentPatternY - ripple.y);
          const waveDistance = Math.abs(distance - radius);
          if (waveDistance < 5) node.pulse = Math.max(node.pulse, (1 - progress) * (1 - waveDistance / 5));
        }
      }

      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const x = node.x + currentPatternX;
        const y = node.y + currentPatternY;
        let intensity = node.pulse;
        if (cursorActive) {
          const distance = Math.hypot(lineCursorX - x, lineCursorY - y);
          if (distance < LINE_PULSE_CONFIG.cursorRadius) {
            intensity = Math.max(intensity, (1 - distance / LINE_PULSE_CONFIG.cursorRadius) * LINE_PULSE_CONFIG.cursorHighlight);
          }
        }
        if (intensity <= 0.01) continue;
        const mask = lineOpacityAt(x, y);
        const color = node.gold ? LINE_PULSE_CONFIG.lineColors.gold : LINE_PULSE_CONFIG.lineColors.sage;
        lineContext.fillStyle = color;
        lineContext.globalAlpha = Math.min(0.16, intensity * mask * 0.16);
        lineContext.beginPath();
        lineContext.arc(x, y, Math.min(3.5, LINE_PULSE_CONFIG.nodeRadius * (0.8 + intensity * 0.5)), 0, Math.PI * 2);
        lineContext.fill();
      }
      lineContext.globalAlpha = 1;
      lineContext.restore();
    };

    const animate = (time: number) => {
      frame = 0;
      if (!visible || document.hidden || reducedMotion.matches) return;
      const delta = lastFrameTime ? time - lastFrameTime : 16.67;
      lastFrameTime = time;
      drawFrame(time, delta);
      frame = window.requestAnimationFrame(animate);
    };

    const stopAnimation = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      lastFrameTime = 0;
    };

    const startAnimation = () => {
      if (!visible || document.hidden) return;
      if (reducedMotion.matches) {
        stopAnimation();
        drawFrame(0, 0);
        return;
      }
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const resizeCanvas = () => {
      refreshBounds();
      section.classList.toggle('has-canvas-lines', !!lineCanvas && !reducedMotion.matches);
      width = visualRect?.width ?? 0;
      height = visualRect?.height ?? 0;
      dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
      const nextCompact = width < CONFIG.compactBreakpoint || !finePointer.matches;
      if (nextCompact !== compact || particles.length === 0) {
        compact = nextCompact;
        particles = createParticles(compact ? CONFIG.compactParticleCount : CONFIG.particleCount);
      }
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (lineCanvas && lineContext && sectionRect) {
        const nextLineWidth = sectionRect.width;
        const nextLineHeight = sectionRect.height;
        const nextCompactLines = nextLineWidth < LINE_PULSE_CONFIG.mobileBreakpoint || !finePointer.matches;
        const geometryChanged = nextLineWidth !== lineWidth
          || nextLineHeight !== lineHeight
          || nextCompactLines !== compactLines;
        lineWidth = nextLineWidth;
        lineHeight = nextLineHeight;
        compactLines = nextCompactLines;
        const lineDpr = Math.min(window.devicePixelRatio || 1, LINE_PULSE_CONFIG.maxDpr);
        const backingWidth = Math.round(lineWidth * lineDpr);
        const backingHeight = Math.round(lineHeight * lineDpr);
        if (lineCanvas.width !== backingWidth) lineCanvas.width = backingWidth;
        if (lineCanvas.height !== backingHeight) lineCanvas.height = backingHeight;
        lineContext.setTransform(lineDpr, 0, 0, lineDpr, 0, 0);
        if (geometryChanged) rebuildLineNetwork();
      }
      if (reducedMotion.matches) drawFrame(0, 0);
    };

    const scheduleBoundsRefresh = () => {
      if (boundsFrame) return;
      boundsFrame = window.requestAnimationFrame(() => {
        boundsFrame = 0;
        refreshBounds();
      });
    };

    const scheduleResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        resizeCanvas();
      });
    };

    const setSearching = (active: boolean) => {
      searching = active;
      section.classList.toggle('is-searching', active);
      if (active) {
        targetPresetIndex = CONFIG.presets.length - 1;
        nextMorphAt = Number.POSITIVE_INFINITY;
      } else {
        nextMorphAt = performance.now() + CONFIG.morphIntervalMs;
      }
    };

    const updatePointer = (clientX: number, clientY: number) => {
      if (!sectionRect || !visualRect || !sectionRect.width || !sectionRect.height) return;
      pointerInside = true;
      const localX = clamp(clientX - sectionRect.left, 0, sectionRect.width);
      const localY = clamp(clientY - sectionRect.top, 0, sectionRect.height);
      const horizontal = (localX / sectionRect.width) * 2 - 1;
      const vertical = (localY / sectionRect.height) * 2 - 1;
      cursorX = clientX - visualRect.left;
      cursorY = clientY - visualRect.top;
      lineCursorX = clientX - sectionRect.left;
      lineCursorY = clientY - sectionRect.top;
      cursorInVisual = cursorX >= 0 && cursorX <= width && cursorY >= 0 && cursorY <= height;
      targetTiltX = vertical * CONFIG.maxTilt;
      targetTiltY = horizontal * CONFIG.maxTilt;
      targetPatternX = -horizontal * 5;
      targetPatternY = -vertical * 4;
      targetMapX = horizontal * 5;
      targetMapY = vertical * 4;
      targetMiniX = horizontal * 8;
      targetMiniY = vertical * 7;
      section.classList.add('is-pointer-active');
      write('--mx', localX);
      write('--my', localY);

      if (compassRect) {
        const dx = clientX - (compassRect.left + compassRect.width / 2);
        const dy = clientY - (compassRect.top + compassRect.height / 2);
        const distance = Math.hypot(dx, dy);
        const proximity = Math.max(0, 1 - distance / 380);
        targetCircleX = clamp(dx / 180, -1, 1) * 6 * proximity;
        targetCircleY = clamp(dy / 180, -1, 1) * 6 * proximity;
        targetCompassAngle = Math.atan2(dy, dx) * (180 / Math.PI);
      }
    };

    const onPointerEnter = (event: PointerEvent) => {
      refreshBounds();
      updatePointer(event.clientX, event.clientY);
    };
    const onPointerMove = (event: PointerEvent) => updatePointer(event.clientX, event.clientY);
    const onPointerLeave = () => {
      pointerInside = false;
      cursorInVisual = false;
      tilted = false;
      lineCursorX = lineCursorY = 0;
      hoveredTargets.clear();
      targetTiltX = targetTiltY = 0;
      targetPatternX = targetPatternY = targetMapX = targetMapY = 0;
      targetMiniX = targetMiniY = targetCircleX = targetCircleY = targetCompassAngle = 0;
      section.classList.remove('is-pointer-active', 'is-orbit-tilted', 'has-canvas-lines');
    };
    const onSearchFocus = (event: FocusEvent) => {
      if (event.target === searchInput) {
        setSearching(true);
        lineInputFocused = true;
        lineHasTyped = false;
      }
    };
    const onSearchBlur = (event: FocusEvent) => {
      if (event.target === searchInput) {
        lineInputFocused = false;
        if (!searchInput?.value.trim()) lineRoutingUntil = 0;
      }
      if (event.target instanceof Node
        && searchForm?.contains(event.target)
        && !(event.relatedTarget instanceof Node && searchForm.contains(event.relatedTarget))) {
        setSearching(false);
      }
    };
    const onSearchInput = () => {
      setSearching(true);
      lineInputFocused = true;
      lineHasTyped = true;
      lineRoutingUntil = performance.now() + LINE_PULSE_CONFIG.typingIdleMs;
    };
    const onBackgroundClick = (event: MouseEvent) => {
      if (reducedMotion.matches || !sectionRect) return;
      if (event.target instanceof Element
        && event.target.closest('.dealer-copy, .dealer-search, .dealer-mini-card, button, input, a, textarea, select')) return;
      if (compassRect
        && event.clientX >= compassRect.left
        && event.clientX <= compassRect.right
        && event.clientY >= compassRect.top
        && event.clientY <= compassRect.bottom) return;
      const ripple = ripples[nextRipple];
      ripple.x = event.clientX - sectionRect.left;
      ripple.y = event.clientY - sectionRect.top;
      ripple.startedAt = performance.now();
      ripple.active = true;
      nextRipple = (nextRipple + 1) % ripples.length;
    };
    const onHoverEnter = (event: PointerEvent) => {
      if (event.currentTarget) hoveredTargets.add(event.currentTarget);
      tilted = true;
      section.classList.add('is-orbit-tilted');
    };
    const onHoverLeave = (event: PointerEvent) => {
      if (event.currentTarget) hoveredTargets.delete(event.currentTarget);
      tilted = hoveredTargets.size > 0;
      section.classList.toggle('is-orbit-tilted', tilted);
    };

    const addListeners = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      section.addEventListener('focusin', onSearchFocus);
      section.addEventListener('focusout', onSearchBlur);
      searchForm?.addEventListener('input', onSearchInput, { passive: true });
      if (finePointer.matches && !reducedMotion.matches) {
        section.addEventListener('pointerenter', onPointerEnter, { passive: true });
        section.addEventListener('pointermove', onPointerMove, { passive: true });
        section.addEventListener('pointerleave', onPointerLeave, { passive: true });
        for (const target of [
          searchForm?.querySelector<HTMLElement>('button'),
          section.querySelector<HTMLElement>('.dealer-mini-card'),
        ]) {
          target?.addEventListener('pointerenter', onHoverEnter, { passive: true });
          target?.addEventListener('pointerleave', onHoverLeave, { passive: true });
        }
      }
      window.addEventListener('scroll', scheduleBoundsRefresh, { passive: true });
      window.addEventListener('resize', scheduleResize, { passive: true });
      if (!reducedMotion.matches) section.addEventListener('click', onBackgroundClick, { passive: true });
      if (searchForm?.contains(document.activeElement)) {
        setSearching(true);
        lineInputFocused = document.activeElement === searchInput;
        lineHasTyped = false;
      }
    };

    const removeListeners = () => {
      if (listenersAttached) {
        listenersAttached = false;
        section.removeEventListener('focusin', onSearchFocus);
        section.removeEventListener('focusout', onSearchBlur);
        searchForm?.removeEventListener('input', onSearchInput);
        section.removeEventListener('pointerenter', onPointerEnter);
        section.removeEventListener('pointermove', onPointerMove);
        section.removeEventListener('pointerleave', onPointerLeave);
        section.removeEventListener('click', onBackgroundClick);
        for (const target of [
          searchForm?.querySelector<HTMLElement>('button'),
          section.querySelector<HTMLElement>('.dealer-mini-card'),
        ]) {
          target?.removeEventListener('pointerenter', onHoverEnter);
          target?.removeEventListener('pointerleave', onHoverLeave);
        }
        window.removeEventListener('scroll', scheduleBoundsRefresh);
        window.removeEventListener('resize', scheduleResize);
      }
      pointerInside = false;
      cursorInVisual = false;
      cursorX = cursorY = 0;
      lineCursorX = lineCursorY = 0;
      tilted = false;
      hoveredTargets.clear();
      setSearching(false);
      lineRoutingUntil = 0;
      lineRouting = false;
      lineInputFocused = false;
      lineHasTyped = false;
      targetTiltX = targetTiltY = 0;
      targetPatternX = targetPatternY = targetMapX = targetMapY = 0;
      targetMiniX = targetMiniY = targetCircleX = targetCircleY = targetCompassAngle = 0;
      currentTiltX = currentTiltY = 0;
      currentPatternX = currentPatternY = currentMapX = currentMapY = 0;
      currentMiniX = currentMiniY = currentCircleX = currentCircleY = currentCompassAngle = 0;
      section.classList.remove('is-pointer-active', 'is-orbit-tilted');
      section.style.removeProperty('--mx');
      section.style.removeProperty('--my');
      section.style.removeProperty('--pattern-x');
      section.style.removeProperty('--pattern-y');
      section.style.removeProperty('--map-x');
      section.style.removeProperty('--map-y');
      section.style.removeProperty('--mini-x');
      section.style.removeProperty('--mini-y');
      section.style.removeProperty('--circle-x');
      section.style.removeProperty('--circle-y');
      section.style.removeProperty('--compass-angle');
      if (boundsFrame) window.cancelAnimationFrame(boundsFrame);
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      boundsFrame = resizeFrame = 0;
    };

    const syncVisibility = () => {
      const paused = !visible || document.hidden;
      section.classList.toggle('is-paused', paused);
      if (paused) {
        stopAnimation();
        removeListeners();
      } else {
        refreshBounds();
        addListeners();
        startAnimation();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    }, { threshold: 0.01 });
    const onDocumentVisibilityChange = () => syncVisibility();
    const onPointerCapabilityChange = () => {
      resizeCanvas();
      if (visible && !document.hidden) {
        removeListeners();
        addListeners();
      }
    };
    const onMotionPreferenceChange = () => {
      section.classList.toggle('has-canvas-lines', !!lineCanvas && !reducedMotion.matches);
      if (reducedMotion.matches) {
        stopAnimation();
        removeListeners();
        drawFrame(0, 0);
      } else {
        syncVisibility();
      }
    };
    const resizeObserver = new ResizeObserver(() => {
      scheduleResize();
    });

    resizeCanvas();
    resizeObserver.observe(section);
    resizeObserver.observe(visual);
    if (dealerCopy) resizeObserver.observe(dealerCopy);
    if (compass) resizeObserver.observe(compass);
    section.classList.add('is-paused');
    observer.observe(section);
    document.addEventListener('visibilitychange', onDocumentVisibilityChange);
    finePointer.addEventListener('change', onPointerCapabilityChange);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onDocumentVisibilityChange);
      finePointer.removeEventListener('change', onPointerCapabilityChange);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      removeListeners();
      stopAnimation();
      section.classList.remove('is-paused', 'is-searching', 'is-pointer-active', 'is-orbit-tilted');
      section.style.removeProperty('--pattern-x');
      section.style.removeProperty('--pattern-y');
      section.style.removeProperty('--map-x');
      section.style.removeProperty('--map-y');
      section.style.removeProperty('--mini-x');
      section.style.removeProperty('--mini-y');
      section.style.removeProperty('--circle-x');
      section.style.removeProperty('--circle-y');
      section.style.removeProperty('--compass-angle');
    };
  }, []);

  return <canvas ref={canvasRef} className="dealer-orbit-canvas" aria-hidden="true" />;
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
          <div className="hero-ambient" />
          <HeroWaveCanvas />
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
          <canvas className="dealer-line-pulse-canvas" aria-hidden="true" />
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
              <DealerOrbitCanvas />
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
