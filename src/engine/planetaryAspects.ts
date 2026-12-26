// planetaryAspects.ts - Approximate natal planetary longitudes & synastry/transit aspects

export type PlanetId =
  | 'Sun'
  | 'Moon'
  | 'Mercury'
  | 'Venus'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn'
  | 'Uranus'
  | 'Neptune'
  | 'Pluto';

export interface PlanetPlacement {
  id: PlanetId;
  name: string;
  nameFr: string;
  symbol: string;
  color: string;
  longitude: number; // 0..360 ecliptic longitude
  signIndex: number; // 0..11 (Aries..Pisces)
  signName: string;
  signNameFr: string;
  signGlyph: string;
  degreeInSign: number; // 0..29
  minutesInSign: number; // 0..59
  isRetrograde: boolean;
}

export type AspectType = 'conjunction' | 'opposition' | 'square' | 'trine';

export interface PlanetaryAspect {
  type: AspectType;
  polarity: 'positive' | 'negative';
  targetAngle: number; // 0, 90, 120, 180
  orb: number;
  natalPlanet: PlanetId;
  refPlanet: PlanetId;
  natalLongitude: number;
  refLongitude: number;
  label: string;
  labelFr: string;
  description: string;
  descriptionFr: string;
  startDate?: Date;
  untilDate?: Date;
  durationDays?: number;
  isReturn?: boolean;
  isSkyAspect?: boolean;
}

export const ZODIAC_SIGNS = [
  { name: 'Aries', nameFr: 'Bélier', glyph: '♈' },
  { name: 'Taurus', nameFr: 'Taureau', glyph: '♉' },
  { name: 'Gemini', nameFr: 'Gémeaux', glyph: '♊' },
  { name: 'Cancer', nameFr: 'Cancer', glyph: '♋' },
  { name: 'Leo', nameFr: 'Lion', glyph: '♌' },
  { name: 'Virgo', nameFr: 'Vierge', glyph: '♍' },
  { name: 'Libra', nameFr: 'Balance', glyph: '♎' },
  { name: 'Scorpio', nameFr: 'Scorpion', glyph: '♏' },
  { name: 'Sagittarius', nameFr: 'Sagittaire', glyph: '♐' },
  { name: 'Capricorn', nameFr: 'Capricorne', glyph: '♑' },
  { name: 'Aquarius', nameFr: 'Verseau', glyph: '♒' },
  { name: 'Pisces', nameFr: 'Poissons', glyph: '♓' },
];

const PLANET_META: Record<
  PlanetId,
  { name: string; nameFr: string; symbol: string; color: string }
> = {
  Sun: { name: 'Sun', nameFr: 'Soleil', symbol: '☉', color: '#f59e0b' },
  Moon: { name: 'Moon', nameFr: 'Lune', symbol: '☽', color: '#cbd5e1' },
  Mercury: { name: 'Mercury', nameFr: 'Mercure', symbol: '☿', color: '#94a3b8' },
  Venus: { name: 'Venus', nameFr: 'Vénus', symbol: '♀\uFE0E', color: '#eab308' },
  Mars: { name: 'Mars', nameFr: 'Mars', symbol: '♂\uFE0E', color: '#ef4444' },
  Jupiter: { name: 'Jupiter', nameFr: 'Jupiter', symbol: '♃', color: '#f97316' },
  Saturn: { name: 'Saturn', nameFr: 'Saturne', symbol: '♄', color: '#d97706' },
  Uranus: { name: 'Uranus', nameFr: 'Uranus', symbol: '♅', color: '#06b6d4' },
  Neptune: { name: 'Neptune', nameFr: 'Neptune', symbol: '♆', color: '#3b82f6' },
  Pluto: { name: 'Pluto', nameFr: 'Pluton', symbol: '♇', color: '#a855f7' },
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

/** Days since Schlyter's epoch (1999-12-31 00:00 UTC, JD 2451543.5) */
function toJulianDaysJ2000(date: Date, useExactTime = false): number {
  const epoch = Date.UTC(1999, 11, 31, 0, 0, 0);
  if (useExactTime) {
    return (date.getTime() - epoch) / 86400000;
  }
  const utcNoon = new Date(Date.UTC(2000, 0, 1, 12, 0, 0));
  utcNoon.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  return (utcNoon.getTime() - epoch) / 86400000;
}

/** Solve Kepler's equation M = E - e*sin(E) */
function solveKepler(Mdeg: number, e: number): number {
  const M = normalizeDeg(Mdeg) * DEG2RAD;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let i = 0; i < 6; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-7) break;
  }
  return E;
}

interface OrbitalElements {
  N: number; dN: number; // Longitude of ascending node
  i: number; di: number; // Inclination
  w: number; dw: number; // Argument of perihelion
  a: number;             // Semi-major axis (AU)
  e: number; de: number; // Eccentricity
  M: number; dM: number; // Mean anomaly
}

const ELEMENTS: Record<Exclude<PlanetId, 'Sun' | 'Moon' | 'Pluto'>, OrbitalElements> = {
  Mercury: { N: 48.3313, dN: 3.24587e-5, i: 7.0047, di: 5.00e-8, w: 29.1241, dw: 1.01444e-5, a: 0.387098, e: 0.205635, de: 5.59e-10, M: 168.6562, dM: 4.0923344368 },
  Venus: { N: 76.6799, dN: 2.46590e-5, i: 3.3946, di: 2.75e-8, w: 54.8910, dw: 1.38374e-5, a: 0.723330, e: 0.006773, de: -1.302e-9, M: 48.0052, dM: 1.6021302244 },
  Mars: { N: 49.5574, dN: 2.11081e-5, i: 1.8497, di: -1.78e-8, w: 286.5016, dw: 2.92961e-5, a: 1.523688, e: 0.093405, de: 2.516e-9, M: 18.6021, dM: 0.5240207766 },
  Jupiter: { N: 100.4542, dN: 2.76854e-5, i: 1.3030, di: -1.557e-7, w: 273.8777, dw: 1.64505e-5, a: 5.20256, e: 0.048498, de: 4.469e-9, M: 19.8950, dM: 0.0830853001 },
  Saturn: { N: 113.6634, dN: 2.38980e-5, i: 2.4886, di: -1.081e-7, w: 339.3939, dw: 2.97661e-5, a: 9.55475, e: 0.055546, de: -9.499e-9, M: 316.9670, dM: 0.0334442282 },
  Uranus: { N: 74.0005, dN: 1.3978e-5, i: 0.7733, di: 1.9e-8, w: 96.6612, dw: 3.0565e-5, a: 19.18171, e: 0.047318, de: 7.45e-9, M: 142.5905, dM: 0.011725806 },
  Neptune: { N: 131.7806, dN: 3.0173e-5, i: 1.7700, di: -2.55e-7, w: 272.8461, dw: -6.027e-6, a: 30.05826, e: 0.008606, de: 2.15e-9, M: 260.2471, dM: 0.005995147 },
};

