import type { SunSignTransitEvaluation } from '../engine/planetaryAspects';
import { useSettings } from '../context/SettingsContext';

interface SunTransitBannerProps {
  evaluation: SunSignTransitEvaluation;
}

export default function SunTransitBanner({ evaluation }: SunTransitBannerProps) {
  const { language } = useSettings();

  if (evaluation.status === 'Neutral') return null;

  const isExpansion = evaluation.status === 'Expansion';
  const color = isExpansion ? '#22c55e' : '#ef4444';
  const bg = isExpansion ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)';
  const border = isExpansion ? '1px solid rgba(34, 197, 94, 0.45)' : '1px solid rgba(239, 68, 68, 0.45)';

  const signName = language === 'fr' ? evaluation.sign.nameFr : evaluation.sign.name;
  const elementLabel = language === 'fr' ? evaluation.sign.elementFr : evaluation.sign.element;
  const modalityLabel = language === 'fr' ? evaluation.sign.modalityFr : evaluation.sign.modality;

  return (
    <div
      style={{
        background: bg,
        border,
        borderRadius: 'var(--radius-md)',
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.86rem', color }}>
          <span>{evaluation.sign.glyph}</span>
          <span>
            {language === 'fr'
              ? `Transit Solaire (${signName}) : ${isExpansion ? 'Expansion' : 'Restriction'}`
              : `Sun Sign Transit (${signName}): ${evaluation.status}`}
          </span>
        </div>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            padding: '2px 7px',
            borderRadius: '999px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
          }}
        >
          {elementLabel} • {modalityLabel}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {evaluation.factors.map((f) => (
          <div
            key={f.planet}
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '6px',
              lineHeight: 1.35,
            }}
          >
            <span
              style={{
                color: f.category === 'Expansion' ? '#22c55e' : '#ef4444',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {f.symbol}
            </span>
            <span>{language === 'fr' ? f.summaryFr : f.summary}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
