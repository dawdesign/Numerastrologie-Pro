import { useState, useMemo } from 'react';
import {
  ZODIAC_SIGNS,
  isColoredAspect,
  type PlanetPlacement,
  type PlanetaryAspect,
  type SunSignTransitEvaluation,
} from '../engine/planetaryAspects';
import { useSettings } from '../context/SettingsContext';
import SunTransitBanner from './SunTransitBanner';

interface PlanetaryPlacementWheelProps {
  natalPlacements: PlanetPlacement[];
  referencePlacements: PlanetPlacement[];
  aspects: PlanetaryAspect[];
  referenceDate: Date;
  isReferenceToday: boolean;
  title?: string;
  subtitle?: string;
  sunTransit?: SunSignTransitEvaluation;
}

export default function PlanetaryPlacementWheel({
  natalPlacements,
  aspects,
  referenceDate,
  isReferenceToday,
  title,
  subtitle,
  sunTransit,
}: PlanetaryPlacementWheelProps) {
  const { language } = useSettings();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const cx = 220;
  const cy = 220;
  const outerR = 200;
  const signInnerR = 152;
  const planetRingR = 122;
  const aspectRingR = 96;
  const centerR = 36;

  // Convert ecliptic longitude (0° Aries) to SVG coordinates (counter-clockwise from left/9-o'clock or top)
  const getCoords = (lonDeg: number, r: number) => {
    // Place 0° Aries at 180° (9 o'clock) going counter-clockwise, or standard top-clockwise
    const rad = ((180 - lonDeg) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  // Nudge planets slightly if they are within 10° of each other so icons don't overlap
  const displayAngles = useMemo(() => {
    const sorted = [...natalPlacements].sort((a, b) => a.longitude - b.longitude);
    const map: Record<string, number> = {};
    const minSep = 11;

    for (let i = 0; i < sorted.length; i++) {
      let angle = sorted[i].longitude;
      if (i > 0) {
        const prevAngle = map[sorted[i - 1].id];
        if (angle - prevAngle < minSep) {
          angle = prevAngle + minSep;
        }
      }
      map[sorted[i].id] = angle;
    }
    return map;
  }, [natalPlacements]);

  const positiveAspects = aspects.filter((a) => isColoredAspect(a) && a.polarity === 'positive');
  const negativeAspects = aspects.filter((a) => isColoredAspect(a) && a.polarity === 'negative');

  // Map each planet to its strongest colored aspect polarity for subtle row/badge highlighting
  const planetAspectPolarity = useMemo(() => {
    const map: Record<string, 'positive' | 'negative' | 'both'> = {};
    for (const asp of aspects) {
      if (!isColoredAspect(asp)) continue;
      for (const pid of [asp.natalPlanet, asp.refPlanet]) {
        if (!map[pid]) {
          map[pid] = asp.polarity;
        } else if (map[pid] !== asp.polarity) {
          map[pid] = 'both';
        }
      }
    }
    return map;
  }, [aspects]);

  // Track planets currently experiencing a planetary return
  const planetReturnPolarity = useMemo(() => {
    const map: Record<string, 'positive' | 'negative' | 'neutral'> = {};
    for (const asp of aspects) {
      if (asp.isReturn) {
        map[asp.natalPlanet] = isColoredAspect(asp) ? asp.polarity : 'neutral';
      }
    }
    return map;
  }, [aspects]);

  const formatDegMin = (p: PlanetPlacement) => {
    const sign = language === 'fr' ? p.signNameFr : p.signName;
    const deg = String(p.degreeInSign).padStart(2, '0');
    const min = String(p.minutesInSign).padStart(2, '0');
    return `${sign} ${deg}°${min}'${p.isRetrograde ? ' ℞' : ''}`;
  };

  const refDateLabel = isReferenceToday
    ? language === 'fr'
      ? "Aujourd'hui"
      : 'Today'
    : (() => {
      const locale = language === 'fr' ? 'fr-FR' : 'en-US';
      const options: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      };
      const y = referenceDate.getFullYear();
      if (y <= 0) {
        return new Intl.DateTimeFormat(locale, options)
          .formatToParts(referenceDate)
          .map((p) => (p.type === 'year' ? String(y) : p.value))
          .join('');
      }
      return referenceDate.toLocaleDateString(locale, options);
    })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <h3
            style={{
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              fontSize: '0.95rem',
              margin: 0,
            }}
          >
            {title ?? (language === 'fr' ? 'Roue Planétaire & Aspects' : 'Planetary Placement Wheel')}
          </h3>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
            {subtitle ??
              (language === 'fr'
                ? `Positions natales (approx.) vs ${refDateLabel}`
                : `Natal positions (approx.) vs ${refDateLabel}`)}
          </div>
        </div>

        {/* Aspect Count Pills */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.78rem', fontWeight: 600 }}>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(34, 197, 94, 0.14)',
              color: '#22c55e',
              border: '1px solid rgba(34, 197, 94, 0.35)',
            }}
          >
            +{positiveAspects.length} {language === 'fr' ? 'Positifs' : 'Positive'}
          </span>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(239, 68, 68, 0.14)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.35)',
            }}
          >
            -{negativeAspects.length} {language === 'fr' ? 'Conflictuels' : 'Conflictual'}
          </span>
        </div>
      </div>

      {/* Sun-Sign General Transit Notification Box (Expansion / Restriction) */}
      {sunTransit && sunTransit.status !== 'Neutral' && (
        <SunTransitBanner evaluation={sunTransit} />
      )}

      {/* SVG Wheel */}
      <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        <svg
          viewBox="0 0 440 440"
          style={{
            width: '100%',
            maxWidth: '380px',
            height: 'auto',
            overflow: 'visible',
          }}
          aria-label={language === 'fr' ? 'Roue des placements planétaires' : 'Planetary placement wheel'}
        >
          {/* Outer & Inner Rings */}
          <circle
            cx={cx}
            cy={cy}
            r={outerR}
            fill="var(--bg-secondary)"
            stroke="var(--border-color)"
            strokeWidth="1.5"
          />
          <circle
            cx={cx}
            cy={cy}
            r={signInnerR}
            fill="var(--bg-card)"
            stroke="var(--border-color)"
            strokeWidth="1.2"
          />
          <circle
            cx={cx}
            cy={cy}
            r={aspectRingR}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="0.8"
            strokeDasharray="3 4"
            opacity={0.6}
          />

          {/* 12 Zodiac Sectors */}
          {ZODIAC_SIGNS.map((sign, idx) => {
            const startDeg = idx * 30;
            const midDeg = startDeg + 15;
            const pOuter = getCoords(startDeg, outerR);
            const pInner = getCoords(startDeg, signInnerR);
            const pAxis = getCoords(startDeg, centerR);
            const labelPos = getCoords(midDeg, (outerR + signInnerR) / 2);

            return (
              <g key={sign.name}>
                {/* Outer sector divider */}
                <line
                  x1={pInner.x}
                  y1={pInner.y}
                  x2={pOuter.x}
                  y2={pOuter.y}
                  stroke="var(--border-color)"
                  strokeWidth="1"
                />
                {/* Subtle inner spoke */}
                <line
                  x1={pAxis.x}
                  y1={pAxis.y}
                  x2={pInner.x}
                  y2={pInner.y}
                  stroke="var(--border-color)"
                  strokeWidth="0.6"
                  opacity={0.35}
                />
                {/* Zodiac Glyph */}
                <text
                  x={labelPos.x}
                  y={labelPos.y - 4}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--text-main)"
                  fontSize="15"
                  fontWeight="600"
                >
                  {sign.glyph}
                </text>
                {/* Zodiac Name */}
                <text
                  x={labelPos.x}
                  y={labelPos.y + 11}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--text-tertiary)"
                  fontSize="7.5"
                  fontWeight="600"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  {(language === 'fr' ? sign.nameFr : sign.name).slice(0, 6)}
                </text>
              </g>
            );
          })}

          {/* Aspect Lines (Green = Positive, Red = Negative for natal Venus/Mars/Jupiter/Saturn/Uranus; Neutral otherwise) */}
          {aspects.map((asp, idx) => {
            const p1 = getCoords(asp.natalLongitude, aspectRingR);
            const p2 = getCoords(asp.refLongitude, aspectRingR);
            const colored = isColoredAspect(asp);
            const strokeColor = colored
              ? asp.polarity === 'positive'
                ? '#22c55e'
                : '#ef4444'
              : 'var(--text-tertiary)';

            if (asp.type === 'conjunction') {
              return (
                <g key={`asp-${idx}`}>
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    opacity={0.9}
                  />
                  <circle
                    cx={p1.x}
                    cy={p1.y}
                    r="5"
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="1.3"
                    opacity={0.9}
                  />
                </g>
              );
            }

            return (
              <line
                key={`asp-${idx}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={strokeColor}
                strokeWidth="1.1"
                strokeDasharray={asp.type === 'square' ? '4 3' : undefined}
                opacity={0.82}
              />
            );
          })}

          {/* Natal Planet Nodes */}
          {natalPlacements.map((planet) => {
            const displayAngle = displayAngles[planet.id] ?? planet.longitude;
            const pos = getCoords(displayAngle, planetRingR);
            const polarity = planetAspectPolarity[planet.id];
            const ringColor =
              polarity === 'positive'
                ? '#22c55e'
                : polarity === 'negative'
                  ? '#ef4444'
                  : polarity === 'both'
                    ? 'var(--accent-gold)'
                    : 'var(--border-color)';

            return (
              <g key={planet.id}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="12"
                  fill="var(--bg-card)"
                  stroke={ringColor}
                  strokeWidth={polarity ? '2' : '1.2'}
                />
                <text
                  x={pos.x}
                  y={pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={planet.color}
                  fontSize="13"
                  fontWeight="700"
                >
                  {planet.symbol}
                </text>
              </g>
            );
          })}

          {/* Center Emblem */}
          <text
            x={cx}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="42"
          >
            🌍
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '10px', height: '3px', background: '#22c55e', display: 'inline-block', borderRadius: '2px' }} />
          {language === 'fr' ? 'Conjonction (0°) / Trigone (120°) — Positif' : 'Conjunction (0°) / Trine (120°) — Positive'}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <span style={{ width: '10px', height: '3px', background: '#ef4444', display: 'inline-block', borderRadius: '2px' }} />
          {language === 'fr' ? 'Carré (90°) / Opposition (180°) — Difficile' : 'Square (90°) / Opposition (180°) — Challenging'}
        </span>
      </div>

      {/* Clickable Drawer Toggle */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4px' }}>
        <button
          type="button"
          onClick={() => setIsDrawerOpen((prev) => !prev)}
          className="btn btn-primary"
          style={{
            background: 'var(--bg-secondary)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            padding: '8px 16px',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <span>{language === 'fr' ? 'Placements Planétaires' : 'Planetary Placements'}</span>
          <span
            style={{
              transform: isDrawerOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
              fontSize: '0.75rem',
            }}
          >
            ▼
          </span>
        </button>
      </div>

      {/* Expandable Drawer: Planet Placements Table + Active Aspects */}
      {isDrawerOpen && (
        <div
          className="animate-fade-in"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--spacing-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-md)',
          }}
        >
          {/* Table Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              paddingBottom: '6px',
              borderBottom: '1px solid var(--border-color)',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--text-tertiary)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            <span>{language === 'fr' ? 'CORPS / PLANÈTE' : 'BODY / POINT'}</span>
            <span>{language === 'fr' ? 'LONGITUDE' : 'LONGITUDE'}</span>
          </div>

          {/* Planet Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {natalPlacements.map((p) => {
              const polarity = planetAspectPolarity[p.id];
              const returnPolarity = planetReturnPolarity[p.id];
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    alignItems: 'center',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    background: 'var(--bg-card)',
                    border: returnPolarity
                      ? returnPolarity === 'positive'
                        ? '1.5px dotted #22c55e'
                        : returnPolarity === 'negative'
                          ? '1.5px dotted #ef4444'
                          : '1.5px dotted var(--border-color)'
                      : polarity === 'positive'
                        ? '1px solid rgba(34, 197, 94, 0.35)'
                        : polarity === 'negative'
                          ? '1px solid rgba(239, 68, 68, 0.35)'
                          : '1px solid transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--bg-secondary)',
                        color: p.color,
                        fontSize: '1rem',
                        fontWeight: 700,
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      {p.symbol}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      {language === 'fr' ? p.nameFr : p.name}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                    <span>{p.signGlyph}</span>
                    <span>{formatDegMin(p)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