function sunHeliocentricEarth(d: number): { xs: number; ys: number; sunLon: number } {
  const w = 282.9404 + 4.70935e-5 * d;
  const e = 0.016709 - 1.151e-9 * d;
  const M = normalizeDeg(356.0470 + 0.9856002585 * d);
  const E = solveKepler(M, e);
  const xv = Math.cos(E) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) * RAD2DEG;
  const r = Math.sqrt(xv * xv + yv * yv);
  const sunLon = normalizeDeg(v + w);
  const xs = r * Math.cos(sunLon * DEG2RAD);
  const ys = r * Math.sin(sunLon * DEG2RAD);
  return { xs, ys, sunLon };
}

function moonLongitude(d: number): number {
  const N = normalizeDeg(125.1228 - 0.0529538083 * d);
  const i = 5.1454;
  const w = normalizeDeg(318.0634 + 0.1643573223 * d);
  const a = 60.2666;
  const e = 0.054900;
  const M = normalizeDeg(115.3654 + 13.0649929509 * d);
  const E = solveKepler(M, e);
  const xv = a * (Math.cos(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) * RAD2DEG;
  const r = Math.sqrt(xv * xv + yv * yv);

  const Nrad = N * DEG2RAD;
  const vwRad = (v + w) * DEG2RAD;
  const irad = i * DEG2RAD;

  const xh = r * (Math.cos(Nrad) * Math.cos(vwRad) - Math.sin(Nrad) * Math.sin(vwRad) * Math.cos(irad));
  const yh = r * (Math.sin(Nrad) * Math.cos(vwRad) + Math.cos(Nrad) * Math.sin(vwRad) * Math.cos(irad));
  return normalizeDeg(Math.atan2(yh, xh) * RAD2DEG);
}

function plutoLongitude(d: number, xs: number, ys: number): number {
  // Approximate analytical formula for Pluto (valid ~1900-2100)
  const S = normalizeDeg(50.03 + 0.033459652 * d);
  const P = normalizeDeg(238.95 + 0.003968789 * d);
  const lonHelio =
    238.9508 +
    0.00400703 * d -
    19.799 * Math.sin(P * DEG2RAD) +
    19.848 * Math.cos(P * DEG2RAD) +
    0.897 * Math.sin(2 * P * DEG2RAD) -
    4.956 * Math.cos(2 * P * DEG2RAD) +
    0.610 * Math.sin(3 * P * DEG2RAD) +
    1.211 * Math.cos(3 * P * DEG2RAD) -
    0.341 * Math.sin(4 * P * DEG2RAD) -
    0.190 * Math.cos(4 * P * DEG2RAD) +
    0.128 * Math.sin(5 * P * DEG2RAD) -
    0.034 * Math.cos(5 * P * DEG2RAD) -
    0.038 * Math.sin(6 * P * DEG2RAD) +
    0.031 * Math.cos(6 * P * DEG2RAD) +
    0.020 * Math.sin((S - P) * DEG2RAD) -
    0.010 * Math.cos((S - P) * DEG2RAD);
  const r =
    40.72 +
    6.68 * Math.sin(P * DEG2RAD) +
    6.90 * Math.cos(P * DEG2RAD) -
    1.18 * Math.sin(2 * P * DEG2RAD) -
    0.03 * Math.cos(2 * P * DEG2RAD) +
    0.15 * Math.sin(3 * P * DEG2RAD) -
    0.14 * Math.cos(3 * P * DEG2RAD);
  const xh = r * Math.cos(lonHelio * DEG2RAD);
  const yh = r * Math.sin(lonHelio * DEG2RAD);
  return normalizeDeg(Math.atan2(yh + ys, xh + xs) * RAD2DEG);
}

function planetGeocentricLongitude(
  id: Exclude<PlanetId, 'Sun' | 'Moon' | 'Pluto'>,
  d: number,
  xs: number,
  ys: number
): number {
  const el = ELEMENTS[id];
  const N = normalizeDeg(el.N + el.dN * d) * DEG2RAD;
  const i = (el.i + el.di * d) * DEG2RAD;
  const w = normalizeDeg(el.w + el.dw * d);
  const e = el.e + el.de * d;
  const M = normalizeDeg(el.M + el.dM * d);
  const E = solveKepler(M, e);
  const xv = el.a * (Math.cos(E) - e);
  const yv = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv) * RAD2DEG;
  const r = Math.sqrt(xv * xv + yv * yv);

  const vwRad = (v + w) * DEG2RAD;
  const xh = r * (Math.cos(N) * Math.cos(vwRad) - Math.sin(N) * Math.sin(vwRad) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(vwRad) + Math.cos(N) * Math.sin(vwRad) * Math.cos(i));

  const xg = xh + xs;
  const yg = yh + ys;
  return normalizeDeg(Math.atan2(yg, xg) * RAD2DEG);
}

function getAllLongitudesForDay(d: number): Record<PlanetId, number> {
  const { xs, ys, sunLon } = sunHeliocentricEarth(d);
  return {
    Sun: sunLon,
    Moon: moonLongitude(d),
    Mercury: planetGeocentricLongitude('Mercury', d, xs, ys),
    Venus: planetGeocentricLongitude('Venus', d, xs, ys),
    Mars: planetGeocentricLongitude('Mars', d, xs, ys),
    Jupiter: planetGeocentricLongitude('Jupiter', d, xs, ys),
    Saturn: planetGeocentricLongitude('Saturn', d, xs, ys),
    Uranus: planetGeocentricLongitude('Uranus', d, xs, ys),
    Neptune: planetGeocentricLongitude('Neptune', d, xs, ys),
    Pluto: plutoLongitude(d, xs, ys),
  };
}

