import { useEffect, type CSSProperties } from 'react';

export const motionDelay = (index: number, step = 70): CSSProperties => ({
  '--stagger-delay': `${index * step}ms`,
} as CSSProperties);

export function usePremiumInteractions() {
  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    root.classList.toggle('premium-pointer-enabled', !reduceMotion && !coarsePointer);

    const interactiveSelector = [
      '.btn-primary',
      '.btn-secondary',
      '.magnetic-target',
      '.cinematic-nav-item',
      '.icon-button',
    ].join(',');
    const tiltSelector = [
      '.premium-card',
      '.auth-card',
      '.modal-panel',
      '.notification-panel',
      '.service-pill',
    ].join(',');

    let cursorFrame = 0;
    let cursorX = -9999;
    let cursorY = -9999;

    // Shared motion system: cursor spotlight, magnetic controls, card tilt,
    // ripple feedback, and scroll-fed parallax variables. CSS consumes these
    // custom properties so animations stay GPU-friendly.
    const setCursor = (event: PointerEvent) => {
      cursorX = event.clientX;
      cursorY = event.clientY;

      if (cursorFrame) return;
      cursorFrame = window.requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', `${cursorX}px`);
        root.style.setProperty('--cursor-y', `${cursorY}px`);
        root.style.setProperty('--spotlight-x', `${cursorX}px`);
        root.style.setProperty('--spotlight-y', `${cursorY}px`);
        cursorFrame = 0;
      });
    };

    const setMagnet = (event: PointerEvent) => {
      if (reduceMotion || coarsePointer) return;

      const target = (event.target as Element | null)?.closest(interactiveSelector) as HTMLElement | null;
      document.querySelectorAll<HTMLElement>('[data-magnetic-active="true"]').forEach(element => {
        if (element !== target) {
          element.style.removeProperty('--magnet-x');
          element.style.removeProperty('--magnet-y');
          element.removeAttribute('data-magnetic-active');
        }
      });

      if (!target) {
        root.classList.remove('cursor-engaged');
        return;
      }

      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.16;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.22;
      target.style.setProperty('--magnet-x', `${x}px`);
      target.style.setProperty('--magnet-y', `${y}px`);
      target.setAttribute('data-magnetic-active', 'true');
      root.classList.add('cursor-engaged');
    };

    const setTilt = (event: PointerEvent) => {
      if (reduceMotion || coarsePointer) return;

      const target = (event.target as Element | null)?.closest(tiltSelector) as HTMLElement | null;
      document.querySelectorAll<HTMLElement>('[data-tilt-active="true"]').forEach(element => {
        if (element !== target) {
          element.style.removeProperty('--tilt-x');
          element.style.removeProperty('--tilt-y');
          element.style.removeProperty('--glow-x');
          element.style.removeProperty('--glow-y');
          element.removeAttribute('data-tilt-active');
        }
      });

      if (!target) return;

      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      target.style.setProperty('--tilt-x', `${(0.5 - y) * 4.5}deg`);
      target.style.setProperty('--tilt-y', `${(x - 0.5) * 5.5}deg`);
      target.style.setProperty('--glow-x', `${x * 100}%`);
      target.style.setProperty('--glow-y', `${y * 100}%`);
      target.setAttribute('data-tilt-active', 'true');
    };

    const releaseMagnet = () => {
      root.classList.remove('cursor-engaged');
      document.querySelectorAll<HTMLElement>('[data-magnetic-active="true"]').forEach(element => {
        element.style.removeProperty('--magnet-x');
        element.style.removeProperty('--magnet-y');
        element.removeAttribute('data-magnetic-active');
      });
      document.querySelectorAll<HTMLElement>('[data-tilt-active="true"]').forEach(element => {
        element.style.removeProperty('--tilt-x');
        element.style.removeProperty('--tilt-y');
        element.style.removeProperty('--glow-x');
        element.style.removeProperty('--glow-y');
        element.removeAttribute('data-tilt-active');
      });
    };

    const ripple = (event: PointerEvent) => {
      const target = (event.target as Element | null)?.closest('button, .btn-primary, .btn-secondary') as HTMLElement | null;
      if (!target || target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') return;

      const rect = target.getBoundingClientRect();
      const ink = document.createElement('span');
      const size = Math.max(rect.width, rect.height) * 1.25;
      ink.className = 'ripple-ink';
      ink.style.width = `${size}px`;
      ink.style.height = `${size}px`;
      ink.style.left = `${event.clientX - rect.left - size / 2}px`;
      ink.style.top = `${event.clientY - rect.top - size / 2}px`;
      target.appendChild(ink);
      window.setTimeout(() => ink.remove(), 700);
    };

    const setScrollMotion = () => {
      const content = document.querySelector('.cinematic-content') as HTMLElement | null;
      const scrollY = content?.scrollTop ?? window.scrollY;
      const limited = Math.min(scrollY, 900);
      root.style.setProperty('--scroll-y', `${scrollY}px`);
      root.style.setProperty('--parallax-y', `${limited * -0.025}px`);
      root.style.setProperty('--parallax-soft-y', `${limited * -0.012}px`);
    };

    window.addEventListener('pointermove', setCursor, { passive: true });
    window.addEventListener('pointermove', setMagnet, { passive: true });
    window.addEventListener('pointermove', setTilt, { passive: true });
    window.addEventListener('pointerdown', ripple, { passive: true });
    window.addEventListener('pointerleave', releaseMagnet, { passive: true });
    window.addEventListener('scroll', setScrollMotion, { passive: true });
    document.addEventListener('scroll', setScrollMotion, { passive: true, capture: true });
    setScrollMotion();

    return () => {
      window.removeEventListener('pointermove', setCursor);
      window.removeEventListener('pointermove', setMagnet);
      window.removeEventListener('pointermove', setTilt);
      window.removeEventListener('pointerdown', ripple);
      window.removeEventListener('pointerleave', releaseMagnet);
      window.removeEventListener('scroll', setScrollMotion);
      document.removeEventListener('scroll', setScrollMotion, true);
      if (cursorFrame) window.cancelAnimationFrame(cursorFrame);
      releaseMagnet();
      root.classList.remove('premium-pointer-enabled');
    };
  }, []);
}
