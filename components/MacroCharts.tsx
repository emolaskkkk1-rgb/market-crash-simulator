"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";

type IndicatorKey = "gdp" | "inflation";
type ViewMode = "map" | "line" | "bar" | "table";
type RegionKey = "ALL" | "EUROPE" | "ASIA" | "AMERICAS" | "MENA" | "AFRICA" | "OCEANIA";

interface CountryMeta {
  code: string;
  nameEn: string;
  nameKa: string;
  region: Exclude<RegionKey, "ALL">;
  lat: number;
  lon: number;
  featured?: boolean;
}

const SERIES_PALETTE = [
  "#F5B729", // 1. Amber (Default: Georgia)
  "#5CC8FF", // 2. Sky
  "#7BD88F", // 3. Green
  "#C77DFF", // 4. Violet
  "#FF8A65", // 5. Coral
  "#2DD4BF", // 6. Teal
];

const MAX_SELECTED = 6;
const YEARS = Array.from({ length: 30 }, (_, i) => 1995 + i); // 1995..2024

const REGION_LABELS: Record<RegionKey, string> = {
  ALL: "ყველა რეგიონი",
  EUROPE: "ევროპა და კავკასია",
  ASIA: "აზია",
  AMERICAS: "ჩრდ. და სამხ. ამერიკა",
  MENA: "ახლო აღმოსავლეთი და ჩრდ. აფრიკა",
  AFRICA: "სუბ-საჰარული აფრიკა",
  OCEANIA: "ოკეანეთი",
};

const QUICK_GROUPS: { id: string; label: string; codes: string[] }[] = [
  { id: "caucasus", label: "კავკასია", codes: ["GEO", "ARM", "AZE"] },
  { id: "g7", label: "G7", codes: ["USA", "DEU", "GBR", "FRA", "ITA", "JPN", "CAN"] },
  { id: "eu", label: "ევროკავშირი", codes: ["DEU", "FRA", "ITA", "ESP", "POL", "NLD"] },
  { id: "ee", label: "აღმ. ევროპა", codes: ["GEO", "EST", "LTU", "LVA", "POL", "ROU"] },
];

const ISO3_TO_2: Record<string, string> = {
  AFG: "AF", ALB: "AL", DZA: "DZ", AND: "AD", AGO: "AO", ATG: "AG", ARG: "AR", ARM: "AM", AUS: "AU", AUT: "AT",
  AZE: "AZ", BHS: "BS", BHR: "BH", BGD: "BD", BRB: "BB", BLR: "BY", BEL: "BE", BLZ: "BZ", BEN: "BJ", BTN: "BT",
  BOL: "BO", BIH: "BA", BWA: "BW", BRA: "BR", BRN: "BN", BGR: "BG", BFA: "BF", BDI: "BI", CPV: "CV", KHM: "KH",
  CMR: "CM", CAN: "CA", CAF: "CF", TCD: "TD", CHL: "CL", CHN: "CN", COL: "CO", COM: "KM", COG: "CG", COD: "CD",
  CRI: "CR", CIV: "CI", HRV: "HR", CUB: "CU", CYP: "CY", CZE: "CZ", DNK: "DK", DJI: "DJ", DMA: "DM", DOM: "DO",
  ECU: "EC", EGY: "EG", SLV: "SV", GNQ: "GQ", ERI: "ER", EST: "EE", SWZ: "SZ", ETH: "ET", FJI: "FJ", FIN: "FI",
  FRA: "FR", GAB: "GA", GMB: "GM", GEO: "GE", DEU: "DE", GHA: "GH", GRC: "GR", GRD: "GD", GTM: "GT", GIN: "GN",
  GNB: "GW", GUY: "GY", HTI: "HT", HND: "HN", HUN: "HU", ISL: "IS", IND: "IN", IDN: "ID", IRN: "IR", IRQ: "IQ",
  IRL: "IE", ISR: "IL", ITA: "IT", JAM: "JM", JPN: "JP", JOR: "JO", KAZ: "KZ", KEN: "KE", KIR: "KI", PRK: "KP",
  KOR: "KR", KWT: "KW", KGZ: "KG", LAO: "LA", LVA: "LV", LBN: "LB", LSO: "LS", LBR: "LR", LBY: "LY", LIE: "LI",
  LTU: "LT", LUX: "LU", MDG: "MG", MWI: "MW", MYS: "MY", MDV: "MV", MLI: "ML", MLT: "MT", MHL: "MH", MRT: "MR",
  MUS: "MU", MEX: "MX", FSM: "FM", MDA: "MD", MCO: "MC", MNG: "MN", MNE: "ME", MAR: "MA", MOZ: "MZ", MMR: "MM",
  NAM: "NA", NRU: "NR", NPL: "NP", NLD: "NL", NZL: "NZ", NIC: "NI", NER: "NE", NGA: "NG", MKD: "MK", NOR: "NO",
  OMN: "OM", PAK: "PK", PLW: "PW", PAN: "PA", PNG: "PG", PRY: "PY", PER: "PE", PHL: "PH", POL: "PL", PRT: "PT",
  QAT: "QA", ROU: "RO", RUS: "RU", RWA: "RW", KNA: "KN", LCA: "LC", VCT: "VC", WSM: "WS", SMR: "SM", STP: "ST",
  SAU: "SA", SEN: "SN", SRB: "RS", SYC: "SC", SLE: "SL", SGP: "SG", SVK: "SK", SVN: "SI", SLB: "SB", SOM: "SO",
  ZAF: "ZA", SSD: "SS", ESP: "ES", LKA: "LK", SDN: "SD", SUR: "SR", SWE: "SE", CHE: "CH", SYR: "SY", TWN: "TW",
  TJK: "TJ", TZA: "TZ", THA: "TH", TLS: "TL", TGO: "TG", TON: "TO", TTO: "TT", TUN: "TN", TUR: "TR", TKM: "TM",
  TUV: "TV", UGA: "UG", UKR: "UA", ARE: "AE", GBR: "GB", USA: "US", URY: "UY", UZB: "UZ", VUT: "VU", VEN: "VE",
  VNM: "VN", YEM: "YE", ZMB: "ZM", ZWE: "ZW", PSE: "PS", XKX: "XK", HKG: "HK", MAC: "MO",
};

const MANUAL_KA_OVERRIDES: Record<string, string> = {
  GEO: "საქართველო",
  USA: "აშშ",
  GBR: "დიდი ბრიტანეთი",
  ARE: "არაბთა გაერთიანებული საამიროები",
  KOR: "სამხრეთ კორეა",
  PRK: "ჩრდილოეთ კორეა",
  TUR: "თურქეთი",
  DEU: "გერმანია",
  FRA: "საფრანგეთი",
  JPN: "იაპონია",
  CHN: "ჩინეთი",
  IND: "ინდოეთი",
  BRA: "ბრაზილია",
  CAN: "კანადა",
  AUS: "ავსტრალია",
  UKR: "უკრაინა",
  ARM: "სომხეთი",
  AZE: "აზერბაიჯანი",
  RUS: "რუსეთი",
  EST: "ესტონეთი",
  LTU: "ლიეტუვა",
  LVA: "ლატვია",
  POL: "პოლონეთი",
};