export function calculatePlanetaryPlacements(date: Date, useExactTime = false): PlanetPlacement[] {
  const d = toJulianDaysJ2000(date, useExactTime);
  const today = getAllLongitudesForDay(d);
  const tomorrow = getAllLongitudesForDay(d + 1);

  const order: PlanetId[] = [
    'Sun',
    'Moon',
    'Mercury',
    'Venus',
    'Mars',
    'Jupiter',
    'Saturn',
    'Uranus',
    'Neptune',
    'Pluto',
  ];

  return order.map((id) => {
    const lon = today[id];
    const nextLon = tomorrow[id];
    let diff = nextLon - lon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const isRetrograde = id !== 'Sun' && id !== 'Moon' && diff < 0;

    const signIndex = Math.floor(lon / 30) % 12;
    const sign = ZODIAC_SIGNS[signIndex];
    const degTotal = lon - signIndex * 30;
    const degreeInSign = Math.floor(degTotal);
    const minutesInSign = Math.floor((degTotal - degreeInSign) * 60);
    const meta = PLANET_META[id];

    return {
      id,
      name: meta.name,
      nameFr: meta.nameFr,
      symbol: meta.symbol,
      color: meta.color,
      longitude: lon,
      signIndex,
      signName: sign.name,
      signNameFr: sign.nameFr,
      signGlyph: sign.glyph,
      degreeInSign,
      minutesInSign,
      isRetrograde,
    };
  });
}

function angularDistance(a: number, b: number): number {
  let diff = Math.abs(a - b) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff;
}

