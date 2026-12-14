import React from 'react';

interface Props {
  title: string;
  subtitle: string;
}

export const ChapterBanner: React.FC<Props> = ({ title, subtitle }) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: 56,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 55,
        pointerEvents: 'none',
      }}
    >
      <div
        className="panel-ornate fade-in-up"
        style={{
          padding: '12px 36px',
          textAlign: 'center',
          background: 'rgba(11, 14, 22, 0.9)',
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: '0.18em', color: 'var(--gold)', textTransform: 'uppercase' }}>
          {subtitle}
        </div>
        <div className="font-display" style={{ fontSize: 22, color: 'var(--text-primary)', fontWeight: 700 }}>
          {title}
        </div>
      </div>
    </div>
  );
};
