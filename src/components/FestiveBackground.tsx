import { useEffect, useRef } from 'react';

interface Sparkle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  alpha: number;
  pulseSpeed: number;
  phase: number;
  hue: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const BURST_COLORS = ['#f8df95', '#f2c14e', '#ffecc2', '#f7b267', '#ffffff'];

export function FestiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setSize();

    const sparkleCount = width < 600 ? 34 : 56;
    const sparkles: Sparkle[] = Array.from({ length: sparkleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.2,
      speedY: -0.12 - Math.random() * 0.28,
      speedX: (Math.random() - 0.5) * 0.14,
      alpha: 0.18 + Math.random() * 0.55,
      pulseSpeed: 0.015 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2,
      hue: 38 + Math.random() * 14,
    }));

    const bursts: BurstParticle[] = [];
    let nextBurstAt = performance.now() + 1800;

    const spawnBurst = () => {
      const originX = width * (0.16 + Math.random() * 0.68);
      const originY = height * (0.1 + Math.random() * 0.34);
      const count = width < 600 ? 22 : 30;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = 0.7 + Math.random() * 1.9;
        bursts.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 58 + Math.random() * 34,
          size: 1.2 + Math.random() * 1.6,
          color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
        });
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of sparkles) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 88%, 74%, ${s.alpha})`;
        ctx.fill();
      }
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const s of sparkles) {
        s.phase += s.pulseSpeed;
        s.y += s.speedY;
        s.x += s.speedX;

        if (s.y < -8) {
          s.y = height + 8;
          s.x = Math.random() * width;
        }
        if (s.x < -8) s.x = width + 8;
        if (s.x > width + 8) s.x = -8;

        const twinkle = 0.55 + Math.sin(s.phase) * 0.45;
        const a = s.alpha * twinkle;

        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 3.4);
        glow.addColorStop(0, `hsla(${s.hue}, 92%, 78%, ${a})`);
        glow.addColorStop(1, `hsla(${s.hue}, 92%, 78%, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (now >= nextBurstAt) {
        spawnBurst();
        nextBurstAt = now + 3200 + Math.random() * 2600;
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const p = bursts[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.018;
        p.x += p.vx;
        p.y += p.vy;

        const fade = 1 - p.life / p.maxLife;
        ctx.globalAlpha = fade * 0.72;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.65 + fade * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animationFrameId = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', setSize);
    if (prefersReducedMotion) {
      drawStatic();
    } else {
      animationFrameId = window.requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener('resize', setSize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="festive-canvas" aria-hidden="true" />;
}
