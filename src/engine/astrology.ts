// astrology.ts

export type ZodiacSign = {
    name: string;
    emoji: string;
    id: number; // 0 to 11
};

export const EARTH_SIGNS: ZodiacSign[] = [
    { name: 'Rat', emoji: '🐀', id: 0 },
    { name: 'Ox', emoji: '🐂', id: 1 },
    { name: 'Tiger', emoji: '🐅', id: 2 },
    { name: 'Cat', emoji: '🐈', id: 3 }, // Note: Vietnamese uses Cat instead of Rabbit
    { name: 'Dragon', emoji: '🐉', id: 4 },
    { name: 'Snake', emoji: '🐍', id: 5 },
    { name: 'Horse', emoji: '🐎', id: 6 },
    { name: 'Goat', emoji: '🐐', id: 7 },
    { name: 'Monkey', emoji: '🐒', id: 8 },
    { name: 'Rooster', emoji: '🐓', id: 9 },
    { name: 'Dog', emoji: '🐕', id: 10 },
    { name: 'Pig', emoji: '🐖', id: 11 },
];

export const WESTERN_SIGNS = [
    { name: 'Aries', emoji: '♈', start: [3, 21], end: [4, 19] },
    { name: 'Taurus', emoji: '♉', start: [4, 20], end: [5, 20] },
    { name: 'Gemini', emoji: '♊', start: [5, 21], end: [6, 20] },
    { name: 'Cancer', emoji: '♋', start: [6, 21], end: [7, 22] },
    { name: 'Leo', emoji: '♌', start: [7, 23], end: [8, 22] },
    { name: 'Virgo', emoji: '♍', start: [8, 23], end: [9, 22] },
    { name: 'Libra', emoji: '♎', start: [9, 23], end: [10, 22] },
    { name: 'Scorpio', emoji: '♏', start: [10, 23], end: [11, 21] },
    { name: 'Sagittarius', emoji: '♐', start: [11, 22], end: [12, 21] },
    { name: 'Capricorn', emoji: '♑', start: [12, 22], end: [1, 19] },
    { name: 'Aquarius', emoji: '♒', start: [1, 20], end: [2, 18] },
    { name: 'Pisces', emoji: '♓', start: [2, 19], end: [3, 20] },
];

