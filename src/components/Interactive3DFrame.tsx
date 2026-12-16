import React, { useEffect, useRef, useState } from 'react';

interface Interactive3DFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  intensity?: number;
  scrollDepth?: number;
  className?: string;
  children?: React.ReactNode;
}

export function Interactive3DFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  fallbackTitle,
  fallbackSubtitle,
  intensity = 11,
  scrollDepth = 8,
  className = '',
  children,
}: Interactive3DFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0, glowX: 50, glowY: 50, hovered: false });
  const [scrollState, setScrollState] = useState({ rx: 0, ty: 0, scale: 1 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let frameId: number | null = null;

    const updateScrollTransform = () => {
      frameId = null;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const centerY = rect.top + rect.height / 2;
      // Normalized position from -1 (bottom/entering) to +1 (top/exiting)
      const progress = Math.max(-1, Math.min(1, (vh / 2 - centerY) / (vh * 0.75)));

      const rx = progress * scrollDepth;
      const ty = progress * -14;
      const scale = 1 - Math.abs(progress) * 0.035;

      setScrollState({ rx, ty, scale });
    };

    const onScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateScrollTransform);
      }
    };

    updateScrollTransform();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reducedMotion, scrollDepth]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width; // 0..1
    const ny = (e.clientY - rect.top) / rect.height; // 0..1
    const ry = (nx - 0.5) * 2 * intensity;
    const rx = -(ny - 0.5) * 2 * intensity;
    setPointerTilt({
      rx,
      ry,
      glowX: Math.round(nx * 100),
      glowY: Math.round(ny * 100),
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setPointerTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  const combinedRx = reducedMotion ? 0 : scrollState.rx + pointerTilt.rx;
  const combinedRy = reducedMotion ? 0 : pointerTilt.ry;
  const combinedTy = reducedMotion ? 0 : scrollState.ty;
  const combinedScale = reducedMotion ? 1 : pointerTilt.hovered ? 1.02 : scrollState.scale;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative group ${className}`}
      style={{ perspective: '1200px' }}
    >
      <div
        className={`relative w-full ${aspectClass} rounded-xl border border-[#2A2A32] bg-[#121215] overflow-hidden preserve-3d will-change-transform`}
        style={{
          transform: `translate3d(0, ${combinedTy.toFixed(1)}px, 0) rotateX(${combinedRx.toFixed(
            2
          )}deg) rotateY(${combinedRy.toFixed(2)}deg) scale3d(${combinedScale.toFixed(
            3
          )}, ${combinedScale.toFixed(3)}, 1)`,
          transition: pointerTilt.hovered
            ? 'transform 90ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {!imgFailed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#16161B] to-[#0B0B0C]">
            <p className="font-display font-semibold text-white">{fallbackTitle}</p>
            {fallbackSubtitle && (
              <p className="text-xs text-slate-400 mt-1">{fallbackSubtitle}</p>
            )}
          </div>
        )}

        {/* Dynamic interactive specular reflection */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: pointerTilt.hovered ? 0.45 : 0.14,
              background: `radial-gradient(circle at ${pointerTilt.glowX}% ${pointerTilt.glowY}%, rgba(217, 155, 102, 0.28), rgba(139, 180, 220, 0.12) 40%, transparent 72%)`,
            }}
          />
        )}

        {/* Architectural framing corner ticks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-[#D99B66]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-[#D99B66]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-[#8BB4DC]/60"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-[#8BB4DC]/60"
        />

        {/* Optional floating 3D foreground layer */}
        {children && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ transform: 'translateZ(36px)' }}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
