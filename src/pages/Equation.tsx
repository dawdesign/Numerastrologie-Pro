import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, X, Globe, Shirt, Car } from 'lucide-react';
import { EARTH_SIGNS, getEarthSign, checkEarthSignCompatibility } from '../engine/astrology';
import type { Compatibility, ZodiacSign } from '../engine/astrology';
import { calculateLifePath } from '../engine/numerology';
import { COUNTRIES_FOUNDING_DATA } from '../data/countriesData';
import { CLOTHING_BRANDS_DATA } from '../data/clothingBrandsData';
import { CAR_BRANDS_DATA } from '../data/carBrandsData';
import { EarthSignEmoji } from '../components/ZodiacEmoji';
import { useSettings } from '../context/SettingsContext';

type CategoryId = 'countries' | 'clothing' | 'cars';

interface DirectoryItem {
    id: string;
    name: string;
    year?: number;
    isExactDateUnknown?: boolean;
    lifepathLabel?: string;
    earthSign: string;
    aliases?: string[];
    image: string;
    invertInDark?: boolean;
    whiteBg?: boolean;
    isFlag?: boolean;
    isFullBleed?: boolean;
}

interface SearchCategoryConfig {
    id: CategoryId;
    labelKey: string;
    icon: typeof Globe;
    items: DirectoryItem[];
}

const LEFT_ANCHOR_OFFSET = 10;

const SEARCH_CATEGORIES: SearchCategoryConfig[] = [
    {
        id: 'countries',
        labelKey: 'Countries',
        icon: Globe,
        items: COUNTRIES_FOUNDING_DATA.map((c) => {
            let lifepathLabel: string | undefined;
            if (!c.isExactDateUnknown && c.month && c.day && c.year) {
                const { lifepath, unreduced } = calculateLifePath(c.month, c.day, c.year);
                lifepathLabel =
                    unreduced !== lifepath && typeof lifepath !== 'string'
                        ? `${unreduced}/${lifepath}`
                        : `${lifepath}`;
            }
            return {
                id: `country-${c.name}`,
                name: c.name,
                year: c.year,
                isExactDateUnknown: c.isExactDateUnknown,
                lifepathLabel,
                earthSign: c.earthSign,
                aliases: c.aliases,
                image: c.image || '',
                isFlag: true,
                isFullBleed: true,
            };
        }),
    },
    {
        id: 'clothing',
        labelKey: 'Clothing brands',
        icon: Shirt,
        items: CLOTHING_BRANDS_DATA.map((b) => ({
            id: `brand-${b.name}`,
            name: b.name,
            year: b.year,
            earthSign: b.earthSign,
            aliases: b.aliases,
            image: b.image,
            invertInDark: b.invertInDark,
            whiteBg: Boolean(b.whiteBg),
            isFlag: false,
            isFullBleed: Boolean(b.opaqueBg),
        })),
    },
    {
        id: 'cars',
        labelKey: 'Cars',
        icon: Car,
        items: CAR_BRANDS_DATA.map((b) => {
            let lifepathLabel: string | undefined;
            if (!b.isExactDateUnknown && b.month && b.day && b.year) {
                const { lifepath, unreduced } = calculateLifePath(b.month, b.day, b.year);
                lifepathLabel =
                    unreduced !== lifepath && typeof lifepath !== 'string'
                        ? `${unreduced}/${lifepath}`
                        : `${lifepath}`;
            }
            return {
                id: `car-${b.name}`,
                name: b.name,
                year: b.year,
                isExactDateUnknown: false,
                lifepathLabel,
                earthSign: b.earthSign,
                aliases: b.aliases,
                image: b.image,
                whiteBg: Boolean(b.whiteBg),
                isFlag: false,
                isFullBleed: false,
            };
        }),
    },
];