// Lunar New Year specific dates based on Vietnamese Astrology info
export const LUNAR_NEW_YEARS: { year: number, start: Date, signId: number }[] = [
    { year: 1948, start: new Date(1948, 1, 10), signId: 0 },
    { year: 1949, start: new Date(1949, 0, 29), signId: 1 },
    { year: 1950, start: new Date(1950, 1, 17), signId: 2 },
    { year: 1951, start: new Date(1951, 1, 6), signId: 3 },
    { year: 1952, start: new Date(1952, 0, 27), signId: 4 },
    { year: 1953, start: new Date(1953, 1, 14), signId: 5 },
    { year: 1954, start: new Date(1954, 1, 3), signId: 6 },
    { year: 1955, start: new Date(1955, 0, 24), signId: 7 },
    { year: 1956, start: new Date(1956, 1, 12), signId: 8 },
    { year: 1957, start: new Date(1957, 0, 31), signId: 9 },
    { year: 1958, start: new Date(1958, 1, 18), signId: 10 },
    { year: 1959, start: new Date(1959, 1, 8), signId: 11 },
    { year: 1960, start: new Date(1960, 0, 28), signId: 0 },
    { year: 1961, start: new Date(1961, 1, 15), signId: 1 },
    { year: 1962, start: new Date(1962, 1, 5), signId: 2 },
    { year: 1963, start: new Date(1963, 0, 25), signId: 3 },
    { year: 1964, start: new Date(1964, 1, 13), signId: 4 },
    { year: 1965, start: new Date(1965, 1, 2), signId: 5 },
    { year: 1966, start: new Date(1966, 0, 21), signId: 6 },
    { year: 1967, start: new Date(1967, 1, 9), signId: 7 },
    { year: 1968, start: new Date(1968, 0, 30), signId: 8 },
    { year: 1969, start: new Date(1969, 1, 17), signId: 9 },
    { year: 1970, start: new Date(1970, 1, 6), signId: 10 },
    { year: 1971, start: new Date(1971, 0, 27), signId: 11 },
    { year: 1972, start: new Date(1972, 1, 15), signId: 0 },
    { year: 1973, start: new Date(1973, 1, 3), signId: 1 },
    { year: 1974, start: new Date(1974, 0, 23), signId: 2 },
    { year: 1975, start: new Date(1975, 1, 11), signId: 3 },
    { year: 1976, start: new Date(1976, 0, 31), signId: 4 },
    { year: 1977, start: new Date(1977, 1, 18), signId: 5 },
    { year: 1978, start: new Date(1978, 1, 7), signId: 6 },
    { year: 1979, start: new Date(1979, 0, 28), signId: 7 },
    { year: 1980, start: new Date(1980, 1, 16), signId: 8 },
    { year: 1981, start: new Date(1981, 1, 5), signId: 9 },
    { year: 1982, start: new Date(1982, 0, 25), signId: 10 },
    { year: 1983, start: new Date(1983, 1, 13), signId: 11 },
    { year: 1984, start: new Date(1984, 1, 2), signId: 0 },
    { year: 1985, start: new Date(1985, 1, 19), signId: 1 },
    { year: 1986, start: new Date(1986, 1, 9), signId: 2 },
    { year: 1987, start: new Date(1987, 0, 29), signId: 3 },
    { year: 1988, start: new Date(1988, 1, 17), signId: 4 },
    { year: 1989, start: new Date(1989, 1, 6), signId: 5 },
    { year: 1990, start: new Date(1990, 0, 27), signId: 6 },
    { year: 1991, start: new Date(1991, 1, 15), signId: 7 },
    { year: 1992, start: new Date(1992, 1, 4), signId: 8 },
    { year: 1993, start: new Date(1993, 0, 23), signId: 9 },
    { year: 1994, start: new Date(1994, 1, 10), signId: 10 },
    { year: 1995, start: new Date(1995, 0, 30), signId: 11 },
    { year: 1996, start: new Date(1996, 1, 19), signId: 0 },
    { year: 1997, start: new Date(1997, 1, 7), signId: 1 },
    { year: 1998, start: new Date(1998, 0, 28), signId: 2 },
    { year: 1999, start: new Date(1999, 1, 16), signId: 3 },
    { year: 2000, start: new Date(2000, 1, 5), signId: 4 },
    { year: 2001, start: new Date(2001, 0, 24), signId: 5 },
    { year: 2002, start: new Date(2002, 1, 12), signId: 6 },
    { year: 2003, start: new Date(2003, 1, 1), signId: 7 },
    { year: 2004, start: new Date(2004, 0, 22), signId: 8 },
    { year: 2005, start: new Date(2005, 1, 9), signId: 9 },
    { year: 2006, start: new Date(2006, 0, 29), signId: 10 },
    { year: 2007, start: new Date(2007, 1, 17), signId: 11 },
    { year: 2008, start: new Date(2008, 1, 7), signId: 0 },
    { year: 2009, start: new Date(2009, 0, 26), signId: 1 },
    { year: 2010, start: new Date(2010, 1, 14), signId: 2 },
    { year: 2011, start: new Date(2011, 1, 3), signId: 3 },
    { year: 2012, start: new Date(2012, 0, 23), signId: 4 },
    { year: 2013, start: new Date(2013, 1, 10), signId: 5 },
    { year: 2014, start: new Date(2014, 0, 31), signId: 6 },
    { year: 2015, start: new Date(2015, 1, 19), signId: 7 },
    { year: 2016, start: new Date(2016, 1, 8), signId: 8 },
    { year: 2017, start: new Date(2017, 0, 28), signId: 9 },
    { year: 2018, start: new Date(2018, 1, 16), signId: 10 },
    { year: 2019, start: new Date(2019, 1, 4), signId: 11 },
    { year: 2020, start: new Date(2020, 0, 25), signId: 0 },
    { year: 2021, start: new Date(2021, 1, 12), signId: 1 },
    { year: 2022, start: new Date(2022, 1, 1), signId: 2 },
    { year: 2023, start: new Date(2023, 0, 22), signId: 3 },
    { year: 2024, start: new Date(2024, 1, 10), signId: 4 },
    { year: 2025, start: new Date(2025, 0, 29), signId: 5 },
    { year: 2026, start: new Date(2026, 1, 17), signId: 6 },
    { year: 2027, start: new Date(2027, 1, 6), signId: 7 },
    { year: 2028, start: new Date(2028, 0, 26), signId: 8 },
    { year: 2029, start: new Date(2029, 1, 13), signId: 9 },
    { year: 2030, start: new Date(2030, 1, 3), signId: 10 },
    { year: 2031, start: new Date(2031, 0, 22), signId: 11 }
];

