import { CSSProperties, ReactNode } from 'react';

type AmbientBackgroundProps = {
  variant?: 'app' | 'auth';
};

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

type SkeletonBlockProps = {
  className?: string;
};

const particleCount = 26;

export function AmbientBackground({ variant = 'app' }: AmbientBackgroundProps) {
  return (
    <div className={`ambient-field ambient-field-${variant}`} aria-hidden="true">
      <span className="ambient-gradient ambient-gradient-one" />
      <span className="ambient-gradient ambient-gradient-two" />
      <span className="ambient-gradient ambient-gradient-three" />
      <span className="ambient-beam ambient-beam-one" />
      <span className="ambient-beam ambient-beam-two" />
      <span className="ambient-mesh" />
      <span className="ambient-grid" />
      <div className="particle-field">
        {Array.from({ length: particleCount }, (_, index) => (
          <span
            key={index}
            className="particle"
            style={{
              '--particle-index': index,
              '--particle-delay': `${index * 0.42}s`,
              '--particle-duration': `${8 + (index % 7)}s`,
              '--particle-left': `${8 + ((index * 19) % 84)}%`,
              '--particle-top': `${10 + ((index * 31) % 78)}%`,
            } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

export function PremiumCursor() {
  return (
    <div className="premium-cursor" aria-hidden="true">
      <span className="premium-cursor-ring" />
      <span className="premium-cursor-core" />
    </div>
  );
}

export function RevealText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`reveal-text ${className}`} aria-label={text}>
      {Array.from(text).map((char, index) => (
        <span
          key={`${char}-${index}`}
          aria-hidden="true"
          style={{ '--char-delay': `${index * 18}ms` } as CSSProperties}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="page-hero">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="page-title">
          <RevealText text={title} />
        </h2>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function SkeletonBlock({ className = '' }: SkeletonBlockProps) {
  return <div className={`skeleton-block ${className}`} />;
}