function normalizeSearchText(str: string): string {
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export default function Equation() {
    const { t, language, theme } = useSettings();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const profileMonth = searchParams.get('pm');
    const profileDay = searchParams.get('pd');
    const profileYear = searchParams.get('py');
    const profileName = searchParams.get('name');

    const exportedProfile = useMemo(() => {
        const pm = profileMonth ? parseInt(profileMonth, 10) : null;
        const pd = profileDay ? parseInt(profileDay, 10) : null;
        const py = profileYear ? parseInt(profileYear, 10) : null;
        let name = profileName;

        if (!pm || !pd || !py) return null;

        try {
            const stored = localStorage.getItem('latestSearchedProfile');
            if (stored) {
                const latest = JSON.parse(stored);
                const targetD = parseInt(String(latest.day), 10);
                const targetM = parseInt(String(latest.month), 10);
                const targetY = parseInt(String(latest.year), 10);
                const isMatch = latest.isExactDateUnknown
                    ? (py === targetY)
                    : (pd === targetD && pm === targetM && py === targetY);
                if (isMatch) {
                    if (!name && latest.name) {
                        name = latest.name;
                    }
                } else {
                    name = null;
                }
            }
        } catch {}

        const { lifepath } = calculateLifePath(pm, pd, py);
        const earthSign = getEarthSign(py, pm, pd);
        return { month: pm, day: pd, year: py, lifepath, earthSign, name };
    }, [profileMonth, profileDay, profileYear, profileName]);

    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
    const [compatSection, setCompatSection] = useState<'compatible' | 'incompatible'>('compatible');
    const [selectedSignName, setSelectedSignName] = useState<string>(EARTH_SIGNS[0].name);
    const [activeIndicatorWidth, setActiveIndicatorWidth] = useState<number>(72);
    const [activeFlatIndex, setActiveFlatIndex] = useState<number>(0);

    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const signScrollerRef = useRef<HTMLDivElement | null>(null);
    const clickScrollTimerRef = useRef<number | null>(null);
    const isClickScrollingRef = useRef<boolean>(false);
    const isAdjustingLoopRef = useRef<boolean>(false);

    const currentCategory = useMemo(
        () => (activeCategory ? SEARCH_CATEGORIES.find((c) => c.id === activeCategory) || null : null),
        [activeCategory]
    );

    const groupedBySign = useMemo(() => {
        if (!currentCategory) return [];
        const q = normalizeSearchText(searchQuery);

        const filtered = currentCategory.items.filter((item) => {
            if (!q) return true;

            const displayName = item.isFlag ? t(item.name) : item.name;
            const nameMatch =
                normalizeSearchText(item.name).includes(q) ||
                normalizeSearchText(displayName).includes(q);
            const aliasMatch = item.aliases?.some((a) => normalizeSearchText(a).includes(q));
            const yearMatch = item.year ? String(item.year).includes(q) : false;

            const signObj = EARTH_SIGNS.find((s) => s.name === item.earthSign);
            const signEnMatch = signObj ? normalizeSearchText(signObj.name).includes(q) : false;
            const signFrMatch = signObj ? normalizeSearchText(t(signObj.name)).includes(q) : false;

            return nameMatch || aliasMatch || yearMatch || signEnMatch || signFrMatch;
        });

        return EARTH_SIGNS.map((sign) => {
            const items = filtered
                .filter((item) => item.earthSign === sign.name)
                .sort((a, b) => {
                    const nameA = a.isFlag ? t(a.name) : a.name;
                    const nameB = b.isFlag ? t(b.name) : b.name;
                    return nameA.localeCompare(nameB);
                });
            return { sign, items };
        }).filter((group) => group.items.length > 0);
    }, [currentCategory, searchQuery, t]);

    const shouldLoop = groupedBySign.length > 1;
    const loopedGroups = useMemo(() => {
        if (!shouldLoop) return groupedBySign;
        return [...groupedBySign, ...groupedBySign, ...groupedBySign];
    }, [groupedBySign, shouldLoop]);

    // Ensure selectedSignName points to an available group when filtering or switching categories
    useEffect(() => {
        if (groupedBySign.length === 0) return;
        const stillExists = groupedBySign.some((g) => g.sign.name === selectedSignName);
        if (!stillExists) {
            setSelectedSignName(groupedBySign[0].sign.name);
        }
    }, [groupedBySign, selectedSignName]);

    const activeGroup = useMemo(
        () =>
            groupedBySign.find((g) => g.sign.name === selectedSignName) ||
            groupedBySign[0] ||
            null,
        [groupedBySign, selectedSignName]
    );

    const filteredItems = useMemo(
        () => groupedBySign.flatMap((g) => g.items),
        [groupedBySign]
    );

    const compatGroups = useMemo(() => {
        if (!exportedProfile) return { compatible: [], incompatible: [] };

        type CompatEntry = { item: DirectoryItem; signObj: ZodiacSign; compat: Compatibility };
        const compatible: CompatEntry[] = [];
        const incompatible: CompatEntry[] = [];

        for (const item of filteredItems) {
            const signObj = EARTH_SIGNS.find((s) => s.name === item.earthSign);
            if (!signObj) continue;
            const compat = checkEarthSignCompatibility(exportedProfile.earthSign, signObj);
            if (compat === 'Same' || compat === 'Friend' || compat === 'Soulmate') {
                compatible.push({ item, signObj, compat });
            } else if (compat === 'Enemy') {
                incompatible.push({ item, signObj, compat });
            }
        }

        const sortByName = (a: CompatEntry, b: CompatEntry) => {
            const nameA = a.item.isFlag ? t(a.item.name) : a.item.name;
            const nameB = b.item.isFlag ? t(b.item.name) : b.item.name;
            return nameA.localeCompare(nameB);
        };

        compatible.sort(sortByName);
        incompatible.sort(sortByName);

        return { compatible, incompatible };
    }, [exportedProfile, filteredItems, t]);

    const displayedEntries = useMemo(() => {
        if (exportedProfile) {
            return compatSection === 'compatible' ? compatGroups.compatible : compatGroups.incompatible;
        }
        if (!activeGroup) return [];
        return activeGroup.items.map((item) => ({
            item,
            signObj: activeGroup.sign,
            compat: null as Compatibility | null,
        }));
    }, [exportedProfile, compatSection, compatGroups, activeGroup]);

    const getCycleWidth = useCallback(() => {
        if (!shouldLoop) return 0;
        const n = groupedBySign.length;
        const first0 = itemRefs.current[0];
        const first1 = itemRefs.current[n];
        if (first0 && first1) {
            return first1.offsetLeft - first0.offsetLeft;
        }
        return 0;
    }, [groupedBySign.length, shouldLoop]);

    // Position scroller at the middle copy on mount / category / filter change
    useEffect(() => {
        const scroller = signScrollerRef.current;
        if (!scroller || groupedBySign.length === 0) return;

        const targetSignIdx = Math.max(
            0,
            groupedBySign.findIndex((g) => g.sign.name === (activeGroup?.sign.name || ''))
        );
        const flatIdx = shouldLoop ? groupedBySign.length + targetSignIdx : targetSignIdx;
        const btn = itemRefs.current[flatIdx];
        if (btn) {
            isAdjustingLoopRef.current = true;
            scroller.scrollLeft = btn.offsetLeft - LEFT_ANCHOR_OFFSET;
            setActiveFlatIndex(flatIdx);
            setActiveIndicatorWidth(btn.offsetWidth);
            requestAnimationFrame(() => {
                isAdjustingLoopRef.current = false;
            });
        }
    }, [activeCategory, groupedBySign.length, shouldLoop, language]);

    useEffect(() => {
        const btn = itemRefs.current[activeFlatIndex];
        if (btn) {
            setActiveIndicatorWidth(btn.offsetWidth);
        }
    }, [activeFlatIndex, language, groupedBySign.length]);

    const normalizeScrollToMiddle = useCallback(() => {
        const scroller = signScrollerRef.current;
        if (!scroller || !shouldLoop) return;
        const cycleW = getCycleWidth();
        if (cycleW <= 0) return;

        if (scroller.scrollLeft < cycleW * 0.5) {
            isAdjustingLoopRef.current = true;
            scroller.scrollLeft += cycleW;
            setActiveFlatIndex((prev) => prev + groupedBySign.length);
            requestAnimationFrame(() => {
                isAdjustingLoopRef.current = false;
            });
        } else if (scroller.scrollLeft >= cycleW * 1.5) {
            isAdjustingLoopRef.current = true;
            scroller.scrollLeft -= cycleW;
            setActiveFlatIndex((prev) => prev - groupedBySign.length);
            requestAnimationFrame(() => {
                isAdjustingLoopRef.current = false;
            });
        }
    }, [getCycleWidth, groupedBySign.length, shouldLoop]);

    const handleSelectSign = (flatIdx: number, signName: string) => {
        setSelectedSignName(signName);
        setActiveFlatIndex(flatIdx);
        const btn = itemRefs.current[flatIdx];
        const scroller = signScrollerRef.current;
        if (btn && scroller) {
            isClickScrollingRef.current = true;
            if (clickScrollTimerRef.current) {
                window.clearTimeout(clickScrollTimerRef.current);
            }
            scroller.scrollTo({
                left: btn.offsetLeft - LEFT_ANCHOR_OFFSET,
                behavior: 'smooth',
            });
            clickScrollTimerRef.current = window.setTimeout(() => {
                isClickScrollingRef.current = false;
                normalizeScrollToMiddle();
            }, 480);
        }
    };

    const handleSignScroll = () => {
        if (isAdjustingLoopRef.current || isClickScrollingRef.current) return;
        const scroller = signScrollerRef.current;
        if (!scroller || loopedGroups.length === 0) return;

        // Wrap seamlessly when crossing into prefix/suffix copies
        if (shouldLoop) {
            const cycleW = getCycleWidth();
            if (cycleW > 0) {
                if (scroller.scrollLeft < cycleW * 0.5) {
                    isAdjustingLoopRef.current = true;
                    scroller.scrollLeft += cycleW;
                    requestAnimationFrame(() => {
                        isAdjustingLoopRef.current = false;
                    });
                } else if (scroller.scrollLeft >= cycleW * 1.5) {
                    isAdjustingLoopRef.current = true;
                    scroller.scrollLeft -= cycleW;
                    requestAnimationFrame(() => {
                        isAdjustingLoopRef.current = false;
                    });
                }
            }
        }

        const anchorLeft = scroller.scrollLeft + LEFT_ANCHOR_OFFSET;
        let closestFlatIdx = 0;
        let minDist = Infinity;

        for (let i = 0; i < loopedGroups.length; i++) {
            const btn = itemRefs.current[i];
            if (!btn) continue;
            const dist = Math.abs(btn.offsetLeft - anchorLeft);
            if (dist < minDist) {
                minDist = dist;
                closestFlatIdx = i;
            }
        }

        setActiveFlatIndex(closestFlatIdx);
        const closestName = loopedGroups[closestFlatIdx]?.sign.name;
        if (closestName && closestName !== selectedSignName) {
            setSelectedSignName(closestName);
        }
    };

    const isDark = theme === 'dark';

    return (
        <div
            className="animate-fade-in"
            style={{
                maxWidth: '960px',
                margin: '0 auto',
                padding: '0 var(--spacing-sm) var(--spacing-2xl)',
            }}
        >
            {/* Page Header */}
            <div style={{ textAlign: 'left', marginBottom: 'var(--spacing-lg)' }}>
                <h1
                    style={{
                        fontSize: 'clamp(1.6rem, 4.5vw, 2.25rem)',
                        fontWeight: 800,
                        letterSpacing: '-0.03em',
                        marginBottom: '6px',
                    }}
                >
                    {t('Chinese Sign Directory')}
                </h1>
                <p
                    style={{
                        color: 'var(--text-secondary)',
                        fontSize: 'clamp(0.88rem, 2.3vw, 0.96rem)',
                        maxWidth: '540px',
                        margin: 0,
                    }}
                >
                    {t('Discover the founding Chinese zodiac year of countries and brands.')}
                </p>
            </div>

            {/* 1. Exported Profile Banner */}
            {exportedProfile && (
                <div
                    onClick={() => navigate('/')}
                    title={language === 'fr' ? 'Cliquer pour changer de profil' : 'Click to change profile'}
                    className="exported-profile-banner"
                    style={{ marginBottom: 'var(--spacing-md)' }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.35)';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    }}
                >
                    {exportedProfile.name ? (
                        <div className="exported-profile-item" style={{ maxWidth: '170px', overflow: 'hidden' }}>
                            <span className="exported-profile-label">
                                {language === 'fr' ? 'PROFIL' : 'PROFILE'}
                            </span>
                            <div className="exported-profile-stat-val" style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={exportedProfile.name}>
                                {exportedProfile.name}
                            </div>
                        </div>
                    ) : (
                        <div className="exported-profile-item">
                            <span className="exported-profile-label">
                                {language === 'fr' ? 'DATE DE NAISSANCE' : 'BIRTH DATE'}
                            </span>
                            <div className="exported-profile-date">
                                <span style={{ fontSize: '15px', lineHeight: 1, display: 'inline-flex', alignItems: 'center' }}>🗓️</span>
                                <span>
                                    {(() => {
                                        try {
                                            const dt = new Date(2000, exportedProfile.month - 1, exportedProfile.day);
                                            dt.setFullYear(exportedProfile.year, exportedProfile.month - 1, exportedProfile.day);
                                            const locale = language === 'fr' ? 'fr-FR' : 'en-US';
                                            const options: Intl.DateTimeFormatOptions = {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            };
                                            return exportedProfile.year <= 0
                                                ? new Intl.DateTimeFormat(locale, options)
                                                    .formatToParts(dt)
                                                    .map(p => (p.type === 'year' ? String(exportedProfile.year) : p.value))
                                                    .join('')
                                                : dt.toLocaleDateString(locale, options);
                                        } catch {
                                            return `${exportedProfile.day}/${exportedProfile.month}/${exportedProfile.year}`;
                                        }
                                    })()}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="exported-profile-item">
                        <span className="exported-profile-label">
                            {language === 'fr' ? 'CHEMIN DE VIE' : 'LIFE PATH'}
                        </span>
                        <div className="exported-profile-stat-val" style={{ fontSize: 'clamp(0.95rem, 2.5vw, 1.15rem)', fontWeight: 800 }}>
                            {exportedProfile.lifepath}
                        </div>
                    </div>

                    <div className="exported-profile-item">
                        <span className="exported-profile-label">
                            {language === 'fr' ? 'SIGNE DE TERRE' : 'EARTH SIGN'}
                        </span>
                        <div className="exported-profile-stat-val">
                            <EarthSignEmoji sign={exportedProfile.earthSign} size={16} />
                            <span>
                                {t(exportedProfile.earthSign.name)}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* 1b. Top Search Bar */}
            <div
                style={{
                    position: 'relative',
                    marginBottom: 'var(--spacing-md)',
                }}
            >
                    <Search
                        size={18}
                        style={{
                            position: 'absolute',
                            left: '14px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-tertiary)',
                            pointerEvents: 'none',
                        }}
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('Search brands, countries or signs...')}
                        className="input-field"
                        style={{
                            width: '100%',
                            padding: '12px 40px 12px 42px',
                            fontSize: '0.98rem',
                            borderRadius: 'var(--radius-lg)',
                            background: 'var(--bg-main)',
                            border: '1px solid var(--border-color)',
                            boxShadow: 'var(--shadow-sm)',
                        }}
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear search"
                            style={{
                                position: 'absolute',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--text-tertiary)',
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

            {/* 2. Horizontally Ordered Category Boxes */}
            <div
                className="no-scrollbar"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'nowrap',
                    overflowX: 'auto',
                    gap: '10px',
                    marginBottom: 'var(--spacing-md)',
                }}
            >
                {SEARCH_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = cat.id === activeCategory;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveCategory(cat.id)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '10px 16px',
                                borderRadius: 'var(--radius-lg)',
                                border: isActive
                                    ? '1px solid var(--text-main)'
                                    : '1px solid var(--border-color)',
                                background: isActive ? 'var(--text-main)' : 'var(--bg-main)',
                                color: isActive ? 'var(--bg-main)' : 'var(--text-main)',
                                fontSize: '0.9rem',
                                fontWeight: isActive ? 700 : 500,
                                boxShadow: isActive ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                                transition: 'all 0.2s ease',
                                flexShrink: 0,
                                whiteSpace: 'nowrap',
                            }}
                        >
                            <Icon size={16} strokeWidth={isActive ? 2.3 : 1.9} />
                            <span>{t(cat.labelKey)}</span>
                            <span
                                style={{
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                    padding: '1px 7px',
                                    borderRadius: 'var(--radius-full)',
                                    background: isActive
                                        ? isDark
                                            ? 'rgba(18, 18, 18, 0.16)'
                                            : 'rgba(255, 255, 255, 0.2)'
                                        : 'var(--bg-tertiary)',
                                    color: isActive ? 'var(--bg-main)' : 'var(--text-secondary)',
                                }}
                            >
                                {cat.items.length}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* 3. Compatible / Incompatible Sections (when exported) OR 12-Sign Scroller */}
            {exportedProfile ? (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '24px',
                        marginBottom: 'var(--spacing-lg)',
                        borderBottom: '1px solid var(--border-color)',
                        paddingLeft: `${LEFT_ANCHOR_OFFSET}px`,
                    }}
                >
                    {(['compatible', 'incompatible'] as const).map((section) => {
                        const isSelected = compatSection === section;
                        const count = section === 'compatible' ? compatGroups.compatible.length : compatGroups.incompatible.length;
                        const accentColor = section === 'compatible' ? 'var(--accent-dark-green)' : 'var(--accent-red)';
                        return (
                            <button
                                key={section}
                                type="button"
                                onClick={() => setCompatSection(section)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '6px 4px 10px',
                                    marginBottom: '-1px',
                                    background: 'transparent',
                                    border: 'none',
                                    borderBottom: isSelected ? `2px solid ${accentColor}` : '2px solid transparent',
                                    color: isSelected ? accentColor : 'var(--text-secondary)',
                                    fontSize: isSelected ? '1rem' : '0.92rem',
                                    fontWeight: isSelected ? 700 : 500,
                                    opacity: isSelected ? 1 : 0.65,
                                    transition: 'opacity 0.2s ease, color 0.18s ease, border-color 0.2s ease',
                                    cursor: 'pointer',
                                }}
                            >
                                <span>{t(section === 'compatible' ? 'Compatible' : 'Incompatible')}</span>
                                <span
                                    style={{
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        color: isSelected ? accentColor : 'var(--text-tertiary)',
                                    }}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            ) : (
                loopedGroups.length > 0 && (
                    <div
                        style={{
                            position: 'relative',
                            marginBottom: 'var(--spacing-lg)',
                            borderBottom: '1px solid var(--border-color)',
                        }}
                    >
                    {/* Fixed Left Underline Indicator */}
                    <div
                        aria-hidden="true"
                        style={{
                            position: 'absolute',
                            left: `${LEFT_ANCHOR_OFFSET}px`,
                            bottom: '-1px',
                            height: '2px',
                            width: `${activeIndicatorWidth}px`,
                            background: 'var(--text-main)',
                            transition: 'width 0.2s ease',
                            zIndex: 2,
                            pointerEvents: 'none',
                        }}
                    />

                    <div
                        ref={signScrollerRef}
                        onScroll={handleSignScroll}
                        className="no-scrollbar"
                        style={{
                            display: 'flex',
                            alignItems: 'baseline',
                            gap: '20px',
                            overflowX: 'auto',
                            WebkitOverflowScrolling: 'touch',
                            scrollSnapType: 'x proximity',
                            scrollPaddingLeft: `${LEFT_ANCHOR_OFFSET}px`,
                            padding: `4px ${shouldLoop ? '16px' : '60%'} 10px ${LEFT_ANCHOR_OFFSET}px`,
                        }}
                    >
                        {loopedGroups.map(({ sign, items }, flatIdx) => {
                            const isSelected = flatIdx === activeFlatIndex;
                            const dist = Math.abs(flatIdx - activeFlatIndex);
                            const itemOpacity = isSelected ? 1 : Math.max(0.35, 1 - dist * 0.15);

                            return (
                                <button
                                    key={`${sign.id}-${flatIdx}`}
                                    ref={(el) => {
                                        itemRefs.current[flatIdx] = el;
                                    }}
                                    type="button"
                                    onClick={() => handleSelectSign(flatIdx, sign.name)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '4px 4px',
                                        background: 'transparent',
                                        border: 'none',
                                        color: isSelected
                                            ? 'var(--text-main)'
                                            : 'var(--text-secondary)',
                                        fontSize: isSelected ? '1rem' : '0.92rem',
                                        fontWeight: isSelected ? 700 : 500,
                                        opacity: itemOpacity,
                                        transition: 'opacity 0.2s ease, color 0.18s ease',
                                        flexShrink: 0,
                                        whiteSpace: 'nowrap',
                                        scrollSnapAlign: 'start',
                                    }}
                                >
                                    <EarthSignEmoji sign={sign} size={17} />
                                    <span>{t(sign.name)}</span>
                                    <span
                                        style={{
                                            fontSize: '0.75rem',
                                            fontWeight: 500,
                                            color: isSelected
                                                ? 'var(--text-secondary)'
                                                : 'var(--text-tertiary)',
                                        }}
                                    >
                                        {items.length}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}

            {/* 4. Selected Sign / Compatibility Results Grid */}
            {displayedEntries.length === 0 ? (
                <div
                    className="card"
                    style={{
                        textAlign: 'center',
                        padding: 'var(--spacing-2xl) var(--spacing-md)',
                        color: 'var(--text-secondary)',
                    }}
                >
                    {!activeCategory
                        ? (language === 'fr' ? 'Sélectionner une catégorie' : 'Select a category')
                        : t('No matching entries found.')}
                </div>
            ) : (
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: 'clamp(10px, 2.5vw, 18px)',
                    }}
                >
                    {displayedEntries.map(({ item, signObj, compat }) => {
                        const displayName = item.isFlag ? t(item.name) : item.name;
                        const foundedText = item.year
                            ? `${t('Founded in')} ${item.year}`
                            : t('Founding year unknown');
                        const compatBorderColor = compat
                            ? compat === 'Enemy'
                                ? 'var(--accent-red)'
                                : 'var(--accent-dark-green)'
                            : null;
                        const compatLabel = compat
                            ? t(compat === 'Friend' ? 'Trine' : compat)
                            : null;

                        const fadeGradient = isDark
                            ? 'linear-gradient(to top, rgba(18, 18, 18, 0.94) 0%, rgba(18, 18, 18, 0.72) 22%, rgba(18, 18, 18, 0.32) 38%, rgba(18, 18, 18, 0) 54%)'
                            : 'linear-gradient(to top, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.72) 22%, rgba(255, 255, 255, 0.32) 38%, rgba(255, 255, 255, 0) 54%)';

                        return (
                            <div
                                key={item.id}
                                style={{
                                    position: 'relative',
                                    aspectRatio: '1 / 1',
                                    width: '100%',
                                    borderRadius: 'var(--radius-lg)',
                                    border: compatBorderColor
                                        ? `2px solid ${compatBorderColor}`
                                        : '1px solid var(--border-color)',
                                    background: 'var(--bg-main)',
                                    boxShadow: 'var(--shadow-sm)',
                                    overflow: 'hidden',
                                    transition:
                                        'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                    if (!compatBorderColor) {
                                        e.currentTarget.style.borderColor = 'var(--border-hover)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                                    if (!compatBorderColor) {
                                        e.currentTarget.style.borderColor = 'var(--border-color)';
                                    }
                                }}
                            >
                                {compatLabel && compatBorderColor && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            top: '10px',
                                            left: '10px',
                                            zIndex: 4,
                                            background: compatBorderColor,
                                            color: '#fff',
                                            fontSize: 'clamp(0.62rem, 1.8vw, 0.72rem)',
                                            fontWeight: 700,
                                            padding: '2px 8px',
                                            borderRadius: '12px',
                                            whiteSpace: 'nowrap',
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
                                        }}
                                    >
                                        {compatLabel}
                                    </div>
                                )}
                                {/* Full-Bleed Image + Bottom Fade Layer */}
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        pointerEvents: 'none',
                                        background: !item.isFullBleed && item.whiteBg ? '#ffffff' : undefined,
                                    }}
                                >
                                    {item.image &&
                                        (item.isFullBleed ? (
                                            <img
                                                src={item.image}
                                                alt={
                                                    item.isFlag
                                                        ? `${displayName} flag`
                                                        : `${displayName} logo`
                                                }
                                                loading="lazy"
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    objectPosition: 'center',
                                                    display: 'block',
                                                }}
                                            />
                                        ) : (
                                            <>
                                                {/* Ambient background fill for transparent logos without whiteBg */}
                                                {!item.whiteBg && (
                                                    <img
                                                        src={item.image}
                                                        alt=""
                                                        aria-hidden="true"
                                                        loading="lazy"
                                                        style={{
                                                            position: 'absolute',
                                                            inset: 0,
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'cover',
                                                            filter: `${item.invertInDark && isDark ? 'invert(1) ' : ''}blur(16px) saturate(1.25)`,
                                                            transform: 'scale(1.2)',
                                                            opacity: isDark ? 0.22 : 0.16,
                                                        }}
                                                    />
                                                )}
                                                {/* Crisp foreground transparent logo */}
                                                <img
                                                    src={item.image}
                                                    alt={`${displayName} logo`}
                                                    loading="lazy"
                                                    style={{
                                                        position: 'relative',
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'contain',
                                                        objectPosition: 'center',
                                                        padding: '14% 14% 30% 14%',
                                                        display: 'block',
                                                        filter:
                                                            !item.whiteBg && item.invertInDark && isDark
                                                                ? 'invert(1) brightness(0.96)'
                                                                : undefined,
                                                    }}
                                                />
                                            </>
                                        ))}

                                    {/* Bottom Readability Fade */}
                                    <div
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            background: fadeGradient,
                                        }}
                                    />
                                </div>

                                {/* Left-Aligned Bottom Text Content */}
                                <div
                                    style={{
                                        position: 'relative',
                                        zIndex: 2,
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'flex-end',
                                        alignItems: 'flex-start',
                                        textAlign: 'left',
                                        padding:
                                            'clamp(10px, 2.5vw, 16px) clamp(48px, 12vw, 62px) clamp(10px, 2.5vw, 15px) clamp(12px, 2.5vw, 16px)',
                                    }}
                                >
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            fontSize: 'clamp(0.88rem, 2.4vw, 1.05rem)',
                                            lineHeight: 1.2,
                                            color: 'var(--text-main)',
                                            letterSpacing: '-0.01em',
                                            textShadow: isDark
                                                ? '0 1px 4px rgba(0,0,0,0.6)'
                                                : '0 1px 4px rgba(255,255,255,0.8)',
                                            display: '-webkit-box',
                                            WebkitLineClamp: 2,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        {displayName}
                                    </div>
                                    <div
                                        style={{
                                            marginTop: '3px',
                                            fontSize: 'clamp(0.7rem, 1.8vw, 0.8rem)',
                                            fontWeight: 500,
                                            color: 'var(--text-secondary)',
                                        }}
                                    >
                                        {foundedText}
                                    </div>
                                </div>

                                {/* Life Path (if exact date known) & Chinese Sign Emoji Inside Box on Bottom-Right */}
                                <div
                                    style={{
                                        position: 'absolute',
                                        right: 'clamp(10px, 2.5vw, 14px)',
                                        bottom: 'clamp(10px, 2.5vw, 14px)',
                                        zIndex: 3,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'flex-end',
                                        gap: '2px',
                                        pointerEvents: 'none',
                                        userSelect: 'none',
                                    }}
                                >
                                    {item.lifepathLabel && (() => {
                                        const slashIdx = item.lifepathLabel.indexOf('/');
                                        const unreducedPart = slashIdx !== -1 ? item.lifepathLabel.slice(0, slashIdx + 1) : '';
                                        const reducedPart = slashIdx !== -1 ? item.lifepathLabel.slice(slashIdx + 1) : item.lifepathLabel;
                                        return (
                                            <span
                                                style={{
                                                    fontSize: 'clamp(1.45rem, 3.8vw, 1.9rem)',
                                                    fontWeight: 800,
                                                    lineHeight: 1,
                                                    letterSpacing: '-0.03em',
                                                    color: 'var(--text-main)',
                                                    textShadow: isDark
                                                        ? '0 2px 8px rgba(0, 0, 0, 0.8)'
                                                        : '0 2px 8px rgba(255, 255, 255, 0.9)',
                                                    filter: 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.22))',
                                                }}
                                            >
                                                {unreducedPart && (
                                                    <span style={{ color: 'var(--text-secondary)' }}>
                                                        {unreducedPart}
                                                    </span>
                                                )}
                                                {reducedPart}
                                            </span>
                                        );
                                    })()}
                                    <span
                                        title={
                                            language === 'fr'
                                                ? `${t(signObj.name)}`
                                                : signObj.name
                                        }
                                        aria-hidden="true"
                                        style={{
                                            fontSize: 'clamp(2.1rem, 5.5vw, 2.75rem)',
                                            lineHeight: 1,
                                            filter: 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.22))',
                                        }}
                                    >
                                        {signObj.emoji}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