const chineseCalendarFormatter = new Intl.DateTimeFormat('en-u-ca-chinese', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
});

const lunarNewYearCache = new Map<number, { year: number; month: number; day: number; signId: number }>();

/**
 * Helper to create a UTC Date that accurately preserves any positive or negative year
 * (avoiding JavaScript's 0..99 -> 1900..1999 Date constructor mapping).
 */
function createUTCDate(year: number, monthIndex: number, day: number): Date {
    const dt = new Date(Date.UTC(2000, monthIndex, day, 12, 0, 0));
    dt.setUTCFullYear(year, monthIndex, day);
    return dt;
}

/**
 * Automatically calculates the exact Lunar New Year (first day of the first lunar month)
 * for any positive or negative year (AD or BC).
 */
export function getLunarNewYearDate(year: number): { year: number; month: number; day: number; signId: number } {
    const cached = lunarNewYearCache.get(year);
    if (cached) return cached;

    const signId = ((year - 4) % 12 + 12) % 12;

    // Preserve exact Vietnamese/Chinese table overrides where present (1948 - 2031)
    const tableRow = LUNAR_NEW_YEARS.find(r => r.year === year);
    if (tableRow) {
        const result = {
            year,
            month: tableRow.start.getMonth() + 1,
            day: tableRow.start.getDate(),
            signId: tableRow.signId,
        };
        lunarNewYearCache.set(year, result);
        return result;
    }

    // Astronomical calculation via ICU Chinese Lunisolar Calendar:
    // Probe Feb 15 of `year` at 12:00 UTC.
    const probe = createUTCDate(year, 1, 15);
    const parts = chineseCalendarFormatter.formatToParts(probe);
    const cm = parts.find(p => p.type === 'month')?.value;
    const cd = parseInt(parts.find(p => p.type === 'day')?.value || '1', 10);

    let lnyTime: number;
    if (cm === '1') {
        // Feb 15 is day `cd` of Lunar Month 1 -> Month 1 Day 1 is (cd - 1) days earlier
        lnyTime = probe.getTime() - (cd - 1) * 86400000;
    } else if (cm === '12' || cm === '11' || (cm && cm.startsWith('12'))) {
        // Feb 15 is still in the last month of the previous lunar year -> probe 15 days later (in Month 1)
        const probe2 = new Date(probe.getTime() + 15 * 86400000);
        const parts2 = chineseCalendarFormatter.formatToParts(probe2);
        const cd2 = parseInt(parts2.find(p => p.type === 'day')?.value || '1', 10);
        lnyTime = probe2.getTime() - (cd2 - 1) * 86400000;
    } else {
        // Feb 15 is already in Month 2 (or leap Month 1bis) -> probe 20 days earlier (in Month 1)
        const probe2 = new Date(probe.getTime() - 20 * 86400000);
        const parts2 = chineseCalendarFormatter.formatToParts(probe2);
        const cd2 = parseInt(parts2.find(p => p.type === 'day')?.value || '1', 10);
        lnyTime = probe2.getTime() - (cd2 - 1) * 86400000;
    }

    const lnyDate = new Date(lnyTime);
    const result = {
        year,
        month: lnyDate.getUTCMonth() + 1,
        day: lnyDate.getUTCDate(),
        signId,
    };
    lunarNewYearCache.set(year, result);
    return result;
}