// Lookup key: `${refPlanet}:${type}:${natalPlanet}` -> { en, fr }
const TRANSIT_DESCRIPTIONS: Record<string, { en: string; fr: string }> = {
  // 0. SOLAR RETURN
  'Sun:conjunction:Sun': { en: 'Annual solar return: renewal, vitality, new personal year.', fr: 'Révolution solaire annuelle : renouveau, vitalité, nouvelle année personnelle.' },

  // 1. JUPITER — POSITIVE
  'Jupiter:conjunction:Sun': { en: 'Confidence, recognition, success, expansion.', fr: 'Confiance, reconnaissance, succès, expansion.' },
  'Jupiter:trine:Sun': { en: 'Personal growth, optimism, opportunities.', fr: 'Croissance personnelle, optimisme, opportunités.' },
  'Jupiter:conjunction:Moon': { en: 'Emotional fulfilment, happiness, family growth.', fr: 'Épanouissement émotionnel, bonheur, croissance familiale.' },
  'Jupiter:trine:Moon': { en: 'Emotional well-being, popularity, generosity.', fr: 'Bien-être émotionnel, popularité, générosité.' },
  'Jupiter:conjunction:Venus': { en: 'Romance, attraction, pleasure, financial opportunities.', fr: 'Romance, attirance, plaisir, opportunités financières.' },
  'Jupiter:trine:Venus': { en: 'Love, social success, abundance.', fr: 'Amour, succès social, abondance.' },
  'Jupiter:conjunction:Mars': { en: 'Ambition, courage, increased motivation.', fr: 'Ambition, courage, motivation accrue.' },
  'Jupiter:trine:Mars': { en: 'Success through action, energy, achievement.', fr: "Succès par l'action, énergie, accomplissement." },
  'Jupiter:conjunction:Mercury': { en: 'Intellectual expansion, learning, good news.', fr: 'Expansion intellectuelle, apprentissage, bonnes nouvelles.' },
  'Jupiter:trine:Mercury': { en: 'Communication, studies, negotiations.', fr: 'Communication, études, négociations.' },
  'Jupiter:conjunction:Jupiter': { en: 'New 12-year cycle, growth, opportunities.', fr: 'Nouveau cycle de 12 ans, croissance, opportunités.' },
  'Jupiter:conjunction:Saturn': { en: 'Structural growth, long-term achievement.', fr: 'Croissance structurelle, réussite à long terme.' },

  // 1. JUPITER — CHALLENGING
  'Jupiter:square:Sun': { en: 'Overconfidence, excessive ambition.', fr: 'Excès de confiance, ambition démesurée.' },
  'Jupiter:opposition:Sun': { en: 'Conflicting goals, exaggerated ego.', fr: 'Objectifs contradictoires, ego exagéré.' },
  'Jupiter:square:Moon': { en: 'Emotional excess, overindulgence.', fr: 'Excès émotionnels, laisser-aller.' },
  'Jupiter:opposition:Moon': { en: 'Conflicting emotional needs.', fr: 'Besoins émotionnels contradictoires.' },
  'Jupiter:square:Venus': { en: 'Overspending, relationship excess.', fr: 'Dépenses excessives, excès relationnels.' },
  'Jupiter:opposition:Venus': { en: 'Excessive expectations in love.', fr: 'Attentes excessives en amour.' },
  'Jupiter:square:Mars': { en: 'Impulsiveness, unnecessary risks.', fr: 'Impulsivité, risques inutiles.' },
  'Jupiter:opposition:Mars': { en: 'Conflicts, excessive competitiveness.', fr: 'Conflits, compétitivité excessive.' },
  'Jupiter:square:Saturn': { en: 'Expansion blocked by restrictions.', fr: 'Expansion freinée par des restrictions.' },
  'Jupiter:opposition:Saturn': { en: 'Conflict between growth and responsibility.', fr: 'Conflit entre croissance et responsabilité.' },

  // 2. VENUS — POSITIVE
  'Venus:conjunction:Sun': { en: 'Charm, popularity, affection.', fr: 'Charme, popularité, affection.' },
  'Venus:trine:Sun': { en: 'Social harmony, recognition.', fr: 'Harmonie sociale, reconnaissance.' },
  'Venus:conjunction:Moon': { en: 'Romance, emotional comfort.', fr: 'Romance, réconfort émotionnel.' },
  'Venus:trine:Moon': { en: 'Happiness, affection.', fr: 'Bonheur, affection.' },
  'Venus:conjunction:Venus': { en: 'Romantic renewal, attraction.', fr: 'Renouveau romantique, attirance.' },
  'Venus:trine:Venus': { en: 'Love, harmony, social opportunities.', fr: 'Amour, harmonie, opportunités sociales.' },
  'Venus:conjunction:Mars': { en: 'Passion, sexual attraction, chemistry.', fr: 'Passion, attirance sexuelle, alchimie.' },
  'Venus:trine:Mars': { en: 'Romantic and sexual harmony.', fr: 'Harmonie romantique et sexuelle.' },
  'Venus:conjunction:Jupiter': { en: 'Luck in love, pleasure, abundance.', fr: 'Chance en amour, plaisir, abondance.' },
  'Venus:trine:Jupiter': { en: 'Happiness, generosity, social success.', fr: 'Bonheur, générosité, succès social.' },
  'Venus:conjunction:Mercury': { en: 'Romantic communication, diplomacy.', fr: 'Communication romantique, diplomatie.' },

  // 2. VENUS — CHALLENGING
  'Venus:square:Sun': { en: 'Conflicting desires, vanity.', fr: 'Désirs contradictoires, vanité.' },
  'Venus:opposition:Sun': { en: 'Relationship disagreements.', fr: 'Désaccords relationnels.' },
  'Venus:square:Moon': { en: 'Emotional and romantic incompatibility.', fr: 'Incompatibilité émotionnelle et romantique.' },
  'Venus:opposition:Moon': { en: 'Conflicting emotional needs.', fr: 'Besoins émotionnels contradictoires.' },
  'Venus:square:Venus': { en: 'Relationship tension, conflicting values.', fr: 'Tensions relationnelles, valeurs divergentes.' },
  'Venus:opposition:Venus': { en: 'Different expectations in love.', fr: 'Attentes différentes en amour.' },
  'Venus:square:Mars': { en: 'Sexual frustration, arguments.', fr: 'Frustration sexuelle, disputes.' },
  'Venus:opposition:Mars': { en: 'Passion mixed with conflict.', fr: 'Passion mêlée de conflits.' },
  'Venus:square:Saturn': { en: 'Rejection, loneliness, emotional distance.', fr: 'Rejet, solitude, distance émotionnelle.' },
  'Venus:opposition:Saturn': { en: 'Relationship obstacles, separation.', fr: 'Obstacles relationnels, séparation.' },
  'Venus:square:Pluto': { en: 'Jealousy, possessiveness.', fr: 'Jalousie, possessivité.' },
  'Venus:opposition:Pluto': { en: 'Power struggles, obsession.', fr: 'Luttes de pouvoir, obsession.' },

  // 3. MARS — POSITIVE
  'Mars:conjunction:Sun': { en: 'Drive, courage, determination.', fr: 'Élan, courage, détermination.' },
  'Mars:trine:Sun': { en: 'Energy, achievement.', fr: 'Énergie, accomplissement.' },
  'Mars:conjunction:Moon': { en: 'Emotional courage, assertiveness.', fr: 'Courage émotionnel, assurance.' },
  'Mars:trine:Moon': { en: 'Decisiveness, emotional confidence.', fr: 'Esprit de décision, confiance émotionnelle.' },
  'Mars:conjunction:Mars': { en: 'Competitive energy, initiative.', fr: 'Énergie compétitive, initiative.' },
  'Mars:trine:Mars': { en: 'Productivity, determination.', fr: 'Productivité, détermination.' },
  'Mars:conjunction:Jupiter': { en: 'Ambition, enthusiasm.', fr: 'Ambition, enthousiasme.' },
  'Mars:trine:Jupiter': { en: 'Success through action.', fr: "Succès par l'action." },
  'Mars:conjunction:Mercury': { en: 'Assertive communication.', fr: 'Communication affirmée.' },
  'Mars:trine:Mercury': { en: 'Mental sharpness, quick decisions.', fr: "Vivacité d'esprit, décisions rapides." },
  'Mars:conjunction:Saturn': { en: 'Discipline, controlled effort.', fr: 'Discipline, effort maîtrisé.' },
  'Mars:trine:Saturn': { en: 'Endurance, perseverance.', fr: 'Endurance, persévérance.' },

  // 3. MARS — CHALLENGING
  'Mars:square:Sun': { en: 'Conflicts, frustration.', fr: 'Conflits, frustration.' },
  'Mars:opposition:Sun': { en: 'Competition, confrontation.', fr: 'Compétition, confrontation.' },
  'Mars:square:Moon': { en: 'Emotional tension, irritability.', fr: 'Tension émotionnelle, irritabilité.' },
  'Mars:opposition:Moon': { en: 'Domestic or emotional conflict.', fr: 'Conflit domestique ou émotionnel.' },
  'Mars:square:Venus': { en: 'Relationship tension.', fr: 'Tension relationnelle.' },
  'Mars:opposition:Venus': { en: 'Passion mixed with disagreements.', fr: 'Passion mêlée de désaccords.' },
  'Mars:square:Mars': { en: 'Arguments, aggression.', fr: 'Disputes, agressivité.' },
  'Mars:opposition:Mars': { en: 'Rivalry, confrontation.', fr: 'Rivalité, confrontation.' },
  'Mars:square:Saturn': { en: 'Blockages, frustration.', fr: 'Blocages, frustration.' },
  'Mars:opposition:Saturn': { en: 'Conflict with authority, delays.', fr: "Conflit avec l'autorité, retards." },
  'Mars:square:Pluto': { en: 'Power struggles, aggression.', fr: 'Luttes de pouvoir, agressivité.' },
  'Mars:opposition:Pluto': { en: 'Intense confrontations.', fr: 'Confrontations intenses.' },

  // 4. SATURN — POSITIVE
  'Saturn:conjunction:Sun': { en: 'Maturity, responsibility, consolidation.', fr: 'Maturité, responsabilité, consolidation.' },
  'Saturn:trine:Sun': { en: 'Stability, lasting achievements.', fr: 'Stabilité, réussites durables.' },
  'Saturn:conjunction:Moon': { en: 'Emotional maturity, responsibility.', fr: 'Maturité émotionnelle, responsabilité.' },
  'Saturn:trine:Moon': { en: 'Emotional stability.', fr: 'Stabilité émotionnelle.' },
  'Saturn:conjunction:Venus': { en: 'Commitment, serious relationships.', fr: 'Engagement, relations sérieuses.' },
  'Saturn:trine:Venus': { en: 'Loyalty, lasting relationships.', fr: 'Loyauté, relations durables.' },
  'Saturn:conjunction:Mars': { en: 'Discipline, controlled ambition.', fr: 'Discipline, ambition maîtrisée.' },
  'Saturn:trine:Mars': { en: 'Endurance, sustained achievement.', fr: 'Endurance, accomplissement soutenu.' },
  'Saturn:conjunction:Saturn': { en: 'Saturn return, major life restructuring.', fr: 'Retour de Saturne, restructuration majeure de vie.' },
  'Saturn:trine:Saturn': { en: 'Stability, consolidation.', fr: 'Stabilité, consolidation.' },

  // 4. SATURN — CHALLENGING
  'Saturn:square:Sun': { en: 'Obstacles, pressure, loss of confidence.', fr: 'Obstacles, pression, perte de confiance.' },
  'Saturn:opposition:Sun': { en: 'Authority conflicts, relationship challenges.', fr: "Conflits d'autorité, défis relationnels." },
  'Saturn:square:Moon': { en: 'Emotional isolation, loneliness.', fr: 'Isolement émotionnel, solitude.' },
  'Saturn:opposition:Moon': { en: 'Emotional distance, responsibilities.', fr: 'Distance émotionnelle, responsabilités.' },
  'Saturn:square:Venus': { en: 'Romantic difficulties, rejection.', fr: 'Difficultés amoureuses, rejet.' },
  'Saturn:opposition:Venus': { en: 'Separation, relationship tests.', fr: 'Séparation, épreuves relationnelles.' },
  'Saturn:square:Mars': { en: 'Delays, frustration, blocked action.', fr: 'Retards, frustration, action bloquée.' },
  'Saturn:opposition:Mars': { en: 'Conflict, restrictions.', fr: 'Conflits, restrictions.' },
  'Saturn:square:Jupiter': { en: 'Limitations, missed opportunities.', fr: 'Limitations, opportunités manquées.' },
  'Saturn:opposition:Jupiter': { en: 'Conflict between ambition and reality.', fr: 'Conflit entre ambition et réalité.' },
};

