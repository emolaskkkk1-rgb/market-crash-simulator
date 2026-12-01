'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';

interface CountryMeta {
  code: string;
  numId: string;
  name: string;
  nameKa: string;
  region: string;
  color: string;
}

const GEORGIAN_NAMES: Record<string, string> = {
  GEO: 'საქართველო',
  USA: 'აშშ',
  DEU: 'გერმანია',
  GBR: 'დიდი ბრიტანეთი',
  FRA: 'საფრანგეთი',
  ITA: 'იტალია',
  ESP: 'ესპანეთი',
  EST: 'ესტონეთი',
  LVA: 'ლატვია',
  LTU: 'ლიეტუვა',
  POL: 'პოლონეთი',
  UKR: 'უკრაინა',
  TUR: 'თურქეთი',
  ARM: 'სომხეთი',
  AZE: 'აზერბაიჯანი',
  JPN: 'იაპონია',
  CHN: 'ჩინეთი',
  IND: 'ინდოეთი',
  BRA: 'ბრაზილია',
  CAN: 'კანადა',
  AUS: 'ავსტრალია',
  KOR: 'სამხრეთ კორეა',
  NOR: 'ნორვეგია',
  SWE: 'შვედეთი',
  CHE: 'შვეიცარია',
  NLD: 'ნიდერლანდები',
  CAF: 'ცენტრალური აფრიკის რესპ.',
};

const PALETTE = [
  '#F59E0B', '#38BDF8', '#34D399', '#A78BFA', '#F472B6',
  '#2DD4BF', '#FB7185', '#60A5FA', '#FBBF24', '#10B981',
  '#818CF8', '#E879F9', '#22D3EE', '#FB923C', '#A3E635',
];