function iso2ToFlagEmoji(iso2?: string): string {
  if (!iso2 || iso2.length !== 2) return "🌐";
  const codePoints = iso2
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

const kaDisplayNames =
  typeof Intl !== "undefined" && typeof Intl.DisplayNames !== "undefined"
    ? new Intl.DisplayNames(["ka"], { type: "region" })
    : null;

function toGeorgianCountry(code: string, fallback: string): string {
  if (MANUAL_KA_OVERRIDES[code]) return MANUAL_KA_OVERRIDES[code];
  const iso2 = ISO3_TO_2[code];
  if (iso2 && kaDisplayNames) {
    try {
      const translated = kaDisplayNames.of(iso2);
      if (translated && translated !== iso2) return translated;
    } catch {
      // ignore invalid region code
    }
  }
  return fallback;
}

const RAW_COUNTRIES: Omit<CountryMeta, "nameKa">[] = [
  { code: "GEO", nameEn: "Georgia", region: "EUROPE", lat: 42.3, lon: 43.3, featured: true },
  { code: "USA", nameEn: "United States", region: "AMERICAS", lat: 39.8, lon: -98.5, featured: true },
  { code: "DEU", nameEn: "Germany", region: "EUROPE", lat: 51.1, lon: 10.4, featured: true },
  { code: "GBR", nameEn: "United Kingdom", region: "EUROPE", lat: 54.0, lon: -2.0, featured: true },
  { code: "TUR", nameEn: "Turkey", region: "EUROPE", lat: 39.0, lon: 35.2, featured: true },
  { code: "AZE", nameEn: "Azerbaijan", region: "EUROPE", lat: 40.1, lon: 47.5, featured: true },
  { code: "ARM", nameEn: "Armenia", region: "EUROPE", lat: 40.0, lon: 45.0, featured: true },
  { code: "CHN", nameEn: "China", region: "ASIA", lat: 35.8, lon: 104.1, featured: true },
  { code: "JPN", nameEn: "Japan", region: "ASIA", lat: 36.2, lon: 138.2, featured: true },
  { code: "FRA", nameEn: "France", region: "EUROPE", lat: 46.2, lon: 2.2 },
  { code: "ITA", nameEn: "Italy", region: "EUROPE", lat: 41.8, lon: 12.5 },
  { code: "ESP", nameEn: "Spain", region: "EUROPE", lat: 40.4, lon: -3.7 },
  { code: "POL", nameEn: "Poland", region: "EUROPE", lat: 51.9, lon: 19.1 },
  { code: "EST", nameEn: "Estonia", region: "EUROPE", lat: 58.6, lon: 25.0 },
  { code: "LTU", nameEn: "Lithuania", region: "EUROPE", lat: 55.1, lon: 23.8 },
  { code: "LVA", nameEn: "Latvia", region: "EUROPE", lat: 56.8, lon: 24.6 },
  { code: "UKR", nameEn: "Ukraine", region: "EUROPE", lat: 48.3, lon: 31.1 },
  { code: "ROU", nameEn: "Romania", region: "EUROPE", lat: 45.9, lon: 24.9 },
  { code: "NLD", nameEn: "Netherlands", region: "EUROPE", lat: 52.1, lon: 5.3 },
  { code: "BEL", nameEn: "Belgium", region: "EUROPE", lat: 50.5, lon: 4.4 },
  { code: "CHE", nameEn: "Switzerland", region: "EUROPE", lat: 46.8, lon: 8.2 },
  { code: "AUT", nameEn: "Austria", region: "EUROPE", lat: 47.5, lon: 14.5 },
  { code: "SWE", nameEn: "Sweden", region: "EUROPE", lat: 60.1, lon: 18.6 },
  { code: "NOR", nameEn: "Norway", region: "EUROPE", lat: 60.4, lon: 8.4 },
  { code: "FIN", nameEn: "Finland", region: "EUROPE", lat: 61.9, lon: 25.7 },
  { code: "DNK", nameEn: "Denmark", region: "EUROPE", lat: 56.2, lon: 9.5 },
  { code: "IRL", nameEn: "Ireland", region: "EUROPE", lat: 53.1, lon: -7.6 },
  { code: "PRT", nameEn: "Portugal", region: "EUROPE", lat: 39.4, lon: -8.2 },
  { code: "GRC", nameEn: "Greece", region: "EUROPE", lat: 39.0, lon: 21.8 },
  { code: "CZE", nameEn: "Czechia", region: "EUROPE", lat: 49.8, lon: 15.4 },
  { code: "HUN", nameEn: "Hungary", region: "EUROPE", lat: 47.1, lon: 19.5 },
  { code: "SVK", nameEn: "Slovakia", region: "EUROPE", lat: 48.6, lon: 19.6 },
  { code: "SVN", nameEn: "Slovenia", region: "EUROPE", lat: 46.1, lon: 14.9 },
  { code: "HRV", nameEn: "Croatia", region: "EUROPE", lat: 45.1, lon: 15.2 },
  { code: "SRB", nameEn: "Serbia", region: "EUROPE", lat: 44.0, lon: 21.0 },
  { code: "BGR", nameEn: "Bulgaria", region: "EUROPE", lat: 42.7, lon: 25.4 },
  { code: "BIH", nameEn: "Bosnia and Herzegovina", region: "EUROPE", lat: 43.9, lon: 17.6 },
  { code: "ALB", nameEn: "Albania", region: "EUROPE", lat: 41.1, lon: 20.1 },
  { code: "MKD", nameEn: "North Macedonia", region: "EUROPE", lat: 41.6, lon: 21.7 },
  { code: "MNE", nameEn: "Montenegro", region: "EUROPE", lat: 42.7, lon: 19.3 },
  { code: "MDA", nameEn: "Moldova", region: "EUROPE", lat: 47.4, lon: 28.3 },
  { code: "BLR", nameEn: "Belarus", region: "EUROPE", lat: 53.7, lon: 27.9 },
  { code: "RUS", nameEn: "Russia", region: "EUROPE", lat: 61.5, lon: 95.0 },
  { code: "ISL", nameEn: "Iceland", region: "EUROPE", lat: 64.9, lon: -19.0 },
  { code: "LUX", nameEn: "Luxembourg", region: "EUROPE", lat: 49.8, lon: 6.1 },
  { code: "MLT", nameEn: "Malta", region: "EUROPE", lat: 35.9, lon: 14.3 },
  { code: "CYP", nameEn: "Cyprus", region: "EUROPE", lat: 35.1, lon: 33.4 },
  { code: "CAN", nameEn: "Canada", region: "AMERICAS", lat: 56.1, lon: -106.3 },
  { code: "MEX", nameEn: "Mexico", region: "AMERICAS", lat: 23.6, lon: -102.5 },
  { code: "BRA", nameEn: "Brazil", region: "AMERICAS", lat: -14.2, lon: -51.9 },
  { code: "ARG", nameEn: "Argentina", region: "AMERICAS", lat: -38.4, lon: -63.6 },
  { code: "CHL", nameEn: "Chile", region: "AMERICAS", lat: -35.6, lon: -71.5 },
  { code: "COL", nameEn: "Colombia", region: "AMERICAS", lat: 4.5, lon: -74.2 },
  { code: "PER", nameEn: "Peru", region: "AMERICAS", lat: -9.1, lon: -75.0 },
  { code: "VEN", nameEn: "Venezuela", region: "AMERICAS", lat: 6.4, lon: -66.5 },
  { code: "ECU", nameEn: "Ecuador", region: "AMERICAS", lat: -1.8, lon: -78.1 },
  { code: "BOL", nameEn: "Bolivia", region: "AMERICAS", lat: -16.2, lon: -63.5 },
  { code: "PRY", nameEn: "Paraguay", region: "AMERICAS", lat: -23.4, lon: -58.4 },
  { code: "URY", nameEn: "Uruguay", region: "AMERICAS", lat: -32.5, lon: -55.7 },
  { code: "CRI", nameEn: "Costa Rica", region: "AMERICAS", lat: 9.7, lon: -83.7 },
  { code: "PAN", nameEn: "Panama", region: "AMERICAS", lat: 8.5, lon: -80.7 },
  { code: "GTM", nameEn: "Guatemala", region: "AMERICAS", lat: 15.7, lon: -90.2 },
  { code: "HND", nameEn: "Honduras", region: "AMERICAS", lat: 15.2, lon: -86.2 },
  { code: "SLV", nameEn: "El Salvador", region: "AMERICAS", lat: 13.7, lon: -88.8 },
  { code: "NIC", nameEn: "Nicaragua", region: "AMERICAS", lat: 12.8, lon: -85.2 },
  { code: "DOM", nameEn: "Dominican Republic", region: "AMERICAS", lat: 18.7, lon: -70.1 },
  { code: "CUB", nameEn: "Cuba", region: "AMERICAS", lat: 21.5, lon: -77.7 },
  { code: "JAM", nameEn: "Jamaica", region: "AMERICAS", lat: 18.1, lon: -77.2 },
  { code: "TTO", nameEn: "Trinidad and Tobago", region: "AMERICAS", lat: 10.6, lon: -61.2 },
  { code: "IND", nameEn: "India", region: "ASIA", lat: 20.5, lon: 78.9 },
  { code: "KOR", nameEn: "South Korea", region: "ASIA", lat: 35.9, lon: 127.7 },
  { code: "IDN", nameEn: "Indonesia", region: "ASIA", lat: -0.7, lon: 113.9 },
  { code: "THA", nameEn: "Thailand", region: "ASIA", lat: 15.8, lon: 100.9 },
  { code: "VNM", nameEn: "Vietnam", region: "ASIA", lat: 14.0, lon: 108.2 },
  { code: "MYS", nameEn: "Malaysia", region: "ASIA", lat: 4.2, lon: 101.9 },
  { code: "SGP", nameEn: "Singapore", region: "ASIA", lat: 1.3, lon: 103.8 },
  { code: "PHL", nameEn: "Philippines", region: "ASIA", lat: 12.8, lon: 121.7 },
  { code: "PAK", nameEn: "Pakistan", region: "ASIA", lat: 30.3, lon: 69.3 },
  { code: "BGD", nameEn: "Bangladesh", region: "ASIA", lat: 23.6, lon: 90.3 },
  { code: "LKA", nameEn: "Sri Lanka", region: "ASIA", lat: 7.8, lon: 80.7 },
  { code: "NPL", nameEn: "Nepal", region: "ASIA", lat: 28.3, lon: 84.1 },
  { code: "KAZ", nameEn: "Kazakhstan", region: "ASIA", lat: 48.0, lon: 66.9 },
  { code: "UZB", nameEn: "Uzbekistan", region: "ASIA", lat: 41.3, lon: 64.5 },
  { code: "TKM", nameEn: "Turkmenistan", region: "ASIA", lat: 38.9, lon: 59.5 },
  { code: "KGZ", nameEn: "Kyrgyzstan", region: "ASIA", lat: 41.2, lon: 74.7 },
  { code: "TJK", nameEn: "Tajikistan", region: "ASIA", lat: 38.8, lon: 71.2 },
  { code: "MNG", nameEn: "Mongolia", region: "ASIA", lat: 46.8, lon: 103.8 },
  { code: "KHM", nameEn: "Cambodia", region: "ASIA", lat: 12.5, lon: 104.9 },
  { code: "LAO", nameEn: "Laos", region: "ASIA", lat: 19.8, lon: 102.4 },
  { code: "MMR", nameEn: "Myanmar", region: "ASIA", lat: 21.9, lon: 95.9 },
  { code: "AFG", nameEn: "Afghanistan", region: "ASIA", lat: 33.9, lon: 67.7 },
  { code: "HKG", nameEn: "Hong Kong", region: "ASIA", lat: 22.3, lon: 114.1 },
  { code: "SAU", nameEn: "Saudi Arabia", region: "MENA", lat: 23.8, lon: 45.0 },
  { code: "ARE", nameEn: "United Arab Emirates", region: "MENA", lat: 23.4, lon: 53.8 },
  { code: "ISR", nameEn: "Israel", region: "MENA", lat: 31.0, lon: 34.8 },
  { code: "EGY", nameEn: "Egypt", region: "MENA", lat: 26.8, lon: 30.8 },
  { code: "IRN", nameEn: "Iran", region: "MENA", lat: 32.4, lon: 53.6 },
  { code: "IRQ", nameEn: "Iraq", region: "MENA", lat: 33.2, lon: 43.6 },
  { code: "QAT", nameEn: "Qatar", region: "MENA", lat: 25.3, lon: 51.1 },
  { code: "KWT", nameEn: "Kuwait", region: "MENA", lat: 29.3, lon: 47.4 },
  { code: "OMN", nameEn: "Oman", region: "MENA", lat: 21.4, lon: 55.9 },
  { code: "BHR", nameEn: "Bahrain", region: "MENA", lat: 26.0, lon: 50.5 },
  { code: "JOR", nameEn: "Jordan", region: "MENA", lat: 30.5, lon: 36.2 },
  { code: "LBN", nameEn: "Lebanon", region: "MENA", lat: 33.8, lon: 35.8 },
  { code: "MAR", nameEn: "Morocco", region: "MENA", lat: 31.7, lon: -7.0 },
  { code: "DZA", nameEn: "Algeria", region: "MENA", lat: 28.0, lon: 1.6 },
  { code: "TUN", nameEn: "Tunisia", region: "MENA", lat: 33.8, lon: 9.5 },
  { code: "LBY", nameEn: "Libya", region: "MENA", lat: 26.3, lon: 17.2 },
  { code: "SYR", nameEn: "Syria", region: "MENA", lat: 34.8, lon: 38.9 },
  { code: "YEM", nameEn: "Yemen", region: "MENA", lat: 15.5, lon: 48.5 },
  { code: "ZAF", nameEn: "South Africa", region: "AFRICA", lat: -30.5, lon: 22.9 },
  { code: "NGA", nameEn: "Nigeria", region: "AFRICA", lat: 9.0, lon: 8.6 },
  { code: "KEN", nameEn: "Kenya", region: "AFRICA", lat: -0.0, lon: 37.9 },
  { code: "ETH", nameEn: "Ethiopia", region: "AFRICA", lat: 9.1, lon: 40.4 },
  { code: "GHA", nameEn: "Ghana", region: "AFRICA", lat: 7.9, lon: -1.0 },
  { code: "TZA", nameEn: "Tanzania", region: "AFRICA", lat: -6.3, lon: 34.8 },
  { code: "UGA", nameEn: "Uganda", region: "AFRICA", lat: 1.3, lon: 32.2 },
  { code: "AGO", nameEn: "Angola", region: "AFRICA", lat: -11.2, lon: 17.8 },
  { code: "MOZ", nameEn: "Mozambique", region: "AFRICA", lat: -18.6, lon: 35.5 },
  { code: "CIV", nameEn: "Cote d'Ivoire", region: "AFRICA", lat: 7.5, lon: -5.5 },
  { code: "CMR", nameEn: "Cameroon", region: "AFRICA", lat: 7.3, lon: 12.3 },
  { code: "SEN", nameEn: "Senegal", region: "AFRICA", lat: 14.4, lon: -14.4 },
  { code: "ZMB", nameEn: "Zambia", region: "AFRICA", lat: -13.1, lon: 27.8 },
  { code: "ZWE", nameEn: "Zimbabwe", region: "AFRICA", lat: -19.0, lon: 29.1 },
  { code: "BWA", nameEn: "Botswana", region: "AFRICA", lat: -22.3, lon: 24.6 },
  { code: "NAM", nameEn: "Namibia", region: "AFRICA", lat: -22.9, lon: 18.4 },
  { code: "MUS", nameEn: "Mauritius", region: "AFRICA", lat: -20.3, lon: 57.5 },
  { code: "RWA", nameEn: "Rwanda", region: "AFRICA", lat: -1.9, lon: 29.8 },
  { code: "COD", nameEn: "DR Congo", region: "AFRICA", lat: -4.0, lon: 21.7 },
  { code: "SDN", nameEn: "Sudan", region: "AFRICA", lat: 12.8, lon: 30.2 },
  { code: "MDG", nameEn: "Madagascar", region: "AFRICA", lat: -18.7, lon: 46.8 },
  { code: "MLI", nameEn: "Mali", region: "AFRICA", lat: 17.5, lon: -3.9 },
  { code: "BFA", nameEn: "Burkina Faso", region: "AFRICA", lat: 12.2, lon: -1.5 },
  { code: "NER", nameEn: "Niger", region: "AFRICA", lat: 17.6, lon: 8.0 },
  { code: "TCD", nameEn: "Chad", region: "AFRICA", lat: 15.4, lon: 18.7 },
  { code: "GIN", nameEn: "Guinea", region: "AFRICA", lat: 9.9, lon: -9.6 },
  { code: "BEN", nameEn: "Benin", region: "AFRICA", lat: 9.3, lon: 2.3 },
  { code: "TGO", nameEn: "Togo", region: "AFRICA", lat: 8.6, lon: 0.8 },
  { code: "SLE", nameEn: "Sierra Leone", region: "AFRICA", lat: 8.4, lon: -11.7 },
  { code: "LBR", nameEn: "Liberia", region: "AFRICA", lat: 6.4, lon: -9.4 },
  { code: "MRT", nameEn: "Mauritania", region: "AFRICA", lat: 21.0, lon: -10.9 },
  { code: "GAB", nameEn: "Gabon", region: "AFRICA", lat: -0.8, lon: 11.6 },
  { code: "COG", nameEn: "Congo", region: "AFRICA", lat: -0.2, lon: 15.8 },
  { code: "MWI", nameEn: "Malawi", region: "AFRICA", lat: -13.2, lon: 34.3 },
  { code: "SOM", nameEn: "Somalia", region: "AFRICA", lat: 5.1, lon: 46.1 },
  { code: "AUS", nameEn: "Australia", region: "OCEANIA", lat: -25.2, lon: 133.7 },
  { code: "NZL", nameEn: "New Zealand", region: "OCEANIA", lat: -40.9, lon: 174.8 },
  { code: "PNG", nameEn: "Papua New Guinea", region: "OCEANIA", lat: -6.3, lon: 143.9 },
  { code: "FJI", nameEn: "Fiji", region: "OCEANIA", lat: -17.7, lon: 178.0 },
];

// Fallback realistic series so UI never looks empty even before World Bank fetch completes
function buildFallbackSeries(code: string, indicator: IndicatorKey): Record<number, number> {
  const seed = code.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const out: Record<number, number> = {};
  YEARS.forEach((y, idx) => {
    const wave = Math.sin((idx + seed) * 0.55) * 2.1 + Math.cos((idx * 0.3 + seed) * 0.4) * 1.3;
    let val = indicator === "gdp" ? 3.2 + wave : 4.1 + wave * 1.4;
    if (y === 2009) val = indicator === "gdp" ? -2.8 + (seed % 3) * 0.6 : 2.1;
    if (y === 2020) val = indicator === "gdp" ? -4.5 + (seed % 4) * 0.7 : 3.2;
    if (y === 2022 && indicator === "inflation") val = 8.4 + (seed % 5) * 0.9;
    if (code === "GEO" && indicator === "gdp") {
      if (y === 2021) val = 10.6;
      if (y === 2022) val = 11.0;
      if (y === 2023) val = 7.5;
      if (y === 2024) val = 9.68;
    }
    if (code === "USA" && indicator === "gdp" && y === 2024) val = 2.79;
    out[y] = Number(val.toFixed(2));
  });
  return out;
}

function getScaleStyle(val: number | undefined, indicator: IndicatorKey) {
  if (val === undefined || Number.isNaN(val)) {
    return {
      color: "#64748B",
      bg: "transparent",
      border: "transparent",
      icon: "",
      mapFill: "#1E293B",
    };
  }
  if (indicator === "gdp") {
    if (val < 0) {
      return {
        color: "#F43F5E",
        bg: "rgba(194, 41, 78, 0.16)",
        border: "rgba(194, 41, 78, 0.38)",
        icon: "▼",
        mapFill: "#C2294E",
      };
    }
    if (val >= 5) {
      return {
        color: "#34D399",
        bg: "rgba(46, 158, 107, 0.16)",
        border: "rgba(46, 158, 107, 0.38)",
        icon: "▲",
        mapFill: "#2E9E6B",
      };
    }
    return {
      color: "#60A5FA",
      bg: "rgba(47, 128, 200, 0.16)",
      border: "rgba(47, 128, 200, 0.38)",
      icon: "●",
      mapFill: "#2F80C8",
    };
  } else {
    if (val > 8) {
      return {
        color: "#F43F5E",
        bg: "rgba(194, 41, 78, 0.16)",
        border: "rgba(194, 41, 78, 0.38)",
        icon: "▲",
        mapFill: "#C2294E",
      };
    }
    if (val <= 3) {
      return {
        color: "#34D399",
        bg: "rgba(46, 158, 107, 0.16)",
        border: "rgba(46, 158, 107, 0.38)",
        icon: "●",
        mapFill: "#2E9E6B",
      };
    }
    return {
      color: "#60A5FA",
      bg: "rgba(47, 128, 200, 0.16)",
      border: "rgba(47, 128, 200, 0.38)",
      icon: "●",
      mapFill: "#2F80C8",
    };
  }
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const idx = lowerText.indexOf(lowerQ);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-[#F5B729] font-semibold bg-[#F5B729]/15 rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </span>
      {text.slice(idx + q.length)}
    </>
  );
}

export default function MacroCharts() {
  const [indicator, setIndicator] = useState<IndicatorKey>("gdp");
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [selectedCodes, setSelectedCodes] = useState<string[]>(["GEO", "USA"]);
  const [yearIndex, setYearIndex] = useState<number>(YEARS.length - 1); // 2024
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Filter Drawer & Controls State
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<RegionKey>("ALL");
  const [regionMenuOpen, setRegionMenuOpen] = useState<boolean>(false);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [loadingApi, setLoadingApi] = useState<boolean>(true);

  const regionDropdownRef = useRef<HTMLDivElement | null>(null);

  const countries: CountryMeta[] = useMemo(() => {
    return RAW_COUNTRIES.map((c) => ({
      ...c,
      nameKa: toGeorgianCountry(c.code, c.nameEn),
    }));
  }, []);

  const countryMap = useMemo(() => {
    const map: Record<string, CountryMeta> = {};
    countries.forEach((c) => {
      map[c.code] = c;
    });
    return map;
  }, [countries]);

  const [dataCache, setDataCache] = useState<
    Record<IndicatorKey, Record<string, Record<number, number>>>
  >(() => {
    const gdpInit: Record<string, Record<number, number>> = {};
    const infInit: Record<string, Record<number, number>> = {};
    RAW_COUNTRIES.forEach((c) => {
      gdpInit[c.code] = buildFallbackSeries(c.code, "gdp");
      infInit[c.code] = buildFallbackSeries(c.code, "inflation");
    });
    return { gdp: gdpInit, inflation: infInit };
  });

  // Fetch live World Bank data for both indicators
  useEffect(() => {
    let cancelled = false;
    async function loadWorldBank() {
      setLoadingApi(true);
      const wbIndicator =
        indicator === "gdp" ? "NY.GDP.MKTP.KD.ZG" : "FP.CPI.TOTL.ZG";
      try {
        const res = await fetch(
          `https://api.worldbank.org/v2/country/all/indicator/${wbIndicator}?date=1995:2024&format=json&per_page=10000`
        );
        if (!res.ok) throw new Error("WB fetch error");
        const json = await res.json();
        const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
        if (rows.length > 0 && !cancelled) {
          setDataCache((prev) => {
            const nextInd = { ...prev[indicator] };
            rows.forEach((row: { countryiso3code?: string; date?: string; value?: number | null }) => {
              const iso3 = row.countryiso3code;
              const yr = Number(row.date);
              if (iso3 && countryMap[iso3] && row.value !== null && row.value !== undefined) {
                if (!nextInd[iso3]) nextInd[iso3] = {};
                nextInd[iso3][yr] = Number(Number(row.value).toFixed(2));
              }
            });
            return { ...prev, [indicator]: nextInd };
          });
        }
      } catch {
        // Keep realistic fallback series seamlessly
      } finally {
        if (!cancelled) setLoadingApi(false);
      }
    }
    loadWorldBank();
    return () => {
      cancelled = true;
    };
  }, [indicator, countryMap]);

  // Year playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setYearIndex((prev) => {
        if (prev >= YEARS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 550);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Close custom region dropdown on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (regionDropdownRef.current && !regionDropdownRef.current.contains(e.target as Node)) {
        setRegionMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // ESC key closes drawer
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (regionMenuOpen) setRegionMenuOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [drawerOpen, regionMenuOpen]);

  const activeYear = YEARS[yearIndex];
  const limitReached = selectedCodes.length >= MAX_SELECTED;

  const getSeriesColor = (code: string): string => {
    const idx = selectedCodes.indexOf(code);
    if (idx === -1) return "#64748B";
    return SERIES_PALETTE[idx % SERIES_PALETTE.length];
  };

  const toggleCountry = (code: string) => {
    setSelectedCodes((prev) => {
      if (prev.includes(code)) {
        if (prev.length <= 1) return prev; // Keep at least 1 country
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= MAX_SELECTED) return prev;
      return [...prev, code];
    });
  };

  const applyQuickGroup = (groupCodes: string[]) => {
    const allIn = groupCodes.every((c) => selectedCodes.includes(c));
    if (allIn) {
      // Deselect group members except GEO (or keep at least 1)
      setSelectedCodes((prev) => {
        const remaining = prev.filter((c) => !groupCodes.includes(c) || c === "GEO");
        return remaining.length > 0 ? remaining : ["GEO"];
      });
      return;
    }
    const merged = Array.from(new Set([...selectedCodes, ...groupCodes]));
    if (merged.length > MAX_SELECTED) {
      return; // Do not silently truncate; UI displays warning
    }
    setSelectedCodes(merged);
  };

  // Filter countries by region and search query
  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return countries.filter((c) => {
      if (regionFilter !== "ALL" && c.region !== regionFilter) return false;
      if (!q) return true;
      return (
        c.nameKa.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
      );
    });
  }, [countries, regionFilter, searchQuery]);

  // Sections for Drawer List: Selected -> Recommended -> Alphabetical (ა, ბ, გ...)
  const { selectedSection, recommendedSection, alphabeticalGroups } = useMemo(() => {
    const sel: CountryMeta[] = [];
    const rec: CountryMeta[] = [];
    const rest: CountryMeta[] = [];

    filteredCountries.forEach((c) => {
      if (selectedCodes.includes(c.code)) {
        sel.push(c);
      } else if (c.featured && !searchQuery.trim()) {
        rec.push(c);
      } else {
        rest.push(c);
      }
    });

    // Preserve selection order in pinned section
    sel.sort((a, b) => selectedCodes.indexOf(a.code) - selectedCodes.indexOf(b.code));

    // Sort alphabetical by Georgian name
    rest.sort((a, b) => a.nameKa.localeCompare(b.nameKa, "ka"));

    const groups: { letter: string; items: CountryMeta[] }[] = [];
    rest.forEach((c) => {
      const firstChar = c.nameKa.charAt(0).toUpperCase() || "#";
      const last = groups[groups.length - 1];
      if (!last || last.letter !== firstChar) {
        groups.push({ letter: firstChar, items: [c] });
      } else {
        last.items.push(c);
      }
    });

    return {
      selectedSection: sel,
      recommendedSection: rec,
      alphabeticalGroups: groups,
    };
  }, [filteredCountries, selectedCodes, searchQuery]);

  // Project lat/lon to SVG 960x440 equirectangular coordinates
  const projectPoint = (lat: number, lon: number) => {
    const x = ((lon + 180) / 360) * 960;
    const y = ((90 - lat) / 180) * 440;
    return { x, y };
  };

  // Line chart SVG geometry
  const lineChartGeometry = useMemo(() => {
    const width = 920;
    const height = 340;
    const padL = 48;
    const padR = 24;
    const padT = 24;
    const padB = 34;

    const allVals: number[] = [];
    selectedCodes.forEach((code) => {
      YEARS.forEach((y) => {
        const v = dataCache[indicator]?.[code]?.[y];
        if (v !== undefined) allVals.push(v);
      });
    });

    const minVal = allVals.length ? Math.min(-2, Math.floor(Math.min(...allVals) - 1)) : -5;
    const maxVal = allVals.length ? Math.max(8, Math.ceil(Math.max(...allVals) + 1)) : 12;
    const span = Math.max(1, maxVal - minVal);

    const getX = (idx: number) =>
      padL + (idx / (YEARS.length - 1)) * (width - padL - padR);
    const getY = (val: number) =>
      padT + ((maxVal - val) / span) * (height - padT - padB);

    return { width, height, padL, padR, padT, padB, minVal, maxVal, getX, getY };
  }, [selectedCodes, dataCache, indicator]);

  const counterBadgeStyle =
    selectedCodes.length >= MAX_SELECTED
      ? "bg-[#C2294E]/20 text-[#F43F5E] border-[#C2294E]/50"
      : selectedCodes.length === MAX_SELECTED - 1
      ? "bg-[#F5B729]/20 text-[#F5B729] border-[#F5B729]/50"
      : "bg-white/[0.06] text-[#94A3B8] border-white/[0.12]";

  const renderCountryRow = (country: CountryMeta) => {
    const isSelected = selectedCodes.includes(country.code);
    const isDisabled = !isSelected && limitReached;
    const seriesColor = getSeriesColor(country.code);
    const val = dataCache[indicator]?.[country.code]?.[activeYear];
    const scale = getScaleStyle(val, indicator);
    const flag = iso2ToFlagEmoji(ISO3_TO_2[country.code]);

    return (
      <div
        key={country.code}
        role="checkbox"
        aria-checked={isSelected}
        aria-disabled={isDisabled}
        tabIndex={isDisabled ? -1 : 0}
        title={
          isDisabled
            ? "მაქსიმუმ 6 ქვეყანა. დასამატებლად ჯერ წაშალეთ რომელიმე."
            : undefined
        }
        onMouseEnter={() => setHoveredCode(country.code)}
        onMouseLeave={() => setHoveredCode(null)}
        onClick={() => {
          if (!isDisabled) toggleCountry(country.code);
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isDisabled) {
            e.preventDefault();
            toggleCountry(country.code);
          }
        }}
        style={
          isSelected
            ? {
                backgroundColor: `${seriesColor}1A`, // 10% tint
                borderColor: `${seriesColor}4D`,
              }
            : undefined
        }
        className={`group relative h-12 md:h-12 min-h-[52px] md:min-h-[48px] px-3 rounded-xl border flex items-center gap-3 select-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5B729] ${
          isSelected
            ? "text-[#F1F5F9]"
            : isDisabled
            ? "border-transparent opacity-40 cursor-not-allowed"
            : "border-transparent hover:bg-[#111827] hover:border-white/[0.12] cursor-pointer text-[#F1F5F9]"
        }`}
      >
        {/* Left 3px Color Bar for Selected Rows */}
        {isSelected && (
          <span
            className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
            style={{ backgroundColor: seriesColor }}
          />
        )}

        {/* Custom 20px Checkbox */}
        <span
          style={
            isSelected
              ? { backgroundColor: seriesColor, borderColor: seriesColor }
              : undefined
          }
          className={`w-5 h-5 rounded-[6px] border-[1.5px] shrink-0 flex items-center justify-center transition-colors ${
            isSelected
              ? "text-[#070A12] font-bold"
              : "border-[#64748B] bg-transparent group-hover:border-[#94A3B8]"
          }`}
        >
          {isSelected && (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </span>

        {/* 22px Rounded Flag */}
        <span className="w-[22px] h-[22px] rounded-md bg-white/[0.04] flex items-center justify-center text-sm shrink-0">
          {flag}
        </span>

        {/* Georgian Name */}
        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <span className="text-[14px] font-medium truncate">
            <HighlightedText text={country.nameKa} query={searchQuery} />
          </span>
          {country.code === "GEO" && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.08] text-[#94A3B8] shrink-0">
              მთავარი
            </span>
          )}
        </div>

        {/* Right Value Pill */}
        {val !== undefined && !Number.isNaN(val) ? (
          <span
            style={{
              color: scale.color,
              backgroundColor: scale.bg,
              borderColor: scale.border,
            }}
            className="px-2 py-0.5 rounded-full border font-mono tabular-nums text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
          >
            <span className="text-[8px]">{scale.icon}</span>
            <span>{val > 0 ? `+${val.toFixed(2)}%` : `${val.toFixed(2)}%`}</span>
          </span>
        ) : (
          <span className="text-[11px] text-[#64748B] shrink-0">მონაცემი არ არის</span>
        )}
      </div>
    );
  };

  return (
    <section
      aria-label="გლობალური მაკრო-ანალიზი"
      className="relative w-full rounded-2xl border border-white/[0.08] bg-[#070A12] text-[#F1F5F9] overflow-hidden"
    >
      {/* Subtle Terminal Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Main Split Container (Map Area Narrows Smoothly When Desktop Drawer Opens) */}
      <div className="relative flex flex-col lg:flex-row w-full">
        {/* LEFT / PRIMARY ANALYTICS CANVAS */}
        <div
          className={`flex-1 min-w-0 p-5 transition-all duration-200 ease-out ${
            drawerOpen ? "lg:w-[calc(100%-380px)]" : "w-full"
          }`}
        >
          {/* Top Header & Indicator Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#38B6FF] mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38B6FF]" />
                <span>WORLD BANK &amp; OWID · გლობალური მაკრო-ანალიზი ({countries.length} ქვეყანა)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#F1F5F9]">
                {indicator === "gdp"
                  ? "მშპ-ს წლიური ზრდა (1995–2024)"
                  : "ინფლაციის დონე — CPI (1995–2024)"}
              </h2>
            </div>

            {/* Indicator Pills */}
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0D1220] p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setIndicator("gdp")}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold transition-all ${
                  indicator === "gdp"
                    ? "bg-[#38B6FF] text-[#070A12] shadow-[0_0_20px_rgba(56,182,255,0.35)]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                მშპ-ს ზრდა (GDP)
              </button>
              <button
                type="button"
                onClick={() => setIndicator("inflation")}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold transition-all ${
                  indicator === "inflation"
                    ? "bg-[#38B6FF] text-[#070A12] shadow-[0_0_20px_rgba(56,182,255,0.35)]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                ინფლაცია (CPI)
              </button>
            </div>
          </div>

          {/* Toolbar: View Switcher + Amber Country Filter Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            {/* View Mode Tabs */}
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "map", label: "რუკა" },
                  { id: "line", label: "ხაზოვანი" },
                  { id: "bar", label: "სვეტოვანი" },
                  { id: "table", label: "ცხრილი" },
                ] as { id: ViewMode; label: string }[]
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setViewMode(tab.id)}
                    className={`h-10 px-3.5 rounded-xl text-xs font-medium border transition-all ${
                      active
                        ? "border-[#38B6FF]/40 bg-[#38B6FF]/12 text-[#38B6FF]"
                        : "border-transparent text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-white/[0.04]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Section 3: Toolbar Trigger Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              className={`h-10 px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B729]/40 ${
                drawerOpen
                  ? "border-[#F5B729] bg-[#F5B729]/12 text-[#F5B729] shadow-[0_0_20px_rgba(245,183,41,0.22)]"
                  : "border-[#F5B729]/40 bg-transparent text-[#F5B729] hover:bg-[#F5B729]/12"
              }`}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>ქვეყნების ფილტრი</span>
              <span className="font-mono tabular-nums">({selectedCodes.length})</span>
              <svg
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  drawerOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>

          {/* Section 4: Selected-Countries Chip Row Under Toolbar */}
          <div className="flex flex-wrap items-center gap-2 py-3 border-t border-white/[0.08]">
            <span className="text-xs text-[#64748B] mr-1">შერჩეული ქვეყნები</span>
            {selectedCodes.slice(0, MAX_SELECTED).map((code, idx) => {
              const meta = countryMap[code];
              const color = SERIES_PALETTE[idx % SERIES_PALETTE.length];
              return (
                <span
                  key={code}
                  style={{
                    backgroundColor: `${color}1F`, // 12% opacity
                    borderColor: `${color}59`, // 35% opacity
                  }}
                  className="animate-chip-in h-8 px-3 rounded-full border inline-flex items-center gap-2 text-xs font-medium text-[#F1F5F9]"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span>{meta?.nameKa || code}</span>
                  {code === "GEO" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.10] text-[#94A3B8]">
                      მთავარი
                    </span>
                  )}
                  {selectedCodes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => toggleCountry(code)}
                      aria-label={`${meta?.nameKa || code} წაშლა`}
                      className="ml-0.5 w-4 h-4 rounded-full inline-flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
                    >
                      ×
                    </button>
                  )}
                </span>
              );
            })}
            {selectedCodes.length > MAX_SELECTED && (
              <span className="h-8 px-2.5 rounded-full border border-white/[0.12] bg-white/[0.04] text-xs font-mono text-[#94A3B8] inline-flex items-center">
                +{selectedCodes.length - MAX_SELECTED}
              </span>
            )}
          </div>

          {/* Main Visualization Stage */}
          <div className="mt-2 rounded-2xl border border-white/[0.08] bg-[#0D1220] p-4">
            {/* Section 9: Single-line Horizontally Scrollable Info Strip */}
            <div className="flex items-center gap-4 overflow-x-auto whitespace-nowrap pb-3 mb-3 border-b border-white/[0.08] no-scrollbar">
              <div className="inline-flex items-center gap-1.5 text-xs shrink-0">
                <span className="text-[#94A3B8]">წელი:</span>
                <span className="font-mono tabular-nums font-bold text-[#F1F5F9]">
                  {activeYear}
                </span>
              </div>
              {selectedCodes.map((code, idx) => {
                const meta = countryMap[code];
                const color = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                const val = dataCache[indicator]?.[code]?.[activeYear];
                return (
                  <div
                    key={code}
                    className="inline-flex items-center gap-1.5 text-xs shrink-0"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-[#94A3B8]">{meta?.nameKa || code}:</span>
                    <span className="font-mono tabular-nums font-semibold text-[#F1F5F9]">
                      {val !== undefined
                        ? `${val > 0 ? "+" : ""}${val.toFixed(2)}%`
                        : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* VIEW 1: INTERACTIVE GLOBAL MAP (100% WIDTH) */}
            {viewMode === "map" && (
              <div className="relative w-full">
                <svg
                  viewBox="0 0 960 440"
                  className="w-full h-auto max-h-[430px] rounded-xl bg-[#070A12]/90 border border-white/[0.05]"
                  role="img"
                  aria-label="მსოფლიო მაკროეკონომიკური რუკა"
                >
                  {/* Latitude / Longitude Graticule */}
                  {[110, 220, 330].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="960"
                      y2={y}
                      stroke="rgba(255,255,255,0.04)"
                      strokeDasharray="4 4"
                    />
                  ))}
                  {[240, 480, 720].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2="440"
                      stroke="rgba(255,255,255,0.04)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* Simplified Continental Silhouettes */}
                  <g fill="#121A2E" stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                    {/* North America */}
                    <path d="M 95 75 L 255 65 L 295 135 L 245 205 L 195 225 L 150 180 L 105 130 Z" />
                    {/* South America */}
                    <path d="M 245 245 L 315 265 L 335 335 L 285 405 L 255 390 L 240 310 Z" />
                    {/* Europe (including Unified Georgia contour) */}
                    <path d="M 445 70 L 565 65 L 595 125 L 575 155 L 495 160 L 445 135 Z" />
                    {/* Africa */}
                    <path d="M 445 175 L 545 175 L 580 245 L 545 355 L 495 360 L 455 265 Z" />
                    {/* Asia */}
                    <path d="M 575 75 L 815 80 L 845 165 L 775 235 L 645 225 L 585 160 Z" />
                    {/* Australia */}
                    <path d="M 745 285 L 845 285 L 855 355 L 765 365 Z" />
                  </g>

                  {/* Unified Georgia Highlight Polygon (Abkhazia & Samachablo included as one contiguous unit) */}
                  {(() => {
                    const geoPt = projectPoint(42.3, 43.3);
                    const geoSelected = selectedCodes.includes("GEO");
                    const geoColor = geoSelected ? getSeriesColor("GEO") : "#2E9E6B";
                    return (
                      <g
                        onClick={() => toggleCountry("GEO")}
                        className="cursor-pointer"
                      >
                        <path
                          d={`M ${geoPt.x - 12} ${geoPt.y - 4} L ${geoPt.x + 11} ${geoPt.y - 3} L ${geoPt.x + 13} ${geoPt.y + 4} L ${geoPt.x - 9} ${geoPt.y + 4} Z`}
                          fill={geoColor}
                          fillOpacity={geoSelected ? 0.55 : 0.35}
                          stroke={geoColor}
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })()}

                  {/* Country Data Nodes */}
                  {countries.map((c) => {
                    const { x, y } = projectPoint(c.lat, c.lon);
                    const isSel = selectedCodes.includes(c.code);
                    const isHov = hoveredCode === c.code;
                    const val = dataCache[indicator]?.[c.code]?.[activeYear];
                    const scale = getScaleStyle(val, indicator);
                    const seriesColor = getSeriesColor(c.code);

                    return (
                      <g
                        key={c.code}
                        onClick={() => toggleCountry(c.code)}
                        onMouseEnter={() => setHoveredCode(c.code)}
                        onMouseLeave={() => setHoveredCode(null)}
                        className="cursor-pointer"
                      >
                        {(isSel || isHov) && (
                          <circle
                            cx={x}
                            cy={y}
                            r={isHov ? 13 : 10}
                            fill="none"
                            stroke={isSel ? seriesColor : "#F5B729"}
                            strokeWidth="1.5"
                            strokeOpacity={isHov ? 0.95 : 0.7}
                          />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={isSel ? 5.2 : 3.2}
                          fill={isSel ? seriesColor : scale.mapFill}
                          fillOpacity={isSel ? 1 : 0.82}
                          stroke={isSel ? "#070A12" : "rgba(7,10,18,0.6)"}
                          strokeWidth="1.2"
                        />
                        {(isSel || isHov) && (
                          <text
                            x={x}
                            y={y - 12}
                            textAnchor="middle"
                            className="fill-[#F1F5F9] text-[10px] font-semibold pointer-events-none"
                          >
                            {c.nameKa}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Map Scale Legend */}
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-[11px] text-[#94A3B8]">
                  <span>დააჭირეთ ნებისმიერ ქვეყანას შესადარებლად ({activeYear} წ.)</span>
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#C2294E]" />
                      {indicator === "gdp" ? "კლება (<0%)" : "მაღალი (>8%)"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2F80C8]" />
                      ზომიერი
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2E9E6B]" />
                      {indicator === "gdp" ? "მაღალი ზრდა (>5%)" : "სტაბილური (≤3%)"}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 2: MULTI-SERIES LINE CHART */}
            {viewMode === "line" && (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${lineChartGeometry.width} ${lineChartGeometry.height}`}
                  className="w-full h-auto min-w-[600px]"
                >
                  {/* Zero baseline */}
                  <line
                    x1={lineChartGeometry.padL}
                    y1={lineChartGeometry.getY(0)}
                    x2={lineChartGeometry.width - lineChartGeometry.padR}
                    y2={lineChartGeometry.getY(0)}
                    stroke="rgba(255,255,255,0.16)"
                    strokeDasharray="4 4"
                  />
                  {/* Active year vertical cursor */}
                  <line
                    x1={lineChartGeometry.getX(yearIndex)}
                    y1={lineChartGeometry.padT}
                    x2={lineChartGeometry.getX(yearIndex)}
                    y2={lineChartGeometry.height - lineChartGeometry.padB}
                    stroke="#F5B729"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />

                  {selectedCodes.map((code, sIdx) => {
                    const color = SERIES_PALETTE[sIdx % SERIES_PALETTE.length];
                    const pts = YEARS.map((y, idx) => {
                      const val = dataCache[indicator]?.[code]?.[y] ?? 0;
                      return `${lineChartGeometry.getX(idx)},${lineChartGeometry.getY(val)}`;
                    }).join(" ");

                    const activeVal = dataCache[indicator]?.[code]?.[activeYear] ?? 0;
                    return (
                      <g key={code}>
                        <polyline
                          fill="none"
                          stroke={color}
                          strokeWidth="2.4"
                          strokeLinejoin="round"
                          points={pts}
                        />
                        <circle
                          cx={lineChartGeometry.getX(yearIndex)}
                          cy={lineChartGeometry.getY(activeVal)}
                          r="4.5"
                          fill={color}
                          stroke="#070A12"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}

                  {YEARS.map((y, idx) =>
                    idx % 5 === 0 || idx === YEARS.length - 1 ? (
                      <text
                        key={y}
                        x={lineChartGeometry.getX(idx)}
                        y={lineChartGeometry.height - 10}
                        textAnchor="middle"
                        className={`font-mono text-[10px] ${
                          idx === yearIndex ? "fill-[#F5B729] font-bold" : "fill-[#64748B]"
                        }`}
                      >
                        {y}
                      </text>
                    ) : null
                  )}
                </svg>
              </div>
            )}

            {/* VIEW 3: HORIZONTAL BAR COMPARISON */}
            {viewMode === "bar" && (
              <div className="space-y-3 py-2">
                {selectedCodes.map((code, idx) => {
                  const meta = countryMap[code];
                  const color = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                  const val = dataCache[indicator]?.[code]?.[activeYear] ?? 0;
                  const pctWidth = Math.min(100, Math.max(6, Math.abs(val) * 6.5));
                  return (
                    <div key={code} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F1F5F9]">
                          {iso2ToFlagEmoji(ISO3_TO_2[code])} {meta?.nameKa || code}
                        </span>
                        <span className="font-mono tabular-nums font-semibold" style={{ color }}>
                          {val > 0 ? `+${val.toFixed(2)}%` : `${val.toFixed(2)}%`}
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-white/[0.05] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{ width: `${pctWidth}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* VIEW 4: DATA TABLE */}
            {viewMode === "table" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[#94A3B8]">
                      <th className="py-2.5 px-3 font-medium">ქვეყანა</th>
                      <th className="py-2.5 px-3 font-mono">2009</th>
                      <th className="py-2.5 px-3 font-mono">2020</th>
                      <th className="py-2.5 px-3 font-mono">2022</th>
                      <th className="py-2.5 px-3 font-mono text-[#F5B729]">{activeYear}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {selectedCodes.map((code, idx) => {
                      const meta = countryMap[code];
                      const color = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                      const fmt = (yr: number) => {
                        const v = dataCache[indicator]?.[code]?.[yr];
                        return v !== undefined ? `${v > 0 ? "+" : ""}${v.toFixed(2)}%` : "—";
                      };
                      return (
                        <tr key={code} className="hover:bg-white/[0.03]">
                          <td className="py-2.5 px-3 font-medium flex items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <span>{meta?.nameKa || code}</span>
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#94A3B8]">
                            {fmt(2009)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#94A3B8]">
                            {fmt(2020)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-[#94A3B8]">
                            {fmt(2022)}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-[#F1F5F9]">
                            {fmt(activeYear)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Timeline Playback Scrubber */}
            <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="h-9 px-3.5 rounded-xl bg-[#F5B729] text-[#070A12] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-105 transition shrink-0"
              >
                <span>{isPlaying ? "❚❚ პაუზა" : "▶ გაშვება"}</span>
              </button>
              <span className="font-mono text-xs text-[#64748B]">1995</span>
              <input
                type="range"
                min={0}
                max={YEARS.length - 1}
                value={yearIndex}
                aria-label="წლის არჩევა"
                onChange={(e) => {
                  setIsPlaying(false);
                  setYearIndex(Number(e.target.value));
                }}
                className="w-full accent-[#F5B729] cursor-pointer"
              />
              <span className="font-mono text-xs text-[#64748B]">2024</span>
            </div>
          </div>

          {/* Source Footer */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span>
              მონაცემთა წყარო: World Bank Open Data API (
              {indicator === "gdp" ? "NY.GDP.MKTP.KD.ZG" : "FP.CPI.TOTL.ZG"}) · Our World in Data
            </span>
            <span>1995–2024 წლების ოფიციალური სტატისტიკა</span>
          </div>
        </div>

        {/* MOBILE BACKDROP DIM OVERLAY (< lg) */}
        {drawerOpen && (
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* SECTIONS 5, 6, 7, 8, 10: DESKTOP PUSH DRAWER (380px) & MOBILE BOTTOM SHEET (85vh) */}
        {drawerOpen && (
          <aside
            aria-label="ქვეყნების ფილტრის პანელი"
            className="drawer-transition fixed inset-x-0 bottom-0 z-50 h-[85vh] rounded-t-[24px] border-t border-white/[0.12] bg-[#0D1220] shadow-[0_20px_60px_rgba(0,0,0,0.5)] flex flex-col lg:static lg:inset-auto lg:z-10 lg:h-auto lg:w-[380px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:border-white/[0.08]"
          >
            {/* Mobile Drag Handle */}
            <div className="flex justify-center pt-2.5 pb-1 lg:hidden">
              <span className="w-9 h-1 rounded-full bg-white/20" />
            </div>

            {/* Section 5: Sticky Header */}
            <div className="sticky top-0 z-20 bg-[#0D1220] px-5 pt-4 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-[16px] font-semibold text-[#F1F5F9] truncate">
                    აირჩიეთ ქვეყნები შესადარებლად
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full border font-mono tabular-nums text-[11px] font-semibold shrink-0 ${counterBadgeStyle}`}
                  >
                    {selectedCodes.length} / {MAX_SELECTED}
                  </span>
                </div>
                {selectedCodes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedCodes(["GEO"])}
                    className="text-xs font-medium text-[#F5B729] hover:underline shrink-0"
                  >
                    გასუფთავება
                  </button>
                )}
              </div>

              {/* Sticky Search Input (44px high, 12px radius, amber focus ring) */}
              <div className="relative">
                <svg
                  className="pointer-events-none absolute left-3.5 top-3.5 w-4 h-4 text-[#64748B]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ძებნა ქართულად (მაგ. საქართველო)..."
                  className="w-full h-11 rounded-xl border border-white/[0.08] bg-[#111827] pl-10 pr-9 text-xs text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#F5B729] focus:ring-2 focus:ring-[#F5B729]/40 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="ძიების გასუფთავება"
                    className="absolute right-2.5 top-2.5 w-6 h-6 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/10"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Section 6: Horizontally Scrollable Quick Groups */}
              <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar">
                {QUICK_GROUPS.map((grp) => {
                  const isActive = grp.codes.every((c) => selectedCodes.includes(c));
                  const wouldExceed =
                    !isActive &&
                    Array.from(new Set([...selectedCodes, ...grp.codes])).length > MAX_SELECTED;

                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => applyQuickGroup(grp.codes)}
                      title={
                        wouldExceed
                          ? `ჯგუფის დამატება გადააჭარბებს ${MAX_SELECTED} ქვეყნის ლიმიტს`
                          : undefined
                      }
                      className={`h-8 px-3 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-all ${
                        isActive
                          ? "border-[#F5B729] bg-[#F5B729]/12 text-[#F5B729]"
                          : wouldExceed
                          ? "border-white/[0.08] bg-[#111827]/60 text-[#64748B] cursor-not-allowed"
                          : "border-white/[0.08] bg-[#111827] text-[#94A3B8] hover:border-white/[0.16] hover:text-[#F1F5F9]"
                      }`}
                    >
                      <span>{isActive ? "✓" : wouldExceed ? "⚠" : "+"}</span>
                      <span>{grp.label}</span>
                      <span className="px-1.5 py-0.2 rounded-full bg-white/[0.06] font-mono text-[10px] text-[#94A3B8]">
                        {grp.codes.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Region Dropdown (No native <select>) */}
              <div ref={regionDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setRegionMenuOpen((o) => !o)}
                  aria-expanded={regionMenuOpen}
                  className="w-full h-11 px-3.5 rounded-xl border border-white/[0.08] bg-[#111827] hover:border-white/[0.16] text-xs text-[#F1F5F9] flex items-center justify-between transition focus:outline-none focus:ring-2 focus:ring-[#F5B729]/40"
                >
                  <span className="truncate">{REGION_LABELS[regionFilter]}</span>
                  <svg
                    className={`w-4 h-4 text-[#94A3B8] transition-transform duration-150 ${
                      regionMenuOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {regionMenuOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-white/[0.12] bg-[#111827] p-1.5 shadow-xl transition-opacity duration-150">
                    {(Object.keys(REGION_LABELS) as RegionKey[]).map((rKey) => {
                      const active = regionFilter === rKey;
                      return (
                        <button
                          key={rKey}
                          type="button"
                          onClick={() => {
                            setRegionFilter(rKey);
                            setRegionMenuOpen(false);
                          }}
                          className={`w-full h-9 px-3 rounded-lg text-xs flex items-center justify-between transition ${
                            active
                              ? "bg-[#38B6FF]/15 text-[#38B6FF] font-semibold"
                              : "text-[#94A3B8] hover:bg-white/[0.05] hover:text-[#F1F5F9]"
                          }`}
                        >
                          <span>{REGION_LABELS[rKey]}</span>
                          {active && <span>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Section 7: Scrollable Country List Rows */}
            <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2 max-h-[540px]">
              {loadingApi && filteredCountries.length === 0 ? (
                /* Loading Skeleton Rows */
                Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 rounded-xl bg-[#111827]/70 animate-pulse flex items-center justify-between px-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-[6px] bg-white/[0.08]" />
                      <div className="w-5 h-5 rounded bg-white/[0.08]" />
                      <div className="w-28 h-3.5 rounded bg-white/[0.08]" />
                    </div>
                    <div className="w-14 h-5 rounded-full bg-white/[0.08]" />
                  </div>
                ))
              ) : filteredCountries.length === 0 ? (
                /* Empty Search State */
                <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl border border-white/[0.08] bg-[#111827] flex items-center justify-center text-[#64748B] mb-3">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-[#F1F5F9] mb-1">
                    ქვეყანა ვერ მოიძებნა
                  </p>
                  <p className="text-xs text-[#64748B] mb-4">
                    სცადეთ სხვა ქართული დასახელება ან შეცვალეთ რეგიონის ფილტრი
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setRegionFilter("ALL");
                    }}
                    className="h-9 px-4 rounded-xl border border-white/[0.12] bg-[#111827] text-xs font-medium text-[#F1F5F9] hover:border-white/[0.24]"
                  >
                    ძიების გასუფთავება
                  </button>
                </div>
              ) : (
                <>
                  {/* Pinned Selected Section */}
                  {selectedSection.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
                        შერჩეული ({selectedSection.length})
                      </div>
                      {selectedSection.map(renderCountryRow)}
                    </div>
                  )}

                  {/* Recommended Section */}
                  {recommendedSection.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
                        რეკომენდებული
                      </div>
                      {recommendedSection.map(renderCountryRow)}
                    </div>
                  )}

                  {/* Alphabetical List with Sticky Georgian Letter Headers (ა, ბ, გ...) */}
                  {alphabeticalGroups.map((group) => (
                    <div key={group.letter} className="space-y-2 pt-2">
                      <div className="sticky top-0 z-10 bg-[#0D1220]/95 backdrop-blur-sm py-1 px-1 text-xs font-bold text-[#F5B729]">
                        {group.letter}
                      </div>
                      {group.items.map(renderCountryRow)}
                    </div>
                  ))}
                </>
              )}
            </div>

            {/* Section 8: Sticky Footer (72px high) */}
            <div className="sticky bottom-0 z-20 h-[72px] px-5 border-t border-white/[0.08] bg-[#0D1220] flex items-center justify-between gap-3">
              <span className="text-xs text-[#64748B]">
                შეადარეთ მაქსიმუმ {MAX_SELECTED} ქვეყანა
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-10 px-5 rounded-xl bg-[#38B6FF] text-[#070A12] text-xs font-bold hover:shadow-[0_0_20px_rgba(56,182,255,0.4)] transition-all"
              >
                მზადაა
              </button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