const ASPECT_DEFS: {
  type: AspectType;
  angle: number;
  polarity: 'positive' | 'negative';
  label: string;
  labelFr: string;
}[] = [
    { type: 'conjunction', angle: 0, polarity: 'positive', label: 'Conjunction (0°)', labelFr: 'Conjonction (0°)' },
    { type: 'trine', angle: 120, polarity: 'positive', label: 'Trine (120°)', labelFr: 'Trigone (120°)' },
    { type: 'square', angle: 90, polarity: 'negative', label: 'Square (90°)', labelFr: 'Carré (90°)' },
    { type: 'opposition', angle: 180, polarity: 'negative', label: 'Opposition (180°)', labelFr: 'Opposition (180°)' },
  ];

function findAspectDateRange(
  refPlanet: PlanetId,
  natalLongitude: number,
  targetAngle: number,
  referenceDate: Date,
  orbLimit: number
): { startDate: Date; untilDate: Date } {
  const startDay = toJulianDaysJ2000(referenceDate);
  const maxDays = refPlanet === 'Saturn' ? 240 : refPlanet === 'Jupiter' ? 120 : 60;

  let firstValidOffset = 0;
  for (let offset = 1; offset <= maxDays; offset++) {
    const lons = getAllLongitudesForDay(startDay - offset);
    const dist = angularDistance(lons[refPlanet], natalLongitude);
    if (Math.abs(dist - targetAngle) <= orbLimit) {
      firstValidOffset = -offset;
    } else {
      break;
    }
  }

  let lastValidOffset = 0;
  for (let offset = 1; offset <= maxDays; offset++) {
    const lons = getAllLongitudesForDay(startDay + offset);
    const dist = angularDistance(lons[refPlanet], natalLongitude);
    if (Math.abs(dist - targetAngle) <= orbLimit) {
      lastValidOffset = offset;
    } else {
      break;
    }
  }

  return {
    startDate: new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + firstValidOffset
    ),
    untilDate: new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + lastValidOffset
    ),
  };
}

const COLORED_NATAL_PLANETS: PlanetId[] = ['Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus'];

export function isColoredAspect(asp: PlanetaryAspect): boolean {
  if (asp.isSkyAspect) {
    return (
      COLORED_NATAL_PLANETS.includes(asp.natalPlanet) ||
      COLORED_NATAL_PLANETS.includes(asp.refPlanet)
    );
  }
  return COLORED_NATAL_PLANETS.includes(asp.natalPlanet);
}

const PLANET_ORBS: Partial<Record<PlanetId, number>> = {
  Saturn: 2.5,
  Jupiter: 3,
  Mars: 4,
  Venus: 5,
};

export function calculatePlanetaryAspects(
  natal: PlanetPlacement[],
  reference: PlanetPlacement[],
  referenceDate?: Date,
  defaultOrb = 5
): PlanetaryAspect[] {
  const aspects: PlanetaryAspect[] = [];

  for (const r of reference) {
    const orbLimit = PLANET_ORBS[r.id] ?? defaultOrb;
    for (const n of natal) {
      const dist = angularDistance(r.longitude, n.longitude);

      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(dist - def.angle);
        if (orb <= orbLimit) {
          const key = `${r.id}:${def.type}:${n.id}`;
          const desc = TRANSIT_DESCRIPTIONS[key];
          if (desc) {
            const isReturn = def.type === 'conjunction' && r.id === n.id;
            const polarity: 'positive' | 'negative' = isReturn
              ? r.id === 'Jupiter' || r.id === 'Venus' || r.id === 'Sun'
                ? 'positive'
                : 'negative'
              : def.polarity;
            const range = referenceDate
              ? findAspectDateRange(r.id, n.longitude, def.angle, referenceDate, orbLimit)
              : undefined;
            const durationDays = range
              ? Math.max(1, Math.round((range.untilDate.getTime() - range.startDate.getTime()) / 86400000) + 1)
              : undefined;
            aspects.push({
              type: def.type,
              polarity,
              targetAngle: def.angle,
              orb: Number(orb.toFixed(1)),
              natalPlanet: n.id,
              refPlanet: r.id,
              natalLongitude: n.longitude,
              refLongitude: r.longitude,
              label: def.label,
              labelFr: def.labelFr,
              description: desc.en,
              descriptionFr: desc.fr,
              startDate: range?.startDate,
              untilDate: range?.untilDate,
              durationDays,
              isReturn,
            });
          }
        }
      }
    }
  }

  // Rank from shortest (top) to longest (bottom), breaking ties by closest orb
  aspects.sort((a, b) => {
    const durA = a.durationDays ?? 9999;
    const durB = b.durationDays ?? 9999;
    if (durA !== durB) return durA - durB;
    return a.orb - b.orb;
  });
  return aspects;
}

