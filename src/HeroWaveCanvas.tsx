import { useEffect, useRef } from 'react';

/**
 * Hero background layer: flowing particle wave ribbons + dot-matrix texture.
 * Pure Canvas 2D. No external libraries, no shadowBlur, no connecting lines.
 * The canvas is absolutely positioned behind every hero foreground element.
 */

export const HERO_WAVE_CONFIG = {
  /* Budget & breakpoints */
  ribbonCount: 5,
  dotsPerRibbon: 120,
  matrixDots: 200,
  maxParticlesMobile: 240,
  compactBreakpoint: 768,
  compactDotsPerRibbon: 48,
  maxDpr: 1.5,

  /* Motion */
  waveSpeed: 0.4,
  waveAmplitude: 22,
  ribbonSpread: 1.06,
  scrollShift: 26,

  /* Palette */
  goldRatio: 0.22,

  /* Pointer interaction */
  cursorRadius: 96,
  cursorForce: 26,
  parallaxStrength: 11,
  clickPulseSpeed: 430,
  pulseBand: 30,
  pulseMaxRadiusRatio: 0.8,
  liftAmount: 9,
  wakeBoost: 1.9,

  /* Readability */
  leftFadeEnd: 0.32,
  leftFadeFloor: 0.18,

  /* CTA hover */
  hoverSpeedBoost: 1.75,
  shimmerDurationMs: 950,
  shimmerWidth: 0.16,

  /* Dot-matrix texture */
  matrixSpacing: 36,
  matrixStart: 0.56,

  /* Sizing / alpha envelopes */
  frontSizeMin: 1.2,
  frontSizeMax: 1.9,
  backSizeMin: 0.7,
  backSizeMax: 1.0,
  frontAlphaMin: 0.34,
  frontAlphaMax: 0.6,
  backAlphaMin: 0.08,
  backAlphaMax: 0.2,

  /* Halo (only for dots actively touched by pointer / pulse) */
  haloSize: 4,
  haloAlpha: 0.1,

  /* Batching — fine buckets so faint dots are not rounded up to a visible alpha. */
  alphaBucket: 0.04,
  bucketCount: 16,
} as const;

const SAGE = 'rgba(230, 239, 229, 1)';
const GOLD = 'rgba(211, 188, 140, 1)';
const GROUP_COUNT = 5; // 0 sage-back, 1 gold-back, 2 sage-front, 3 gold-front, 4 matrix

type HeroWaveRibbon = {
  baseStart: number;
  baseEnd: number;
  amp1: number;
  amp2: number;
  freq1: number;
  freq2: number;
  speed: number;
  phase: number;
  depth: number;
  gold: boolean;
};

type HeroWaveDot = {
  ribbon: number;
  u: number;
  jitter: number;
  size: number;
  alpha: number;
  gold: boolean;
  group: number;
  pushX: number;
  pushY: number;
  lift: number;
  drawX: number;
  drawY: number;
  drawAlpha: number;
  drawSize: number;
};

type HeroMatrixDot = {
  x: number;
  y: number;
  size: number;
  alpha: number;
  pushX: number;
  pushY: number;
  lift: number;
  drawX: number;
  drawY: number;
  drawAlpha: number;
  drawSize: number;
};

type HeroPulse = {
  x: number;
  y: number;
  startedAt: number;
  active: boolean;
};

/* Five parallel diagonal sweeps (lower-left → upper-right), all sharing the same
   slope so they never cross into a mesh. Only the vertical offset, gentle
   multi-frequency undulation, and depth cue differ between them. */
