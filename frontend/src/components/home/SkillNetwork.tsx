import { useEffect, useRef } from 'react';

const labels = ['React', 'Python', 'AI', 'UI/UX', 'Backend', 'DevOps', 'Mobile', 'Data'];

// Nodes spread evenly over a sphere; the first few carry skill labels
const nodes = Array.from({ length: 34 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 34;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996;
  return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, label: i % 4 === 1 ? labels[(i - 1) / 4] : undefined };
});

/** Decorative rotating network, drawn on a 2D canvas so it needs no 3D library. */
export default function SkillNetwork({ center = 'Your team', className = '' }: { center?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: 0, y: 0 };
    let frame = 0;
    let visible = true;

    const draw = (time: number) => {
      const size = canvas.clientWidth;
      const dpr = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const mid = size / 2;
      const spin = time / 9000 + pointer.x * 0.8;
      const pitch = pointer.y * 0.6;

      const points = nodes.map((n) => {
        const x = n.x * Math.cos(spin) - n.z * Math.sin(spin);
        const z0 = n.x * Math.sin(spin) + n.z * Math.cos(spin);
        const y = n.y * Math.cos(pitch) - z0 * Math.sin(pitch);
        const z = n.y * Math.sin(pitch) + z0 * Math.cos(pitch);
        const scale = 2.6 / (2.6 - z);
        return { x: mid + x * size * 0.29 * scale, y: mid + y * size * 0.29 * scale, z, scale, label: n.label };
      });

      points.forEach((a, i) => {
        points.slice(i + 1).forEach((b, j) => {
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance > size * 0.19) return;
          ctx.strokeStyle = `rgba(139,108,255,${0.12 + (a.z + b.z + 2) * 0.09})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          if ((i + j) % 7 === 0) {
            const t = (time / 1800 + i * 0.13) % 1;
            ctx.fillStyle = '#4fd8eb';
            ctx.fillRect(a.x + (b.x - a.x) * t - 1.5, a.y + (b.y - a.y) * t - 1.5, 3, 3);
          }
        });
      });

      const glow = ctx.createRadialGradient(mid, mid, 0, mid, mid, size * 0.2);
      glow.addColorStop(0, 'rgba(91,53,213,.95)');
      glow.addColorStop(1, 'rgba(91,53,213,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.font = '700 15px "Geist Variable", sans-serif';
      ctx.fillText(center, mid, mid);
      ctx.font = '600 12px "Geist Variable", sans-serif';
      [...points].sort((a, b) => a.z - b.z).forEach((p) => {
        ctx.globalAlpha = 0.4 + (p.z + 1) * 0.3;
        ctx.fillStyle = p.label ? '#4fd8eb' : '#b7a6ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, (p.label ? 6 : 3) * p.scale, 0, Math.PI * 2);
        ctx.fill();
        if (p.label) {
          ctx.fillStyle = '#fff';
          ctx.fillText(p.label, p.x, p.y - 17);
        }
      });
      ctx.globalAlpha = 1;
      if (!still && visible) frame = requestAnimationFrame(draw);
    };

    const move = (e: globalThis.PointerEvent) => {
      if (still || e.pointerType !== 'mouse') return;
      pointer.x = e.clientX / innerWidth - 0.5;
      pointer.y = e.clientY / innerHeight - 0.5;
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      visible = entry.isIntersecting;
      if (visible) frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    addEventListener('pointermove', move);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener('pointermove', move);
    };
  }, [center]);

  return <canvas ref={ref} aria-hidden="true" className={`mx-auto aspect-square w-full max-w-xl ${className}`} />;
}