/**
 * Scan a date range (e.g. a full year or month) and return unique active aspect passes
 * filtered by span length:
 * - 'long': long-span aspects (durationDays >= 30, typically Saturn & Jupiter)
 * - 'medium': medium-length aspects (durationDays < 45, typically Mars, Venus, Sun)
 */
export function calculatePeriodPlanetaryAspects(
  natal: PlanetPlacement[],
  periodStart: Date,
  periodEnd: Date,
  span: 'long' | 'medium',
  defaultOrb = 5
): PlanetaryAspect[] {
  const stepDays = span === 'long' ? 5 : 2;
  const startUtc = new Date(Date.UTC(2000, 0, 1, 0, 0, 0));
  startUtc.setUTCFullYear(periodStart.getFullYear(), periodStart.getMonth(), periodStart.getDate());
  const endUtc = new Date(Date.UTC(2000, 0, 1, 0, 0, 0));
  endUtc.setUTCFullYear(periodEnd.getFullYear(), periodEnd.getMonth(), periodEnd.getDate());
  const startMs = startUtc.getTime();
  const endMs = endUtc.getTime();
  const totalDays = Math.max(0, Math.round((endMs - startMs) / 86400000));

  // Track unique passes keyed by `${refPlanet}:${type}:${natalPlanet}:${startDateISO}`
  const passMap = new Map<string, PlanetaryAspect>();

  for (let offset = 0; offset <= totalDays; offset += stepDays) {
    const sampleDate = new Date(2000, 0, 1, 12, 0, 0);
    sampleDate.setFullYear(
      periodStart.getFullYear(),
      periodStart.getMonth(),
      periodStart.getDate() + offset
    );
    const refPlacements = calculatePlanetaryPlacements(sampleDate);

    for (const r of refPlacements) {
      if (span === 'long' && r.id !== 'Saturn' && r.id !== 'Jupiter' && r.id !== 'Mars' && r.id !== 'Venus') {
        continue;
      }
      const orbLimit = PLANET_ORBS[r.id] ?? defaultOrb;
      for (const n of natal) {
        const dist = angularDistance(r.longitude, n.longitude);
        for (const def of ASPECT_DEFS) {
          const orb = Math.abs(dist - def.angle);
          if (orb <= orbLimit) {
            const key = `${r.id}:${def.type}:${n.id}`;
            const desc = TRANSIT_DESCRIPTIONS[key];
            if (!desc) continue;

            const range = findAspectDateRange(r.id, n.longitude, def.angle, sampleDate, orbLimit);
            const durationDays = Math.max(
              1,
              Math.round((range.untilDate.getTime() - range.startDate.getTime()) / 86400000) + 1
            );

            if (span === 'long' && durationDays < 30) continue;
            if (span === 'medium' && durationDays >= 45) continue;

            const passKey = `${key}:${range.startDate.getFullYear()}-${range.startDate.getMonth()}-${range.startDate.getDate()}`;
            const existing = passMap.get(passKey);
            const roundedOrb = Number(orb.toFixed(1));

            if (!existing || roundedOrb < existing.orb) {
              const isReturn = def.type === 'conjunction' && r.id === n.id;
              const polarity: 'positive' | 'negative' = isReturn
                ? r.id === 'Jupiter' || r.id === 'Venus' || r.id === 'Sun'
                  ? 'positive'
                  : 'negative'
                : def.polarity;

              passMap.set(passKey, {
                type: def.type,
                polarity,
                targetAngle: def.angle,
                orb: roundedOrb,
                natalPlanet: n.id,
                refPlanet: r.id,
                natalLongitude: n.longitude,
                refLongitude: r.longitude,
                label: def.label,
                labelFr: def.labelFr,
                description: desc.en,
                descriptionFr: desc.fr,
                startDate: range.startDate,
                untilDate: range.untilDate,
                durationDays,
                isReturn,
              });
            }
          }
        }
      }
    }
  }

  const results = Array.from(passMap.values());
  results.sort((a, b) => {
    const durA = a.durationDays ?? (span === 'long' ? 0 : 9999);
    const durB = b.durationDays ?? (span === 'long' ? 0 : 9999);
    if (durA !== durB) return span === 'long' ? durB - durA : durA - durB;
    return a.orb - b.orb;
  });
  return results;
}

function findSkyAspectDateRange(
  p1: PlanetId,
  p2: PlanetId,
  targetAngle: number,
  referenceDate: Date,
  orbLimit: number
): { startDate: Date; untilDate: Date } {
  const startDay = toJulianDaysJ2000(referenceDate, true);
  const maxDays = p1 === 'Saturn' || p2 === 'Saturn' ? 240 : p1 === 'Jupiter' || p2 === 'Jupiter' ? 120 : 60;

  let firstValidOffset = 0;
  for (let offset = 1; offset <= maxDays; offset++) {
    const lons = getAllLongitudesForDay(startDay - offset);
    const dist = angularDistance(lons[p1], lons[p2]);
    if (Math.abs(dist - targetAngle) <= orbLimit) {
      firstValidOffset = -offset;
    } else {
      break;
    }
  }

  let lastValidOffset = 0;
  for (let offset = 1; offset <= maxDays; offset++) {
    const lons = getAllLongitudesForDay(startDay + offset);
    const dist = angularDistance(lons[p1], lons[p2]);
    if (Math.abs(dist - targetAngle) <= orbLimit) {
      lastValidOffset = offset;
    } else {
      break;
    }
  }

  return {
    startDate: new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + firstValidOffset
    ),
    untilDate: new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() + lastValidOffset
    ),
  };
}

/**
 * Calculate mundane / current sky aspects between distinct planets on a given date/time.
 */
