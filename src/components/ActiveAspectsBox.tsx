import { isColoredAspect, type PlanetPlacement, type PlanetaryAspect } from '../engine/planetaryAspects';
import { useSettings } from '../context/SettingsContext';

interface ActiveAspectsBoxProps {
  aspects: PlanetaryAspect[];
  natalPlacements: PlanetPlacement[];
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
  showHeader?: boolean;
}

export default function ActiveAspectsBox({
  aspects,
  natalPlacements,
  title,
  subtitle,
  emptyMessage,
  showHeader = true,
}: ActiveAspectsBoxProps) {
  const { language } = useSettings();

  const formatDate = (d: Date) => {
    if (language === 'fr') {
      const dayStr = d.getDate() === 1 ? '1er' : String(d.getDate());
      const monthStr = d.toLocaleDateString('fr-FR', { month: 'long' });
      return `${dayStr} ${monthStr} ${d.getFullYear()}`;
    }
    return d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const positiveCount = aspects.filter((a) => isColoredAspect(a) && a.polarity === 'positive').length;
  const negativeCount = aspects.filter((a) => isColoredAspect(a) && a.polarity === 'negative').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      {showHeader && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '6px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {title ?? (language === 'fr' ? 'Aspects Actifs' : 'Active Aspects')}
            </div>
            {subtitle && (
              <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '1px' }}>
                {subtitle}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '0.72rem', fontWeight: 600 }}>
            <span
              style={{
                padding: '2px 7px',
                borderRadius: '999px',
                background: 'rgba(34, 197, 94, 0.14)',
                color: '#22c55e',
                border: '1px solid rgba(34, 197, 94, 0.35)',
              }}
            >
              +{positiveCount}
            </span>
            <span
              style={{
                padding: '2px 7px',
                borderRadius: '999px',
                background: 'rgba(239, 68, 68, 0.14)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.35)',
              }}
            >
              -{negativeCount}
            </span>
          </div>
        </div>
      )}

      {aspects.length === 0 ? (
        <div
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-tertiary)',
            textAlign: 'center',
            padding: '10px 8px',
            background: 'var(--bg-secondary)',
            borderRadius: '6px',
          }}
        >
          {emptyMessage ??
            (language === 'fr'
              ? 'Aucun aspect actif sur cette période.'
              : 'No active aspects during this period.')}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {aspects.map((asp, idx) => {
            const colored = isColoredAspect(asp);
            const accentColor = colored
              ? asp.polarity === 'positive'
                ? '#22c55e'
                : '#ef4444'
              : 'var(--text-main)';
            return (
            <div
              key={`asp-row-${idx}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
                fontSize: '0.82rem',
                padding: '7px 10px',
                borderRadius: '6px',
                background: !colored || asp.isReturn
                  ? 'var(--bg-card)'
                  : asp.polarity === 'positive'
                  ? 'rgba(34, 197, 94, 0.1)'
                  : 'rgba(239, 68, 68, 0.1)',
                border: asp.isReturn
                  ? colored || asp.refPlanet === 'Sun'
                    ? asp.polarity === 'positive'
                      ? '1.5px dotted #22c55e'
                      : '1.5px dotted #ef4444'
                    : '1.5px dotted var(--border-color)'
                  : colored && asp.orb <= 3
                  ? asp.polarity === 'positive'
                    ? '1px solid rgba(34, 197, 94, 0.4)'
                    : '1px solid rgba(239, 68, 68, 0.4)'
                  : '1px solid var(--border-color)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '8px',
                  color: accentColor,
                  fontWeight: 600,
                }}
              >
                <span>
                  {asp.isReturn
                    ? language === 'fr'
                      ? asp.refPlanet === 'Sun'
                        ? 'Retour solaire'
                        : `Retour de ${natalPlacements.find((p) => p.id === asp.refPlanet)?.nameFr ?? asp.refPlanet}`
                      : asp.refPlanet === 'Sun'
                      ? 'Solar Return'
                      : `${asp.refPlanet} Return`
                    : asp.isSkyAspect
                    ? language === 'fr'
                      ? `${natalPlacements.find((p) => p.id === asp.refPlanet)?.nameFr ?? asp.refPlanet} ${
                          asp.type === 'conjunction'
                            ? 'conjonction'
                            : asp.type === 'trine'
                            ? 'trigone'
                            : asp.type === 'square'
                            ? 'carré'
                            : 'opposition'
                        } ${natalPlacements.find((p) => p.id === asp.natalPlanet)?.nameFr ?? asp.natalPlanet}`
                      : `${asp.refPlanet} ${asp.type} ${asp.natalPlanet}`
                    : language === 'fr'
                    ? `${natalPlacements.find((p) => p.id === asp.refPlanet)?.nameFr ?? asp.refPlanet} ${
                        asp.type === 'conjunction'
                          ? 'conjonction'
                          : asp.type === 'trine'
                          ? 'trigone'
                          : asp.type === 'square'
                          ? 'carré'
                          : 'opposition'
                      } ${natalPlacements.find((p) => p.id === asp.natalPlanet)?.nameFr ?? asp.natalPlanet} ${
                        asp.natalPlanet === 'Moon' || asp.natalPlanet === 'Venus' ? 'natale' : 'natal'
                      }`
                    : `${asp.refPlanet} ${asp.type} natal ${asp.natalPlanet}`}
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1px', flexShrink: 0 }}>
                  <span
                    title={language === 'fr' ? asp.labelFr : asp.label}
                    style={{ fontSize: '0.88rem', opacity: 0.95, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>
                      {asp.type === 'conjunction'
                        ? '☌'
                        : asp.type === 'trine'
                        ? '△'
                        : asp.type === 'square'
                        ? '□'
                        : '☍'}
                    </span>
                    <span style={{ fontSize: '0.76rem' }}>{asp.orb}°</span>
                  </span>
                  {asp.startDate && asp.untilDate && (
                    <span
                      style={{
                        fontSize: '0.68rem',
                        color: 'var(--text-tertiary)',
                        fontWeight: 500,
                        textAlign: 'right',
                        lineHeight: 1.3,
                        maxWidth: '150px',
                      }}
                    >
                      {`${formatDate(asp.startDate)} - ${formatDate(asp.untilDate)}`}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                {language === 'fr' ? asp.descriptionFr : asp.description}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