function getCountryColor(code: string) {
  if (code === 'GEO') return '#F59E0B';
  if (code === 'USA') return '#38BDF8';
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = code.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

// ISO-3166-1 numeric to ISO3 mapping for world-atlas countries
const NUM_TO_ISO3: Record<string, string> = {
  '004': 'AFG', '008': 'ALB', '012': 'DZA', '024': 'AGO', '032': 'ARG', '036': 'AUS',
  '040': 'AUT', '031': 'AZE', '044': 'BHS', '050': 'BGD', '051': 'ARM', '056': 'BEL',
  '064': 'BTN', '068': 'BOL', '070': 'BIH', '072': 'BWA', '076': 'BRA', '084': 'BLZ',
  '090': 'SLB', '096': 'BRN', '100': 'BGR', '104': 'MMR', '108': 'BDI', '112': 'BLR',
  '116': 'KHM', '120': 'CMR', '124': 'CAN', '140': 'CAF', '144': 'LKA', '148': 'TCD',
  '152': 'CHL', '156': 'CHN', '170': 'COL', '178': 'COG', '180': 'COD', '188': 'CRI',
  '191': 'HRV', '192': 'CUB', '196': 'CYP', '203': 'CZE', '204': 'BEN', '208': 'DNK',
  '214': 'DOM', '218': 'ECU', '222': 'SLV', '226': 'GNQ', '231': 'ETH', '232': 'ERI',
  '233': 'EST', '242': 'FJI', '246': 'FIN', '250': 'FRA', '262': 'DJI', '266': 'GAB',
  '268': 'GEO', '270': 'GMB', '275': 'PSE', '276': 'DEU', '288': 'GHA', '300': 'GRC',
  '304': 'GRL', '320': 'GTM', '324': 'GIN', '328': 'GUY', '332': 'HTI', '340': 'HND',
  '348': 'HUN', '352': 'ISL', '356': 'IND', '360': 'IDN', '364': 'IRN', '368': 'IRQ',
  '372': 'IRL', '376': 'ISR', '380': 'ITA', '384': 'CIV', '388': 'JAM', '392': 'JPN',
  '398': 'KAZ', '400': 'JOR', '404': 'KEN', '408': 'PRK', '410': 'KOR', '414': 'KWT',
  '417': 'KGZ', '418': 'LAO', '422': 'LBN', '426': 'LSO', '428': 'LVA', '430': 'LBR',
  '434': 'LBY', '440': 'LTU', '442': 'LUX', '450': 'MDG', '454': 'MWI', '458': 'MYS',
  '466': 'MLI', '478': 'MRT', '484': 'MEX', '496': 'MNG', '498': 'MDA', '499': 'MNE',
  '504': 'MAR', '508': 'MOZ', '512': 'OMN', '516': 'NAM', '524': 'NPL', '528': 'NLD',
  '540': 'NCL', '548': 'VUT', '554': 'NZL', '558': 'NIC', '562': 'NER', '566': 'NGA',
  '578': 'NOR', '586': 'PAK', '591': 'PAN', '598': 'PNG', '600': 'PRY', '604': 'PER',
  '608': 'PHL', '616': 'POL', '620': 'PRT', '624': 'GNB', '626': 'TLS', '630': 'PRI',
  '634': 'QAT', '642': 'ROU', '643': 'RUS', '646': 'RWA', '682': 'SAU', '686': 'SEN',
  '688': 'SRB', '694': 'SLE', '703': 'SVK', '704': 'VNM', '705': 'SVN', '706': 'SOM',
  '710': 'ZAF', '716': 'ZWE', '724': 'ESP', '728': 'SSD', '729': 'SDN', '740': 'SUR',
  '748': 'SWZ', '752': 'SWE', '756': 'CHE', '760': 'SYR', '762': 'TJK', '764': 'THA',
  '768': 'TGO', '780': 'TTO', '784': 'ARE', '788': 'TUN', '792': 'TUR', '795': 'TKM',
  '800': 'UGA', '804': 'UKR', '807': 'MKD', '818': 'EGY', '826': 'GBR', '834': 'TZA',
  '840': 'USA', '854': 'BFA', '858': 'URY', '860': 'UZB', '862': 'VEN', '887': 'YEM',
  '894': 'ZMB',
};

const YEARS = Array.from({ length: 30 }, (_, i) => 1995 + i);

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return '';
  return points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + point.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${point.y}, ${point.x} ${point.y}`;
  }, '');
}

export default function MacroCharts() {
  const [indicator, setIndicator] = useState<'gdp' | 'inflation'>('gdp');
  const [viewMode, setViewMode] = useState<'line' | 'bar' | 'map' | 'table'>('map');
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['GEO', 'USA']);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [yearIndex, setYearIndex] = useState<number>(YEARS.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showDrawer, setShowDrawer] = useState<boolean>(true);
  const [hoveredMapCountry, setHoveredMapCountry] = useState<{
    name: string;
    code?: string;
    val?: number;
    yearly?: Record<number, number>;
    x: number;
    y: number;
  } | null>(null);

  // Global cache for ALL countries: { [indicator]: { [iso3]: { [year]: value } } }
  const [dataCache, setDataCache] = useState<Record<string, Record<string, Record<number, number>>>>({
    gdp: {},
    inflation: {},
  });
  const [countryDirectory, setCountryDirectory] = useState<Record<string, CountryMeta>>({});
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeYear = YEARS[yearIndex];
  const wbCode = indicator === 'gdp' ? 'NY.GDP.MKTP.KD.ZG' : 'FP.CPI.TOTL.ZG';

  // Build world map paths from TopoJSON
  const mapFeatures = useMemo(() => {
    const topo = worldAtlas as any;
    const geoJson = topojson.feature(topo, topo.objects.countries) as any;
    const projection = geoNaturalEarth1().scale(155).translate([430, 175]);
    const pathGenerator = geoPath().projection(projection);

    return (geoJson.features || [])
      .filter((f: any) => String(f.id) !== '010')
      .map((f: any) => {
        const numId = String(f.id).padStart(3, '0');
        const iso3 = NUM_TO_ISO3[numId];
        return {
          id: numId,
          iso3,
          name: f.properties?.name || 'Country',
          d: pathGenerator(f) || '',
        };
      });
  }, []);

  // Fetch ALL countries from World Bank API at once (with pagination)
  useEffect(() => {
    if (Object.keys(dataCache[indicator] || {}).length > 50) return;

    let cancelled = false;
    setLoadingData(true);

    async function fetchAllCountries() {
      try {
        const firstRes = await fetch(
          `https://api.worldbank.org/v2/country/all/indicator/${wbCode}?date=1995:2024&format=json&per_page=4000&page=1`
        );
        const firstJson = await firstRes.json();
        if (cancelled || !Array.isArray(firstJson) || !Array.isArray(firstJson[1])) return;

        const totalPages = Math.min(firstJson[0]?.pages || 1, 3);
        let allRows = [...firstJson[1]];

        if (totalPages > 1) {
          const restPromises = [];
          for (let p = 2; p <= totalPages; p++) {
            restPromises.push(
              fetch(
                `https://api.worldbank.org/v2/country/all/indicator/${wbCode}?date=1995:2024&format=json&per_page=4000&page=${p}`
              ).then((r) => r.json())
            );
          }
          const restResults = await Promise.all(restPromises);
          for (const r of restResults) {
            if (Array.isArray(r) && Array.isArray(r[1])) {
              allRows = allRows.concat(r[1]);
            }
          }
        }

        const nextValues: Record<string, Record<number, number>> = {};
        const nextDir: Record<string, CountryMeta> = { ...countryDirectory };
        const validIsoSet = new Set(Object.values(NUM_TO_ISO3));

        for (const row of allRows) {
          const iso3 = row.countryiso3code;
          if (!iso3 || !validIsoSet.has(iso3)) continue;

          if (!nextDir[iso3]) {
            const enName = row.country?.value || iso3;
            nextDir[iso3] = {
              code: iso3,
              numId: '',
              name: enName,
              nameKa: GEORGIAN_NAMES[iso3] || enName,
              region: 'World',
              color: getCountryColor(iso3),
            };
          }

          const yr = Number(row.date);
          if (row.value !== null && !isNaN(yr)) {
            if (!nextValues[iso3]) nextValues[iso3] = {};
            nextValues[iso3][yr] = Number(row.value.toFixed(2));
          }
        }

        if (!cancelled) {
          setCountryDirectory(nextDir);
          setDataCache((prev) => ({
            ...prev,
            [indicator]: nextValues,
          }));
        }
      } catch {
        // ignore network hiccups
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }

    fetchAllCountries();
    return () => {
      cancelled = true;
    };
  }, [indicator, wbCode]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setYearIndex((prev) => {
        if (prev >= YEARS.length - 1) {
          setIsPlaying(false);
          return YEARS.length - 1;
        }
        return prev + 1;
      });
    }, 320);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!isPlaying && yearIndex >= YEARS.length - 1) {
      setYearIndex(0);
    }
    setIsPlaying((p) => !p);
  };

  const toggleCountry = (code: string) => {
    if (!code) return;
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev, code];
    });
  };

  const allCountriesList = useMemo(() => {
    const list = Object.values(countryDirectory);
    if (list.length > 0) {
      return list.sort((a, b) => {
        const aSel = selectedCodes.includes(a.code) ? 0 : 1;
        const bSel = selectedCodes.includes(b.code) ? 0 : 1;
        if (aSel !== bSel) return aSel - bSel;
        return a.nameKa.localeCompare(b.nameKa);
      });
    }
    return [
      { code: 'GEO', numId: '268', name: 'Georgia', nameKa: 'საქართველო', region: 'World', color: '#F59E0B' },
      { code: 'USA', numId: '840', name: 'United States', nameKa: 'აშშ', region: 'World', color: '#38BDF8' },
    ];
  }, [countryDirectory, selectedCodes]);

  const filteredCountries = allCountriesList.filter((c) => {
    const q = searchQuery.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.nameKa.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
  });

  const currentSeries = selectedCodes.map((code) => {
    const meta = countryDirectory[code] || {
      code,
      numId: '',
      name: code,
      nameKa: GEORGIAN_NAMES[code] || code,
      region: 'World',
      color: getCountryColor(code),
    };
    const yearly = dataCache[indicator]?.[code] || {};
    return { meta, yearly };
  });

  const allVals = currentSeries.flatMap((s) =>
    YEARS.map((y) => s.yearly[y]).filter((v): v is number => v !== undefined)
  );
  const minVal = allVals.length ? Math.floor(Math.min(...allVals, 0) - 2) : -10;
  const maxVal = allVals.length ? Math.ceil(Math.max(...allVals, 5) + 2) : 15;
  const range = maxVal - minVal || 1;

  const width = 760;
  const height = 320;
  const padL = 44;
  const padR = 20;
  const padT = 24;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const getX = (idx: number) => padL + (idx / (YEARS.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minVal) / range) * plotH;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current || isPlaying) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clamped = Math.max(padL, Math.min(width - padR, relX));
    const idx = Math.round(((clamped - padL) / plotW) * (YEARS.length - 1));
    setYearIndex(Math.max(0, Math.min(YEARS.length - 1, idx)));
  };

  const getCountryFill = (iso3?: string) => {
    if (!iso3) return '#151B28';
    const val = dataCache[indicator]?.[iso3]?.[activeYear];
    const isSelected = selectedCodes.includes(iso3);
    if (val === undefined) return isSelected ? '#334155' : '#182030';
    if (indicator === 'gdp') {
      if (val < -2) return isSelected ? '#F43F5E' : '#BE123C';
      if (val < 0) return isSelected ? '#FB7185' : '#881337';
      if (val >= 5) return isSelected ? '#10B981' : '#047857';
      if (val >= 2) return isSelected ? '#38BDF8' : '#0284C7';
      return isSelected ? '#7DD3FC' : '#075985';
    } else {
      if (val >= 10) return isSelected ? '#F43F5E' : '#BE123C';
      if (val >= 5) return isSelected ? '#F59E0B' : '#B45309';
      if (val >= 2) return isSelected ? '#38BDF8' : '#0284C7';
      return isSelected ? '#10B981' : '#065F46';
    }
  };

  // Helper to build mini sparkline inside Map Hover Tooltip
  const renderTooltipSparkline = (yearly?: Record<number, number>) => {
    if (!yearly) return null;
    const entries = YEARS.map((y, idx) => ({ y, idx, v: yearly[y] })).filter(
      (item): item is { y: number; idx: number; v: number } => item.v !== undefined
    );
    if (entries.length < 2) return null;

    const minV = Math.min(...entries.map((e) => e.v));
    const maxV = Math.max(...entries.map((e) => e.v));
    const r = maxV - minV || 1;
    const w = 170;
    const h = 38;
    const pts = entries.map((e) => ({
      x: (e.idx / (YEARS.length - 1)) * w,
      y: h - 4 - ((e.v - minV) / r) * (h - 8),
    }));
    const activeEntry = entries.find((e) => e.y === activeYear);

    return (
      <div className="mt-2 pt-2 border-t border-white/10">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9 overflow-visible">
          <path d={buildSmoothPath(pts)} fill="none" stroke="#F59E0B" strokeWidth="1.5" />
          {activeEntry && (
            <circle
              cx={(activeEntry.idx / (YEARS.length - 1)) * w}
              cy={h - 4 - ((activeEntry.v - minV) / r) * (h - 8)}
              r="3"
              fill="#F59E0B"
            />
          )}
        </svg>
        <div className="flex justify-between text-[9px] font-mono text-zinc-500 mt-0.5">
          <span>1995</span>
          <span>2024</span>
        </div>
      </div>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      className="mx-auto mb-16 max-w-5xl px-4"
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D1017]/95 p-5 sm:p-7 shadow-2xl backdrop-blur-xl">
        <div className="pointer-events-none absolute -top-px left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400">
                WORLD BANK & OWID • GLOBAL MACRO EXPLORER ({allCountriesList.length} ქვეყანა)
              </span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              {indicator === 'gdp'
                ? 'მშპ-ს წლიური ზრდა (1995–2024)'
                : 'სამომხმარებლო ინფლაცია CPI (1995–2024)'}
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              დააჭირეთ მსოფლიოს ნებისმიერ ქვეყანას რუკაზე ან მოძებნეთ ფილტრში; გაუშვით Play Time-Lapse.
            </p>
          </div>

          <div className="relative flex rounded-xl border border-white/10 bg-[#131722] p-1 self-start">
            {([
              { id: 'gdp', label: 'მშპ-ს ზრდა (GDP)' },
              { id: 'inflation', label: 'ინფლაცია (CPI)' },
            ] as const).map((tab) => {
              const active = indicator === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIndicator(tab.id)}
                  className={`relative z-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="indicatorPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-sky-400"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/[0.07] py-3 mb-5">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'map', label: '🌍 Map' },
              { id: 'line', label: '📈 Line' },
              { id: 'bar', label: '📊 Bar' },
              { id: 'table', label: '📋 Table' },
            ] as const).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  viewMode === mode.id
                    ? 'bg-white/15 text-white border border-white/20'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowDrawer((s) => !s)}
            className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            ✎ ქვეყნების ფილტრი ({selectedCodes.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={showDrawer ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#131722]/80 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">წელი:</span>
                <span className="font-mono text-base font-bold text-white">{activeYear}</span>
                {loadingData && (
                  <span className="text-[11px] text-sky-400 animate-pulse">
                    იტვირთება ყველა ქვეყანა...
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {currentSeries.map(({ meta, yearly }) => {
                  const val = yearly[activeYear];
                  return (
                    <div key={meta.code} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span className="text-zinc-300">{meta.nameKa}:</span>
                      <span className="font-mono font-bold text-white">
                        {val !== undefined ? `${val > 0 ? '+' : ''}${val}%` : 'N/A'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative rounded-xl border border-white/[0.07] bg-[#080B11] p-3 sm:p-4 min-h-[340px] flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {viewMode === 'map' && (
                  <motion.div
                    key="map"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative"
                    onMouseLeave={() => setHoveredMapCountry(null)}
                  >
                    <svg viewBox="0 0 860 350" className="w-full h-[270px] sm:h-[325px] select-none">
                      <g>
                        {mapFeatures.map((feat: any) => {
                          const iso3 = feat.iso3 as string | undefined;
                          const isSelected = iso3 ? selectedCodes.includes(iso3) : false;
                          const yearly = iso3 ? dataCache[indicator]?.[iso3] : undefined;
                          const val = yearly?.[activeYear];
                          const meta = iso3 ? countryDirectory[iso3] : undefined;

                          return (
                            <path
                              key={feat.id + feat.name}
                              d={feat.d}
                              fill={getCountryFill(iso3)}
                              stroke={isSelected ? '#FFFFFF' : '#090D16'}
                              strokeWidth={isSelected ? 1.2 : 0.45}
                              className={`transition-colors duration-200 ${
                                iso3 ? 'cursor-pointer hover:brightness-125' : 'opacity-60'
                              }`}
                              onClick={() => {
                                if (iso3) toggleCountry(iso3);
                              }}
                              onMouseMove={(e) => {
                                const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                                if (!rect) return;
                                setHoveredMapCountry({
                                  name: meta ? `${meta.nameKa} (${meta.name})` : feat.name,
                                  code: iso3,
                                  val,
                                  yearly,
                                  x: e.clientX - rect.left,
                                  y: e.clientY - rect.top,
                                });
                              }}
                            />
                          );
                        })}
                      </g>
                    </svg>

                    {/* OWID-Style Hover Card with Mini Historical Sparkline */}
                    {hoveredMapCountry && (
                      <div
                        style={{
                          left: Math.min(Math.max(hoveredMapCountry.x + 14, 10), 420),
                          top: Math.max(hoveredMapCountry.y - 70, 10),
                        }}
                        className="pointer-events-none absolute z-20 w-52 rounded-xl border border-white/15 bg-[#0D1017]/95 p-3 text-xs shadow-2xl backdrop-blur"
                      >
                        <div className="font-bold text-white leading-snug">
                          {hoveredMapCountry.name}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">{activeYear} წ.</div>
                        <div className="mt-1">
                          {hoveredMapCountry.val !== undefined ? (
                            <span
                              className={`font-mono text-base font-bold ${
                                hoveredMapCountry.val < 0 ? 'text-rose-400' : 'text-emerald-400'
                              }`}
                            >
                              {hoveredMapCountry.val > 0
                                ? `+${hoveredMapCountry.val}%`
                                : `${hoveredMapCountry.val}%`}
                            </span>
                          ) : (
                            <span className="text-[11px] text-zinc-500">მონაცემი არ არის</span>
                          )}
                        </div>
                        {renderTooltipSparkline(hoveredMapCountry.yearly)}
                      </div>
                    )}

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 px-1">
                      <span>დააჭირეთ ნებისმიერ ქვეყანას შესადარებლად ({activeYear} წ.)</span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-rose-600" /> &lt;0%
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> 0–5%
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> &gt;5%
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {viewMode === 'line' && (
                  <motion.div
                    key="line"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <svg
                      ref={svgRef}
                      viewBox={`0 0 ${width} ${height}`}
                      onPointerMove={handlePointerMove}
                      className="w-full h-[260px] sm:h-[310px] cursor-crosshair touch-none overflow-visible"
                    >
                      {[minVal, Math.round((minVal + maxVal) / 2), maxVal].map((v) => (
                        <g key={v}>
                          <line
                            x1={padL}
                            y1={getY(v)}
                            x2={width - padR}
                            y2={getY(v)}
                            stroke="rgba(255,255,255,0.06)"
                            strokeDasharray="4 4"
                          />
                          <text
                            x={padL - 8}
                            y={getY(v) + 4}
                            textAnchor="end"
                            className="fill-zinc-500 font-mono text-[10px]"
                          >
                            {v}%
                          </text>
                        </g>
                      ))}

                      {minVal < 0 && maxVal > 0 && (
                        <line
                          x1={padL}
                          y1={getY(0)}
                          x2={width - padR}
                          y2={getY(0)}
                          stroke="rgba(251, 113, 133, 0.35)"
                        />
                      )}

                      {YEARS.map((y, idx) =>
                        idx % 5 === 0 || idx === YEARS.length - 1 ? (
                          <text
                            key={y}
                            x={getX(idx)}
                            y={height - 10}
                            textAnchor="middle"
                            className={`font-mono text-[10px] ${
                              idx === yearIndex ? 'fill-white font-bold' : 'fill-zinc-500'
                            }`}
                          >
                            {y}
                          </text>
                        ) : null
                      )}

                      {currentSeries.map(({ meta, yearly }) => {
                        const pts = YEARS.map((y, i) =>
                          yearly[y] !== undefined ? { x: getX(i), y: getY(yearly[y]) } : null
                        ).filter((p): p is { x: number; y: number } => p !== null);

                        const activeVal = yearly[activeYear];
                        return (
                          <g key={meta.code}>
                            <path
                              d={buildSmoothPath(pts)}
                              fill="none"
                              stroke={meta.color}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                            {activeVal !== undefined && (
                              <circle
                                cx={getX(yearIndex)}
                                cy={getY(activeVal)}
                                r="5"
                                fill={meta.color}
                                stroke="#080B11"
                                strokeWidth="2"
                              />
                            )}
                          </g>
                        );
                      })}

                      <line
                        x1={getX(yearIndex)}
                        y1={padT}
                        x2={getX(yearIndex)}
                        y2={height - padB}
                        stroke="rgba(255,255,255,0.35)"
                      />
                    </svg>
                  </motion.div>
                )}

                {viewMode === 'bar' && (
                  <motion.div
                    key="bar"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3 py-2"
                  >
                    <div className="text-xs text-zinc-400 mb-2">
                      შედარება {activeYear} წლის მონაცემებით:
                    </div>
                    {currentSeries
                      .map(({ meta, yearly }) => ({ meta, val: yearly[activeYear] ?? 0 }))
                      .sort((a, b) => b.val - a.val)
                      .map(({ meta, val }) => {
                        const barPct = Math.min(
                          100,
                          Math.max(4, (Math.abs(val) / Math.max(Math.abs(maxVal), 15)) * 100)
                        );
                        return (
                          <div key={meta.code} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-zinc-200">
                                {meta.nameKa} ({meta.name})
                              </span>
                              <span
                                className={`font-mono font-bold ${
                                  val < 0 ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {val > 0 ? `+${val}%` : `${val}%`}
                              </span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-white/5 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${barPct}%` }}
                                transition={{ duration: 0.4 }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: val < 0 ? '#FB7185' : meta.color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </motion.div>
                )}

                {viewMode === 'table' && (
                  <motion.div
                    key="table"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="overflow-x-auto"
                  >
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-zinc-400">
                          <th className="py-2 px-3">ქვეყანა</th>
                          <th className="py-2 px-3 text-right">{activeYear} წ.</th>
                          <th className="py-2 px-3 text-right">2009 კრიზისი</th>
                          <th className="py-2 px-3 text-right">2020 COVID</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {currentSeries.map(({ meta, yearly }) => (
                          <tr key={meta.code} className="hover:bg-white/[0.03]">
                            <td className="py-2.5 px-3 font-medium text-white flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: meta.color }}
                              />
                              {meta.nameKa} ({meta.code})
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300">
                              {yearly[activeYear] !== undefined ? `${yearly[activeYear]}%` : 'N/A'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-zinc-300">
                              {yearly[2009] !== undefined ? `${yearly[2009]}%` : 'N/A'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-zinc-300">
                              {yearly[2020] !== undefined ? `${yearly[2020]}%` : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#131722] px-4 py-3">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                {isPlaying ? '❚❚' : '▶'}
              </button>
              <span className="font-mono text-xs text-zinc-400">{YEARS[0]}</span>
              <input
                type="range"
                min={0}
                max={YEARS.length - 1}
                value={yearIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setYearIndex(Number(e.target.value));
                }}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <span className="font-mono text-xs font-bold text-white">{activeYear}</span>
            </div>
          </div>

          {showDrawer && (
            <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#131722]/90 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    ADD / REMOVE COUNTRIES ({filteredCountries.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCodes(['GEO', 'USA'])}
                    className="text-[11px] text-amber-400 hover:underline"
                  >
                    Reset
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="ქვეყნის ძებნა (მაგ. Georgia, France...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#080B11] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none mb-3"
                />

                <div className="max-h-[295px] overflow-y-auto space-y-1.5 pr-1">
                  {filteredCountries.map((country) => {
                    const checked = selectedCodes.includes(country.code);
                    const val = dataCache[indicator]?.[country.code]?.[activeYear];
                    return (
                      <button
                        key={country.code}
                        type="button"
                        onClick={() => toggleCountry(country.code)}
                        className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${
                          checked
                            ? 'border-white/20 bg-white/10 text-white'
                            : 'border-white/5 bg-[#080B11]/60 text-zinc-400 hover:border-white/15'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span
                            className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border text-[10px]"
                            style={{
                              borderColor: country.color,
                              backgroundColor: checked ? country.color : 'transparent',
                              color: '#080B11',
                            }}
                          >
                            {checked ? '✓' : ''}
                          </span>
                          <span className="truncate">{country.nameKa}</span>
                        </div>
                        <span className="font-mono text-[11px] text-zinc-300 shrink-0">
                          {val !== undefined ? `${val}%` : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-zinc-500">
                წყარო: World Bank Open Data API (ყველა ქვეყანა)
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}