/**
 * Returns the Lunar Year number for any given date (year, month 1-12, day 1-31).
 * If the date is before that year's Lunar New Year (1st day of 1st lunar month),
 * it belongs to `year - 1`.
 */
export function getLunarYear(year: number, month: number, day: number): number {
    const lny = getLunarNewYearDate(year);
    if (month < lny.month || (month === lny.month && day < lny.day)) {
        return year - 1;
    }
    return year;
}

/**
 * Get the Vietnamese/Chinese Earth Sign based on the exact Lunar New Year boundary
 * (first day of the first lunar month) for any positive or negative year.
 */
export function getEarthSign(year: number, month: number, day: number): ZodiacSign {
    const lunarYear = getLunarYear(year, month, day);
    const signId = ((lunarYear - 4) % 12 + 12) % 12;
    return EARTH_SIGNS[signId];
}

/**
 * Gets the Earth Month Sign based on specific Gregorian date boundaries.
 * Rat: Dec 7 - Jan 5
 * Ox: Jan 6 - Feb 3
 * Tiger: Feb 4 - Mar 5
 * Cat: Mar 6 - Apr 4
 * Dragon: Apr 5 - May 5
 * Snake: May 6 - Jun 5
 * Horse: Jun 6 - Jul 6
 * Goat: Jul 7 - Aug 7
 * Monkey: Aug 8 - Sep 7
 * Rooster: Sep 8 - Oct 7
 * Dog: Oct 8 - Nov 6
 * Pig: Nov 7 - Dec 6
 */
export function getEarthMonthSign(month: number, day: number): ZodiacSign {
    if ((month === 12 && day >= 7) || (month === 1 && day <= 5)) return EARTH_SIGNS[0]; // Rat
    if ((month === 1 && day >= 6) || (month === 2 && day <= 3)) return EARTH_SIGNS[1]; // Ox
    if ((month === 2 && day >= 4) || (month === 3 && day <= 5)) return EARTH_SIGNS[2]; // Tiger
    if ((month === 3 && day >= 6) || (month === 4 && day <= 4)) return EARTH_SIGNS[3]; // Cat
    if ((month === 4 && day >= 5) || (month === 5 && day <= 5)) return EARTH_SIGNS[4]; // Dragon
    if ((month === 5 && day >= 6) || (month === 6 && day <= 5)) return EARTH_SIGNS[5]; // Snake
    if ((month === 6 && day >= 6) || (month === 7 && day <= 6)) return EARTH_SIGNS[6]; // Horse
    if ((month === 7 && day >= 7) || (month === 8 && day <= 7)) return EARTH_SIGNS[7]; // Goat
    if ((month === 8 && day >= 8) || (month === 9 && day <= 7)) return EARTH_SIGNS[8]; // Monkey
    if ((month === 9 && day >= 8) || (month === 10 && day <= 7)) return EARTH_SIGNS[9]; // Rooster
    if ((month === 10 && day >= 8) || (month === 11 && day <= 6)) return EARTH_SIGNS[10]; // Dog
    if ((month === 11 && day >= 7) || (month === 12 && day <= 6)) return EARTH_SIGNS[11]; // Pig

    return EARTH_SIGNS[0]; // Fallback
}

/**
 * Gets the Western (Sky) Sign
 */
export function getWesternSign(month: number, day: number) {
    for (const sign of WESTERN_SIGNS) {
        const [startM, startD] = sign.start;
        const [endM, endD] = sign.end;

        if (
            (month === startM && day >= startD) ||
            (month === endM && day <= endD)
        ) {
            return sign;
        }
    }
    // Default fallback (should never be hit with valid dates)
    return WESTERN_SIGNS[0];
}