export function calculateSkyAspects(
  placements: PlanetPlacement[],
  referenceDate: Date,
  defaultOrb = 5
): PlanetaryAspect[] {
  const aspects: PlanetaryAspect[] = [];
  const seenPairs = new Set<string>();

  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      const p1 = placements[i];
      const p2 = placements[j];
      const dist = angularDistance(p1.longitude, p2.longitude);

      for (const def of ASPECT_DEFS) {
        const key1 = `${p1.id}:${def.type}:${p2.id}`;
        const key2 = `${p2.id}:${def.type}:${p1.id}`;
        const primary = TRANSIT_DESCRIPTIONS[key1] ? p1 : TRANSIT_DESCRIPTIONS[key2] ? p2 : null;
        const secondary = primary === p1 ? p2 : p1;
        const desc = primary ? TRANSIT_DESCRIPTIONS[`${primary.id}:${def.type}:${secondary.id}`] : undefined;
        if (!primary || !desc) continue;

        const orbLimit = PLANET_ORBS[primary.id] ?? defaultOrb;
        const orb = Math.abs(dist - def.angle);
        if (orb > orbLimit) continue;

        const pairKey = `${primary.id}:${def.type}:${secondary.id}`;
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);

        const range = findSkyAspectDateRange(primary.id, secondary.id, def.angle, referenceDate, orbLimit);
        const durationDays = Math.max(
          1,
          Math.round((range.untilDate.getTime() - range.startDate.getTime()) / 86400000) + 1
        );

        aspects.push({
          type: def.type,
          polarity: def.polarity,
          targetAngle: def.angle,
          orb: Number(orb.toFixed(1)),
          natalPlanet: secondary.id,
          refPlanet: primary.id,
          natalLongitude: secondary.longitude,
          refLongitude: primary.longitude,
          label: def.label,
          labelFr: def.labelFr,
          description: desc.en,
          descriptionFr: desc.fr,
          startDate: range.startDate,
          untilDate: range.untilDate,
          durationDays,
          isReturn: false,
          isSkyAspect: true,
        });
      }
    }
  }

  aspects.sort((a, b) => {
    const durA = a.durationDays ?? 9999;
    const durB = b.durationDays ?? 9999;
    if (durA !== durB) return durA - durB;
    return a.orb - b.orb;
  });
  return aspects;
}

// ============================================================================
// GENERAL SUN-SIGN TRANSIT SYSTEM (Element + Modality × Saturn, Pluto, Jupiter, Venus)
// ============================================================================

export type SignElement = 'Fire' | 'Earth' | 'Air' | 'Water';
export type SignModality = 'Cardinal' | 'Fixed' | 'Mutable';
export type SunTransitStatus = 'Expansion' | 'Restriction' | 'Neutral';

export interface SignTraits {
  signIndex: number;
  name: string;
  nameFr: string;
  glyph: string;
  element: SignElement;
  elementFr: string;
  modality: SignModality;
  modalityFr: string;
}

export const SIGN_TRAITS: SignTraits[] = [
  { signIndex: 0, name: 'Aries', nameFr: 'Bélier', glyph: '♈', element: 'Fire', elementFr: 'Feu', modality: 'Cardinal', modalityFr: 'Cardinal' },
  { signIndex: 1, name: 'Taurus', nameFr: 'Taureau', glyph: '♉', element: 'Earth', elementFr: 'Terre', modality: 'Fixed', modalityFr: 'Fixe' },
  { signIndex: 2, name: 'Gemini', nameFr: 'Gémeaux', glyph: '♊', element: 'Air', elementFr: 'Air', modality: 'Mutable', modalityFr: 'Mutable' },
  { signIndex: 3, name: 'Cancer', nameFr: 'Cancer', glyph: '♋', element: 'Water', elementFr: 'Eau', modality: 'Cardinal', modalityFr: 'Cardinal' },
  { signIndex: 4, name: 'Leo', nameFr: 'Lion', glyph: '♌', element: 'Fire', elementFr: 'Feu', modality: 'Fixed', modalityFr: 'Fixe' },
  { signIndex: 5, name: 'Virgo', nameFr: 'Vierge', glyph: '♍', element: 'Earth', elementFr: 'Terre', modality: 'Mutable', modalityFr: 'Mutable' },
  { signIndex: 6, name: 'Libra', nameFr: 'Balance', glyph: '♎', element: 'Air', elementFr: 'Air', modality: 'Cardinal', modalityFr: 'Cardinal' },
  { signIndex: 7, name: 'Scorpio', nameFr: 'Scorpion', glyph: '♏', element: 'Water', elementFr: 'Eau', modality: 'Fixed', modalityFr: 'Fixe' },
  { signIndex: 8, name: 'Sagittarius', nameFr: 'Sagittaire', glyph: '♐', element: 'Fire', elementFr: 'Feu', modality: 'Mutable', modalityFr: 'Mutable' },
  { signIndex: 9, name: 'Capricorn', nameFr: 'Capricorne', glyph: '♑', element: 'Earth', elementFr: 'Terre', modality: 'Cardinal', modalityFr: 'Cardinal' },
  { signIndex: 10, name: 'Aquarius', nameFr: 'Verseau', glyph: '♒', element: 'Air', elementFr: 'Air', modality: 'Fixed', modalityFr: 'Fixe' },
  { signIndex: 11, name: 'Pisces', nameFr: 'Poissons', glyph: '♓', element: 'Water', elementFr: 'Eau', modality: 'Mutable', modalityFr: 'Mutable' },
];

export interface SunSignTransitFactor {
  planet: 'Saturn' | 'Pluto' | 'Jupiter' | 'Venus';
  planetNameFr: string;
  symbol: string;
  category: 'Expansion' | 'Restriction';
  weight: number;
  summary: string;
  summaryFr: string;
}

export interface SunSignTransitEvaluation {
  status: SunTransitStatus;
  score: number;
  sign: SignTraits;
  factors: SunSignTransitFactor[];
}

const GENERAL_TRANSIT_PLANETS: ('Saturn' | 'Pluto' | 'Jupiter' | 'Venus')[] = [
  'Jupiter',
  'Venus',
  'Saturn',
  'Pluto',
];