const RIBBON_SEEDS: readonly HeroWaveRibbon[] = [
  { baseStart: 1.00, baseEnd: 0.58, amp1: 13, amp2: 5, freq1: 1.05, freq2: 2.15, speed: 0.30, phase: 0.0, depth: 0.16, gold: false },
  { baseStart: 0.91, baseEnd: 0.49, amp1: 15, amp2: 6, freq1: 1.25, freq2: 2.45, speed: 0.38, phase: 1.3, depth: 0.34, gold: true },
  { baseStart: 0.82, baseEnd: 0.40, amp1: 16, amp2: 6, freq1: 0.95, freq2: 2.75, speed: 0.24, phase: 2.6, depth: 0.54, gold: false },
  { baseStart: 0.73, baseEnd: 0.31, amp1: 12, amp2: 5, freq1: 1.40, freq2: 2.30, speed: 0.44, phase: 3.9, depth: 0.76, gold: false },
  { baseStart: 0.64, baseEnd: 0.22, amp1: 14, amp2: 6, freq1: 1.15, freq2: 2.60, speed: 0.34, phase: 5.1, depth: 1.0, gold: true },
];

export default function HeroWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.closest<HTMLElement>('.hero');
    const context = canvas?.getContext('2d');
    if (!canvas || !hero || !context) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let dpr = 1;
    let compact = false;
    let visible = false;
    let listenersAttached = false;
    let frame = 0;
    let lastFrameTime = 0;
    let heroRect: DOMRect | null = null;

    let dots: HeroWaveDot[] = [];
    let matrixDots: HeroMatrixDot[] = [];
    const buckets: number[][] = Array.from(
      { length: GROUP_COUNT * HERO_WAVE_CONFIG.bucketCount },
      () => [],
    );
    const activeDots: HeroWaveDot[] = [];

    let cursorX = 0;
    let cursorY = 0;
    let pointerInside = false;
    let parallaxX = 0;
    let parallaxY = 0;
    let scrollProgress = 0;
    let hoverBoost = 1;
    let targetHoverBoost = 1;
    let shimmerActive = false;
    let shimmerStartedAt = 0;
    let goldBurst = 0;

    const pulses: HeroPulse[] = Array.from({ length: 3 }, () => ({
      x: 0,
      y: 0,
      startedAt: 0,
      active: false,
    }));
    let nextPulse = 0;

    let resizeScheduled = false;
    let scrollScheduled = false;

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const lerp = (current: number, target: number, amount: number) => current + (target - current) * amount;
    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const createHaloSprite = () => {
      const size = HERO_WAVE_CONFIG.haloSize;
      const sprite = document.createElement('canvas');
      sprite.width = size;
      sprite.height = size;
      const spriteContext = sprite.getContext('2d');
      if (!spriteContext) throw new Error('Unable to create the hero wave halo sprite context.');
      const gradient = spriteContext.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, 'rgba(255, 246, 219, 0.9)');
      gradient.addColorStop(0.5, 'rgba(211, 188, 140, 0.34)');
      gradient.addColorStop(1, 'rgba(211, 188, 140, 0)');
      spriteContext.fillStyle = gradient;
      spriteContext.fillRect(0, 0, size, size);
      return sprite;
    };
    const haloSprite = createHaloSprite();

    /** Left-column readability mask: fades the wave out behind the headline. */
    const readabilityFade = (x: number) => {
      if (width <= 0) return 1;
      const t = clamp(x / (width * HERO_WAVE_CONFIG.leftFadeEnd), 0, 1);
      return lerp(HERO_WAVE_CONFIG.leftFadeFloor, 1, smoothstep(t));
    };

    /** Dot-matrix texture only lives on the right / bottom-right edges. */
    const matrixMask = (x: number, y: number) => {
      if (width <= 0 || height <= 0) return 0;
      const horizontal = clamp((x / width - HERO_WAVE_CONFIG.matrixStart) / (1 - HERO_WAVE_CONFIG.matrixStart), 0, 1);
      const vertical = clamp((y / height - 0.2) / 0.8, 0, 1);
      return smoothstep(horizontal) * (0.42 + 0.58 * smoothstep(vertical));
    };

    const rebuildDots = () => {
      const perRibbon = compact ? HERO_WAVE_CONFIG.compactDotsPerRibbon : HERO_WAVE_CONFIG.dotsPerRibbon;
      const ribbonCount = Math.min(HERO_WAVE_CONFIG.ribbonCount, RIBBON_SEEDS.length);
      const nextDots: HeroWaveDot[] = [];
      for (let ribbon = 0; ribbon < ribbonCount; ribbon += 1) {
        const seed = RIBBON_SEEDS[ribbon];
        const front = seed.depth >= 0.5;
        const sizeMin = front ? HERO_WAVE_CONFIG.frontSizeMin : HERO_WAVE_CONFIG.backSizeMin;
        const sizeMax = front ? HERO_WAVE_CONFIG.frontSizeMax : HERO_WAVE_CONFIG.backSizeMax;
        const alphaMin = front ? HERO_WAVE_CONFIG.frontAlphaMin : HERO_WAVE_CONFIG.backAlphaMin;
        const alphaMax = front ? HERO_WAVE_CONFIG.frontAlphaMax : HERO_WAVE_CONFIG.backAlphaMax;
        for (let index = 0; index < perRibbon; index += 1) {
          const gold = Math.random() < HERO_WAVE_CONFIG.goldRatio || (seed.gold && index % 3 === 0);
          nextDots.push({
            ribbon,
            u: index / (perRibbon - 1),
            jitter: (Math.random() - 0.5) * 3.2,
            size: lerp(sizeMin, sizeMax, Math.random()),
            alpha: lerp(alphaMin, alphaMax, Math.random()),
            gold,
            group: (front ? 2 : 0) + (gold ? 1 : 0),
            pushX: 0,
            pushY: 0,
            lift: 0,
            drawX: 0,
            drawY: 0,
            drawAlpha: 0,
            drawSize: 0,
          });
        }
      }
      dots = nextDots;

      if (compact) {
        matrixDots = [];
        return;
      }
      const spacing = HERO_WAVE_CONFIG.matrixSpacing;
      const nextMatrix: HeroMatrixDot[] = [];
      const columns = Math.ceil((width * (1 - HERO_WAVE_CONFIG.matrixStart)) / spacing);
      const rows = Math.ceil((height * 0.9) / spacing);
      const target = HERO_WAVE_CONFIG.matrixDots;
      const stride = Math.max(1, Math.round((columns * rows) / target));
      let counter = 0;
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          counter += 1;
          if (counter % stride !== 0) continue;
          nextMatrix.push({
            x: width * HERO_WAVE_CONFIG.matrixStart + column * spacing + spacing / 2,
            y: height * 0.06 + row * spacing + spacing / 2,
            size: 0.6 + Math.random() * 0.3,
            alpha: 0.02 + Math.random() * 0.04,
            pushX: 0,
            pushY: 0,
            lift: 0,
            drawX: 0,
            drawY: 0,
            drawAlpha: 0,
            drawSize: 0,
          });
        }
      }
      matrixDots = nextMatrix;
    };

    const ribbonPoint = (ribbon: HeroWaveRibbon, u: number, time: number, speedScale: number) => {
      const phase = ribbon.phase + time * 0.001 * ribbon.speed * speedScale;
      const amplitudeScale = HERO_WAVE_CONFIG.waveAmplitude / 28;
      const wobble = (
        Math.sin(u * ribbon.freq1 * Math.PI + phase) * ribbon.amp1
        + Math.sin(u * ribbon.freq2 * Math.PI - phase * 1.31) * ribbon.amp2
      ) * amplitudeScale;
      const baseline = (ribbon.baseStart + (ribbon.baseEnd - ribbon.baseStart) * u) * height;
      return {
        x: u * width * HERO_WAVE_CONFIG.ribbonSpread,
        y: baseline + wobble,
      };
    };

    const drawFrame = (time: number, delta: number) => {
      if (width <= 0 || height <= 0) return;
      const step = Math.min(delta, 64);
      const seconds = step / 1000;
      const ease = 1 - Math.exp(-step / 130);

      hoverBoost = lerp(hoverBoost, targetHoverBoost, ease);
      goldBurst = Math.max(0, goldBurst - seconds * 1.5);
      const speedScale = hoverBoost * (1 + goldBurst * 0.25);
      const parallaxScale = compact ? 0 : 1;

      context.clearRect(0, 0, width, height);
      activeDots.length = 0;

      /* Shimmer sweep triggered by CTA hover. */
      let shimmerProgress = -1;
      if (shimmerActive) {
        const age = (time - shimmerStartedAt) / HERO_WAVE_CONFIG.shimmerDurationMs;
        if (age >= 1) {
          shimmerActive = false;
        } else {
          shimmerProgress = age;
        }
      }

      const pulseRadius: number[] = [];
      for (let index = 0; index < pulses.length; index += 1) {
        const pulse = pulses[index];
        if (!pulse.active) {
          pulseRadius.push(-1);
          continue;
        }
        const radius = ((time - pulse.startedAt) / 1000) * HERO_WAVE_CONFIG.clickPulseSpeed;
        const maxRadius = Math.max(width, height) * HERO_WAVE_CONFIG.pulseMaxRadiusRatio;
        if (radius > maxRadius) {
          pulse.active = false;
          pulseRadius.push(-1);
          continue;
        }
        pulseRadius.push(radius);
      }

      const cursorActive = !compact && pointerInside && finePointer.matches;

      for (let index = 0; index < dots.length; index += 1) {
        const dot = dots[index];
        const ribbon = RIBBON_SEEDS[dot.ribbon];
        const layerParallax = lerp(
          HERO_WAVE_CONFIG.parallaxStrength * 0.34,
          HERO_WAVE_CONFIG.parallaxStrength,
          ribbon.depth,
        );
        const point = ribbonPoint(ribbon, dot.u, time, speedScale);
        const baseX = point.x + parallaxX * layerParallax * parallaxScale;
        const baseY = point.y + parallaxY * layerParallax * parallaxScale
          + dot.jitter
          + scrollProgress * HERO_WAVE_CONFIG.scrollShift * lerp(0.4, 1, ribbon.depth);

        let repelX = 0;
        let repelY = 0;
        let wake = 0;
        if (cursorActive) {
          const dx = baseX - cursorX;
          const dy = baseY - cursorY;
          const distance = Math.hypot(dx, dy);
          if (distance > 0.001 && distance < HERO_WAVE_CONFIG.cursorRadius) {
            const falloff = 1 - distance / HERO_WAVE_CONFIG.cursorRadius;
            const strength = falloff * falloff * HERO_WAVE_CONFIG.cursorForce;
            repelX = (dx / distance) * strength;
            repelY = (dy / distance) * strength;
            wake = falloff;
          }
        }
        dot.pushX = lerp(dot.pushX, repelX, ease);
        dot.pushY = lerp(dot.pushY, repelY, ease);

        let liftTarget = 0;
        for (let pulseIndex = 0; pulseIndex < pulses.length; pulseIndex += 1) {
          const radius = pulseRadius[pulseIndex];
          if (radius < 0) continue;
          const distance = Math.hypot(baseX - pulses[pulseIndex].x, baseY - pulses[pulseIndex].y);
          const band = Math.abs(distance - radius);
          if (band >= HERO_WAVE_CONFIG.pulseBand) continue;
          const ring = 1 - band / HERO_WAVE_CONFIG.pulseBand;
          liftTarget = Math.max(liftTarget, ring * ring);
        }
        dot.lift = lerp(dot.lift, liftTarget, ease);

        let alpha = dot.alpha * readabilityFade(baseX) * (1 + wake * (HERO_WAVE_CONFIG.wakeBoost - 1));
        if (shimmerProgress >= 0) {
          const band = Math.abs(dot.u - shimmerProgress) / HERO_WAVE_CONFIG.shimmerWidth;
          if (band < 1) alpha *= 1 + (1 - band) * 1.5;
        }
        alpha *= 1 + dot.lift * 0.9;

        dot.drawX = baseX + dot.pushX;
        dot.drawY = baseY + dot.pushY - dot.lift * HERO_WAVE_CONFIG.liftAmount;
        dot.drawAlpha = clamp(alpha, 0, 1);
        dot.drawSize = dot.size * (1 + dot.lift * 0.35 + wake * 0.2);

        const bucketIndex = dot.group * HERO_WAVE_CONFIG.bucketCount
          + Math.min(HERO_WAVE_CONFIG.bucketCount - 1, Math.floor(dot.drawAlpha / HERO_WAVE_CONFIG.alphaBucket));
        const bucket = buckets[bucketIndex];
        bucket.push(dot.drawX, dot.drawY, dot.drawSize);

        if (dot.lift > 0.03 || wake > 0.25) activeDots.push(dot);
      }

      for (let index = 0; index < matrixDots.length; index += 1) {
        const dot = matrixDots[index];
        const baseX = dot.x + parallaxX * HERO_WAVE_CONFIG.parallaxStrength * 0.34;
        const baseY = dot.y + parallaxY * HERO_WAVE_CONFIG.parallaxStrength * 0.34 + scrollProgress * 8;

        let liftTarget = 0;
        for (let pulseIndex = 0; pulseIndex < pulses.length; pulseIndex += 1) {
          const radius = pulseRadius[pulseIndex];
          if (radius < 0) continue;
          const distance = Math.hypot(baseX - pulses[pulseIndex].x, baseY - pulses[pulseIndex].y);
          const band = Math.abs(distance - radius);
          if (band >= HERO_WAVE_CONFIG.pulseBand) continue;
          const ring = 1 - band / HERO_WAVE_CONFIG.pulseBand;
          liftTarget = Math.max(liftTarget, ring * ring);
        }
        dot.lift = lerp(dot.lift, liftTarget, ease);

        const alpha = dot.alpha * matrixMask(baseX, baseY) * (1 + dot.lift * 1.2);
        dot.drawX = baseX;
        dot.drawY = baseY - dot.lift * HERO_WAVE_CONFIG.liftAmount * 0.6;
        dot.drawAlpha = clamp(alpha, 0, 1);
        dot.drawSize = dot.size * (1 + dot.lift * 0.3);

        const bucketIndex = 4 * HERO_WAVE_CONFIG.bucketCount
          + Math.min(HERO_WAVE_CONFIG.bucketCount - 1, Math.floor(dot.drawAlpha / HERO_WAVE_CONFIG.alphaBucket));
        buckets[bucketIndex].push(dot.drawX, dot.drawY, dot.drawSize);
      }

      /* Flush batched dot groups — one fill per (colour × alpha bucket). */
      for (let group = 0; group < GROUP_COUNT; group += 1) {
        const gold = group === 1 || group === 3;
        for (let bucket = 0; bucket < HERO_WAVE_CONFIG.bucketCount; bucket += 1) {
          const positions = buckets[group * HERO_WAVE_CONFIG.bucketCount + bucket];
          if (!positions.length) continue;
          context.globalAlpha = Math.min(1, (bucket + 0.5) * HERO_WAVE_CONFIG.alphaBucket);
          context.fillStyle = gold ? GOLD : SAGE;
          context.beginPath();
          for (let index = 0; index < positions.length; index += 3) {
            context.moveTo(positions[index] + positions[index + 2], positions[index + 1]);
            context.arc(positions[index], positions[index + 1], positions[index + 2], 0, Math.PI * 2);
          }
          context.fill();
          positions.length = 0;
        }
      }

      /* Pointer / pulse-active dots get a very faint halo sprite. */
      const haloSize = HERO_WAVE_CONFIG.haloSize;
      for (let index = 0; index < activeDots.length; index += 1) {
        const dot = activeDots[index];
        const intensity = Math.max(dot.lift, 0);
        if (intensity <= 0.02) continue;
        context.globalAlpha = Math.min(HERO_WAVE_CONFIG.haloAlpha, intensity * HERO_WAVE_CONFIG.haloAlpha);
        context.drawImage(
          haloSprite,
          dot.drawX - haloSize / 2,
          dot.drawY - haloSize / 2,
          haloSize,
          haloSize,
        );
      }
      context.globalAlpha = 1;

      /* Barely-visible wave front from clicks (never a thick neon ring). */
      for (let index = 0; index < pulses.length; index += 1) {
        const radius = pulseRadius[index];
        if (radius < 0) continue;
        const remaining = 1 - radius / (Math.max(width, height) * HERO_WAVE_CONFIG.pulseMaxRadiusRatio);
        context.globalAlpha = Math.max(0, remaining) * 0.05;
        context.strokeStyle = SAGE;
        context.lineWidth = 1;
        context.beginPath();
        context.arc(pulses[index].x, pulses[index].y, radius, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalAlpha = 1;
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
      if (!visible || document.hidden || reducedMotion.matches) return;
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const refreshRect = () => {
      heroRect = hero.getBoundingClientRect();
    };

    const updateScrollProgress = () => {
      if (!heroRect) refreshRect();
      if (!heroRect || heroRect.height <= 0) return;
      scrollProgress = clamp(-heroRect.top / heroRect.height, 0, 1);
    };

    const resizeCanvas = () => {
      refreshRect();
      updateScrollProgress();
      width = heroRect?.width ?? 0;
      height = heroRect?.height ?? 0;
      dpr = Math.min(window.devicePixelRatio || 1, HERO_WAVE_CONFIG.maxDpr);
      const nextCompact = width < HERO_WAVE_CONFIG.compactBreakpoint || !finePointer.matches;
      const geometryChanged = nextCompact !== compact
        || canvas.width !== Math.round(width * dpr)
        || canvas.height !== Math.round(height * dpr);
      compact = nextCompact;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (geometryChanged || dots.length === 0) rebuildDots();
    };

    const scheduleResize = () => {
      if (resizeScheduled) return;
      resizeScheduled = true;
      window.requestAnimationFrame(() => {
        resizeScheduled = false;
        resizeCanvas();
      });
    };

    const scheduleScroll = () => {
      if (scrollScheduled) return;
      scrollScheduled = true;
      window.requestAnimationFrame(() => {
        scrollScheduled = false;
        refreshRect();
        updateScrollProgress();
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!heroRect) refreshRect();
      if (!heroRect) return;
      pointerInside = true;
      const localX = clamp(event.clientX - heroRect.left, 0, heroRect.width);
      const localY = clamp(event.clientY - heroRect.top, 0, heroRect.height);
      cursorX = localX;
      cursorY = localY;
      parallaxX = (localX / heroRect.width) * 2 - 1;
      parallaxY = (localY / heroRect.height) * 2 - 1;
    };

    const onPointerLeave = () => {
      pointerInside = false;
      parallaxX = 0;
      parallaxY = 0;
      cursorX = 0;
      cursorY = 0;
    };

    const onPointerEnter = (event: PointerEvent) => {
      refreshRect();
      onPointerMove(event);
    };

    const onHeroClick = (event: MouseEvent) => {
      if (!heroRect) return;
      const target = event.target;
      if (target instanceof Element
        && target.closest('a, button, input, textarea, select, .hero-product-tag, .hero-side-note, .hero-scroll, .site-header')) {
        return;
      }
      const pulse = pulses[nextPulse];
      pulse.x = event.clientX - heroRect.left;
      pulse.y = event.clientY - heroRect.top;
      pulse.startedAt = performance.now();
      pulse.active = true;
      nextPulse = (nextPulse + 1) % pulses.length;
    };

    /* CTA hover: accelerate the flow and fire one gold shimmer sweep. */
    const ctaTargets = [
      hero.querySelector<HTMLElement>('.button-light'),
      hero.querySelector<HTMLElement>('.hero-text-link'),
      document.querySelector<HTMLElement>('.header-cta'),
    ].filter((element): element is HTMLElement => element !== null);

    const onCtaEnter = () => {
      targetHoverBoost = HERO_WAVE_CONFIG.hoverSpeedBoost;
      shimmerActive = true;
      shimmerStartedAt = performance.now();
      goldBurst = 1;
    };
    const onCtaLeave = () => {
      targetHoverBoost = 1;
    };

    const addListeners = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      window.addEventListener('resize', scheduleResize, { passive: true });
      window.addEventListener('scroll', scheduleScroll, { passive: true });
      if (finePointer.matches && !reducedMotion.matches) {
        hero.addEventListener('pointerenter', onPointerEnter, { passive: true });
        hero.addEventListener('pointermove', onPointerMove, { passive: true });
        hero.addEventListener('pointerleave', onPointerLeave, { passive: true });
        hero.addEventListener('click', onHeroClick, { passive: true });
        for (const target of ctaTargets) {
          target.addEventListener('pointerenter', onCtaEnter, { passive: true });
          target.addEventListener('pointerleave', onCtaLeave, { passive: true });
        }
      }
    };

    const removeListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener('resize', scheduleResize);
      window.removeEventListener('scroll', scheduleScroll);
      hero.removeEventListener('pointerenter', onPointerEnter);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      hero.removeEventListener('click', onHeroClick);
      for (const target of ctaTargets) {
        target.removeEventListener('pointerenter', onCtaEnter);
        target.removeEventListener('pointerleave', onCtaLeave);
      }
      onPointerLeave();
      targetHoverBoost = 1;
      hoverBoost = 1;
      shimmerActive = false;
      for (const pulse of pulses) pulse.active = false;
    };

    const syncVisibility = () => {
      const paused = !visible || document.hidden;
      hero.classList.toggle('is-hero-wave-paused', paused);
      if (paused) {
        stopAnimation();
        removeListeners();
      } else {
        refreshRect();
        updateScrollProgress();
        addListeners();
        startAnimation();
      }
    };

    const onMotionPreferenceChange = () => {
      const active = !reducedMotion.matches;
      hero.classList.toggle('has-hero-wave', active);
      if (!active) {
        stopAnimation();
        removeListeners();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
      } else {
        syncVisibility();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    }, { threshold: 0.01 });
    const onVisibilityChange = () => syncVisibility();
    const onPointerCapabilityChange = () => {
      resizeCanvas();
      if (visible && !document.hidden) {
        removeListeners();
        addListeners();
      }
    };
    const resizeObserver = new ResizeObserver(() => scheduleResize());

    resizeCanvas();
    /* Reduced motion: leave the canvas empty and keep the original wire circles. */
    hero.classList.toggle('has-hero-wave', !reducedMotion.matches);
    resizeObserver.observe(hero);
    hero.classList.add('is-hero-wave-paused');
    observer.observe(hero);
    document.addEventListener('visibilitychange', onVisibilityChange);
    finePointer.addEventListener('change', onPointerCapabilityChange);
    reducedMotion.addEventListener('change', onMotionPreferenceChange);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      finePointer.removeEventListener('change', onPointerCapabilityChange);
      reducedMotion.removeEventListener('change', onMotionPreferenceChange);
      removeListeners();
      stopAnimation();
      hero.classList.remove('has-hero-wave', 'is-hero-wave-paused');
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-wave-canvas" aria-hidden="true" />;
}