/**
 * Checks compatibility between two Earth Signs.
 * Each sign has +4 / -4 (Friend Trine) and +6 (Enemy).
 */
export type Compatibility = 'Enemy' | 'Friend' | 'Neutral' | 'Soulmate' | 'Same';

export function checkEarthSignCompatibility(sign1: ZodiacSign, sign2: ZodiacSign): Compatibility {
    const id1 = sign1.id;
    const id2 = sign2.id;

    // Check Same sign
    if (id1 === id2) return 'Same';

    // Check Soulmates (Rat & Ox)
    if ((id1 === 0 && id2 === 1) || (id1 === 1 && id2 === 0)) return 'Soulmate';

    // Check Enemy (6 positions away on the wheel)
    const distance = Math.abs(id1 - id2);
    const circularDistance = Math.min(distance, 12 - distance);

    if (circularDistance === 6) return 'Enemy';

    // Check Friend (4 positions away - trines)
    if (circularDistance === 4) return 'Friend';

    // Other specific fatal attractions/exceptions from text:
    // Cat(Cat=3) and Rooster(Rooster=9) -> This is naturally distance 6 (Enemy)
    // Dog fights dog -> self neutral? the chart has exceptions. We can expand this later.

    return 'Neutral';
}

export type WesternElement = 'Fire' | 'Earth' | 'Air' | 'Water';

export const WESTERN_SIGN_ELEMENTS: Record<string, WesternElement> = {
    'Aries': 'Fire',
    'Leo': 'Fire',
    'Sagittarius': 'Fire',
    'Taurus': 'Earth',
    'Virgo': 'Earth',
    'Capricorn': 'Earth',
    'Gemini': 'Air',
    'Libra': 'Air',
    'Aquarius': 'Air',
    'Cancer': 'Water',
    'Scorpio': 'Water',
    'Pisces': 'Water'
};

export function getWesternSignElement(signName: string): WesternElement | undefined {
    return WESTERN_SIGN_ELEMENTS[signName];
}

export type WesternCompatibility = 'Same' | 'Trine' | 'Neutral';

export function checkWesternSignCompatibility(sign1Name: string, sign2Name: string): WesternCompatibility {
    if (!sign1Name || !sign2Name) return 'Neutral';
    if (sign1Name === sign2Name) return 'Same';
    const elem1 = WESTERN_SIGN_ELEMENTS[sign1Name];
    const elem2 = WESTERN_SIGN_ELEMENTS[sign2Name];
    if (elem1 && elem2 && elem1 === elem2) return 'Trine';
    return 'Neutral';
}

function normalizeDegrees(deg: number): number {
    return ((deg % 360) + 360) % 360;
}

function solveKeplerEquation(meanAnomalyDeg: number, eccentricity: number): number {
    const M = meanAnomalyDeg * (Math.PI / 180);
    let E = M + eccentricity * Math.sin(M);
    for (let i = 0; i < 6; i++) {
        E -= (E - eccentricity * Math.sin(E) - M) / (1 - eccentricity * Math.cos(E));
    }
    return E;
}

/**
 * Calculates the tropical Saturn zodiac sign for a given calendar date
 * using orbital elements for Earth and Saturn with Jupiter-Saturn perturbations.
 */