function evaluatePlanetInSign(
  planet: 'Saturn' | 'Pluto' | 'Jupiter' | 'Venus',
  traits: SignTraits
): SunSignTransitFactor {
  const { element, modality, name, nameFr } = traits;
  const meta = PLANET_META[planet];

  if (planet === 'Jupiter') {
    // Jupiter expands strongly in Fire/Water and Mutable/Cardinal signs; steadier in Earth/Fixed
    let weight = 2.0;
    if (element === 'Fire' || element === 'Water') weight += 0.5;
    if (modality === 'Mutable' || modality === 'Cardinal') weight += 0.25;
    if (element === 'Earth' && modality === 'Fixed') weight -= 0.25;

    const summary =
      element === 'Fire'
        ? `Jupiter in ${name} (${element} ${modality}): bold growth, momentum, and confidence.`
        : element === 'Water'
        ? `Jupiter in ${name} (${element} ${modality}): emotional abundance, intuition, and protection.`
        : element === 'Air'
        ? `Jupiter in ${name} (${element} ${modality}): mental expansion, connections, and opportunities.`
        : `Jupiter in ${name} (${element} ${modality}): steady material growth and tangible rewards.`;

    const summaryFr =
      element === 'Fire'
        ? `Jupiter en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : élan, croissance audacieuse et confiance.`
        : element === 'Water'
        ? `Jupiter en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : abondance émotionnelle, intuition et protection.`
        : element === 'Air'
        ? `Jupiter en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : expansion mentale, rencontres et opportunités.`
        : `Jupiter en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : croissance matérielle stable et résultats concrets.`;

    return { planet, planetNameFr: meta.nameFr, symbol: meta.symbol, category: 'Expansion', weight, summary, summaryFr };
  }

  if (planet === 'Venus') {
    // Venus brings harmony/ease; strongest in Earth/Air/Water, gentler in Fire
    let weight = 1.25;
    if (element === 'Earth' || element === 'Air') weight += 0.25;
    if (modality === 'Fixed' && element === 'Earth') weight += 0.25;

    const summary =
      element === 'Earth'
        ? `Venus in ${name} (${element} ${modality}): comfort, financial ease, and sensual harmony.`
        : element === 'Air'
        ? `Venus in ${name} (${element} ${modality}): charm, social grace, and smooth exchanges.`
        : element === 'Water'
        ? `Venus in ${name} (${element} ${modality}): warmth, emotional closeness, and receptivity.`
        : `Venus in ${name} (${element} ${modality}): magnetism, vitality, and creative pleasure.`;

    const summaryFr =
      element === 'Earth'
        ? `Vénus en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : confort, aisance matérielle et harmonie.`
        : element === 'Air'
        ? `Vénus en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : charme, aisance sociale et échanges fluides.`
        : element === 'Water'
        ? `Vénus en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : douceur, proximité émotionnelle et réceptivité.`
        : `Vénus en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : magnétisme, vitalité et plaisir créatif.`;

    return { planet, planetNameFr: meta.nameFr, symbol: meta.symbol, category: 'Expansion', weight, summary, summaryFr };
  }

  if (planet === 'Saturn') {
    // Saturn restricts most in Fire/Water; Earth/Air handle its structure with slightly less friction
    let weight = -2.0;
    if (element === 'Fire' || element === 'Water') weight -= 0.5;
    if (element === 'Earth' || element === 'Air') weight += 0.4;
    if (modality === 'Cardinal' && element === 'Fire') weight -= 0.25;

    const summary =
      element === 'Fire'
        ? `Saturn in ${name} (${element} ${modality}): slowed momentum, discipline tests, and patience required.`
        : element === 'Water'
        ? `Saturn in ${name} (${element} ${modality}): emotional heaviness, boundaries, and inner resilience.`
        : element === 'Air'
        ? `Saturn in ${name} (${element} ${modality}): serious focus, structured thinking, and tighter limits.`
        : `Saturn in ${name} (${element} ${modality}): heavy responsibilities, consolidation, and endurance.`;

    const summaryFr =
      element === 'Fire'
        ? `Saturne en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : élan freiné, épreuves de discipline et patience requise.`
        : element === 'Water'
        ? `Saturne en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : lourdeur émotionnelle, limites et résilience intérieure.`
        : element === 'Air'
        ? `Saturne en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : rigueur mentale, cadre strict et responsabilités.`
        : `Saturne en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : lourdes responsabilités, consolidation et endurance.`;

    return { planet, planetNameFr: meta.nameFr, symbol: meta.symbol, category: 'Restriction', weight, summary, summaryFr };
  }

  // Pluto
  let weight = -2.0;
  if (modality === 'Fixed') weight -= 0.5;
  if (modality === 'Mutable') weight += 0.4;
  if (name === 'Scorpio') weight += 0.5; // Scorpio handles Pluto with more natural resilience

  const summary =
    modality === 'Fixed'
      ? `Pluto in ${name} (${element} ${modality}): intense pressure to transform, deep restructuring, resistance tested.`
      : modality === 'Cardinal'
      ? `Pluto in ${name} (${element} ${modality}): power shifts, major redirection, and structural pressure.`
      : `Pluto in ${name} (${element} ${modality}): deep adaptation, shedding old patterns, mental/emotional intensity.`;

  const summaryFr =
    modality === 'Fixed'
      ? `Pluton en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : forte pression de transformation et restructuration profonde.`
      : modality === 'Cardinal'
      ? `Pluton en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : enjeux de pouvoir, réorientation majeure et pression structurelle.`
      : `Pluton en ${nameFr} (${traits.elementFr} ${traits.modalityFr}) : adaptation profonde, remise en question et intensité intérieure.`;

  return { planet, planetNameFr: meta.nameFr, symbol: meta.symbol, category: 'Restriction', weight, summary, summaryFr };
}

/**
 * Evaluate general Sun-sign transits of Saturn, Pluto, Jupiter, and Venus in the sky
 * when they transit the profile's Sun sign (based on the sign's element & modality).
 */
export function evaluateSunSignGeneralTransits(
  sunSignIndex: number,
  skyPlacements: PlanetPlacement[]
): SunSignTransitEvaluation {
  const normalizedIdx = ((sunSignIndex % 12) + 12) % 12;
  const traits = SIGN_TRAITS[normalizedIdx];

  const factors: SunSignTransitFactor[] = [];
  for (const planetId of GENERAL_TRANSIT_PLANETS) {
    const p = skyPlacements.find((pl) => pl.id === planetId);
    if (p && p.signIndex === normalizedIdx) {
      factors.push(evaluatePlanetInSign(planetId, traits));
    }
  }

  const score = Number(factors.reduce((sum, f) => sum + f.weight, 0).toFixed(2));
  let status: SunTransitStatus = 'Neutral';
  if (score > 0.25) status = 'Expansion';
  else if (score < -0.25) status = 'Restriction';

  return { status, score, sign: traits, factors };
}