export function getSaturnSign(year: number, month: number, day: number) {
    let y = year;
    let m = month;
    if (m <= 2) {
        y -= 1;
        m += 12;
    }
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + 0.5 + b - 1524.5;
    const d2000 = jd - 2451543.5;
    const T = (jd - 2451545.0) / 36525.0;
    const RAD = Math.PI / 180;

    // Earth heliocentric coordinates
    const aE = 1.00000261 + 0.00000562 * T;
    const eE = 0.01671123 - 0.00004392 * T;
    const LE = 100.46457166 + 35999.37244981 * T;
    const wE = 102.93768193 + 0.32327364 * T;
    const EE = solveKeplerEquation(normalizeDegrees(LE - wE), eE);
    const xEOrb = aE * (Math.cos(EE) - eE);
    const yEOrb = aE * Math.sqrt(1 - eE * eE) * Math.sin(EE);
    const wERad = wE * RAD;
    const xE = xEOrb * Math.cos(wERad) - yEOrb * Math.sin(wERad);
    const yE = xEOrb * Math.sin(wERad) + yEOrb * Math.cos(wERad);

    // Jupiter & Saturn mean anomalies
    const Mj = normalizeDegrees(19.8950 + 0.0830853001 * d2000) * RAD;
    const MsDeg = normalizeDegrees(316.9670 + 0.0334442282 * d2000);
    const Ms = MsDeg * RAD;

    // Saturn orbital elements + Jupiter-Saturn perturbations
    const aS = 9.55475;
    const eS = 0.055546 - 9.499e-9 * d2000;
    const iS = (2.4886 - 1.081e-7 * d2000) * RAD;
    const nodeS = (113.6634 + 2.38980e-5 * d2000) * RAD;
    const argS = (339.3939 + 2.97661e-5 * d2000) * RAD;
    const ES = solveKeplerEquation(MsDeg, eS);
    const xv = aS * (Math.cos(ES) - eS);
    const yv = aS * Math.sqrt(1 - eS * eS) * Math.sin(ES);
    const v = Math.atan2(yv, xv);
    const r = Math.sqrt(xv * xv + yv * yv);

    const xh = r * (Math.cos(nodeS) * Math.cos(v + argS) - Math.sin(nodeS) * Math.sin(v + argS) * Math.cos(iS));
    const yh = r * (Math.sin(nodeS) * Math.cos(v + argS) + Math.cos(nodeS) * Math.sin(v + argS) * Math.cos(iS));
    const zh = r * (Math.sin(v + argS) * Math.sin(iS));

    let lonS = Math.atan2(yh, xh) / RAD;
    const latS = Math.atan2(zh, Math.sqrt(xh * xh + yh * yh)) / RAD;

    lonS += 0.812 * Math.sin(2 * Mj - 5 * Ms - 67.6 * RAD)
        - 0.229 * Math.cos(2 * Mj - 4 * Ms - 2 * RAD)
        + 0.119 * Math.sin(Mj - 2 * Ms - 3 * RAD)
        + 0.046 * Math.sin(2 * Mj - 6 * Ms - 69 * RAD)
        + 0.014 * Math.sin(Mj - 3 * Ms + 32 * RAD);

    const xS = r * Math.cos(lonS * RAD) * Math.cos(latS * RAD);
    const yS = r * Math.sin(lonS * RAD) * Math.cos(latS * RAD);

    const lonTropical = normalizeDegrees(Math.atan2(yS - yE, xS - xE) / RAD);
    const signIndex = Math.floor(lonTropical / 30) % 12;
    return WESTERN_SIGNS[signIndex];
}

const TIMEZONE_COORDS: Record<string, [number, number]> = {
    'Europe/Paris': [48.8566, 2.3522],
    'Europe/London': [51.5074, -0.1278],
    'Europe/Berlin': [52.52, 13.405],
    'Europe/Madrid': [40.4168, -3.7038],
    'Europe/Rome': [41.9028, 12.4964],
    'Europe/Brussels': [50.8503, 4.3517],
    'Europe/Zurich': [47.3769, 8.5417],
    'Europe/Amsterdam': [52.3676, 4.9041],
    'Europe/Lisbon': [38.7223, -9.1393],
    'Europe/Athens': [37.9838, 23.7275],
    'Europe/Moscow': [55.7558, 37.6173],
    'America/New_York': [40.7128, -74.006],
    'America/Chicago': [41.8781, -87.6298],
    'America/Denver': [39.7392, -104.9903],
    'America/Los_Angeles': [34.0522, -118.2437],
    'America/Toronto': [43.6532, -79.3832],
    'America/Montreal': [45.5017, -73.5673],
    'America/Vancouver': [49.2827, -123.1207],
    'America/Mexico_City': [19.4326, -99.1332],
    'America/Sao_Paulo': [-23.5505, -46.6333],
    'America/Argentina/Buenos_Aires': [-34.6037, -58.3816],
    'Asia/Tokyo': [35.6762, 139.6503],
    'Asia/Shanghai': [31.2304, 121.4737],
    'Asia/Hong_Kong': [22.3193, 114.1694],
    'Asia/Seoul': [37.5665, 126.978],
    'Asia/Singapore': [1.3521, 103.8198],
    'Asia/Dubai': [25.2048, 55.2708],
    'Asia/Kolkata': [28.6139, 77.209],
    'Asia/Bangkok': [13.7563, 100.5018],
    'Asia/Ho_Chi_Minh': [10.8231, 106.6297],
    'Australia/Sydney': [-33.8688, 151.2093],
    'Australia/Melbourne': [-37.8136, 144.9631],
    'Pacific/Auckland': [-36.8485, 174.7633],
    'Africa/Cairo': [30.0444, 31.2357],
    'Africa/Casablanca': [33.5731, -7.5898],
    'Africa/Johannesburg': [-26.2041, 28.0473],
};

function getApproximateDeviceCoords(now: Date): [number, number] {
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && TIMEZONE_COORDS[tz]) {
            return TIMEZONE_COORDS[tz];
        }
        const lonFromOffset = (-now.getTimezoneOffset() / 60) * 15;
        if (tz?.startsWith('Europe/')) return [48.0, lonFromOffset];
        if (tz?.startsWith('America/')) return [38.0, lonFromOffset];
        if (tz?.startsWith('Asia/')) return [34.0, lonFromOffset];
        if (tz?.startsWith('Australia/')) return [-33.0, lonFromOffset];
        if (tz?.startsWith('Africa/')) return [10.0, lonFromOffset];
        if (tz?.startsWith('Pacific/')) return [-15.0, lonFromOffset];
        return [40.0, lonFromOffset];
    } catch {
        return [40.0, (-now.getTimezoneOffset() / 60) * 15];
    }
}

/**
 * Determines whether it is currently night time (before sunrise or at/after sunset)
 * based on device local time and NOAA solar sunset/sunrise calculation.
 */
export function isNightTime(now: Date = new Date()): boolean {
    const [lat, lon] = getApproximateDeviceCoords(now);
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const day = now.getDate();

    const start = Date.UTC(year, 0, 0);
    const current = Date.UTC(year, month - 1, day);
    const doy = Math.floor((current - start) / 86400000);

    const RAD = Math.PI / 180;
    const gamma = (2 * Math.PI / 365) * (doy - 1);
    const eqtime = 229.18 * (
        0.000075 +
        0.001868 * Math.cos(gamma) -
        0.032077 * Math.sin(gamma) -
        0.014615 * Math.cos(2 * gamma) -
        0.040849 * Math.sin(2 * gamma)
    );
    const decl =
        0.006918 -
        0.399912 * Math.cos(gamma) +
        0.070257 * Math.sin(gamma) -
        0.006758 * Math.cos(2 * gamma) +
        0.000907 * Math.sin(2 * gamma) -
        0.002697 * Math.cos(3 * gamma) +
        0.00148 * Math.sin(3 * gamma);

    const latRad = lat * RAD;
    const zenith = 90.833 * RAD;
    const cosHA = (Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl))) - Math.tan(latRad) * Math.tan(decl);

    if (cosHA > 1) return true;   // Polar night
    if (cosHA < -1) return false; // Polar day

    const haDeg = Math.acos(cosHA) / RAD;
    const sunriseMinUTC = 720 - 4 * (lon + haDeg) - eqtime;
    const sunsetMinUTC = 720 - 4 * (lon - haDeg) - eqtime;

    const midnightUTC = Date.UTC(year, month - 1, day, 0, 0, 0);
    const sunriseMs = midnightUTC + sunriseMinUTC * 60000;
    const sunsetMs = midnightUTC + sunsetMinUTC * 60000;
    const nowMs = now.getTime();

    return nowMs < sunriseMs || nowMs >= sunsetMs;
}

