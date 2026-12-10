export type RegionKey =
  | "all"
  | "europe-caucasus"
  | "americas"
  | "asia"
  | "mena"
  | "oceania";

export interface CountryMetaKa {
  iso2: string;
  iso3: string;
  nameKa: string;
  searchAliases: string[];
  region: Exclude<RegionKey, "all">;
  neighborOfGeorgia?: boolean;
  isG7?: boolean;
}

export const REGION_OPTIONS: { key: RegionKey; labelKa: string }[] = [
  { key: "all", labelKa: "ყველა რეგიონი" },
  { key: "europe-caucasus", labelKa: "ევროპა და კავკასია" },
  { key: "americas", labelKa: "ჩრდ. და სამხ. ამერიკა" },
  { key: "asia", labelKa: "აზია" },
  { key: "mena", labelKa: "ახლო აღმოსავლეთი და აფრიკა" },
  { key: "oceania", labelKa: "ავსტრალია და ოკეანეთი" },
];

export interface QuickGroupDef {
  id: "caucasus" | "g7" | "eu" | "eastern-europe";
  labelKa: string;
  codes: string[];
}

export const QUICK_GROUPS: QuickGroupDef[] = [
  { id: "caucasus", labelKa: "კავკასია", codes: ["GE", "AM", "AZ"] },
  { id: "g7", labelKa: "G7", codes: ["US", "CA", "GB", "FR", "DE", "IT", "JP"] },
  {
    id: "eu",
    labelKa: "ევროკავშირი",
    codes: [
      "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
      "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
      "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    ],
  },
  {
    id: "eastern-europe",
    labelKa: "აღმ. ევროპა",
    codes: ["UA", "MD", "BY", "RO", "BG", "PL", "HU", "SK", "CZ"],
  },
];

export const SERIES_PALETTE = [
  "#F5B729",
  "#38B6FF",
  "#22C55E",
  "#A855F7",
  "#FB7185",
  "#14B8A6",
] as const;

export const MAX_SELECTED_COUNTRIES = 6;

export const ISO3_TO_ISO2: Record<string, string> = {
  GEO: "GE", USA: "US", ARM: "AM", AZE: "AZ", TUR: "TR", RUS: "RU",
  DEU: "DE", GBR: "GB", FRA: "FR", ITA: "IT", CAN: "CA", JPN: "JP",
  UKR: "UA", POL: "PL", EST: "EE", LVA: "LV", LTU: "LT", ESP: "ES",
  PRT: "PT", NLD: "NL", BEL: "BE", AUT: "AT", CHE: "CH", SWE: "SE",
  NOR: "NO", FIN: "FI", DNK: "DK", IRL: "IE", GRC: "GR", ROU: "RO",
  BGR: "BG", HUN: "HU", CZE: "CZ", SVK: "SK", HRV: "HR", SVN: "SI",
  CYP: "CY", MLT: "MT", MDA: "MD", BLR: "BY", CHN: "CN", IND: "IN",
  KOR: "KR", ISR: "IL", ARE: "AE", SAU: "SA", QAT: "QA", KAZ: "KZ",
  UZB: "UZ", BRA: "BR", ARG: "AR", MEX: "MX", CHL: "CL", COL: "CO",
  PER: "PE", AUS: "AU", NZL: "NZ", EGY: "EG", ZAF: "ZA", NGA: "NG",
  KEN: "KE", MAR: "MA",
};

const regionDisplayKa =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["ka"], { type: "region" })
    : null;

const regionDisplayEn =
  typeof Intl !== "undefined"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

const OVERRIDE_KA: Record<string, string> = {
  GE: "საქართველო",
  US: "აშშ",
  GB: "დიდი ბრიტანეთი",
  AE: "არაბთა გაერთიანებული საამიროები",
  CZ: "ჩეხეთი",
  MK: "ჩრდ. მაკედონია",
  BA: "ბოსნია და ჰერცეგოვინა",
  DO: "დომინიკელთა რესპუბლიკა",
  CF: "ცენტრალური აფრიკის რესპუბლიკა",
  GQ: "ეკვატორული გვინეა",
  CD: "კონგოს დემოკრატიული რესპუბლიკა",
  CG: "კონგოს რესპუბლიკა",
  CI: "კოტ-დ’ივუარი",
  SZ: "ესვატინი",
  TW: "ტაივანი",
  PS: "პალესტინა",
  VN: "ვიეტნამი",
  LA: "ლაოსი",
  MM: "მიანმარი",
  KR: "სამხრეთ კორეა",
  KP: "ჩრდილოეთ კორეა",
  AF: "ავღანეთი",
  AL: "ალბანეთი",
  DZ: "ალჟირი",
  AO: "ანგოლა",
  AR: "არგენტინა",
};

const NEIGHBORS_OF_GEORGIA = new Set(["TR", "AM", "AZ", "RU"]);
const G7_CODES = new Set(["US", "CA", "GB", "FR", "DE", "IT", "JP"]);

const REGION_BY_ISO2: Record<string, Exclude<RegionKey, "all">> = {
  GE: "europe-caucasus", AM: "europe-caucasus", AZ: "europe-caucasus",
  TR: "europe-caucasus", RU: "europe-caucasus", DE: "europe-caucasus",
  GB: "europe-caucasus", FR: "europe-caucasus", IT: "europe-caucasus",
  UA: "europe-caucasus", PL: "europe-caucasus", EE: "europe-caucasus",
  LV: "europe-caucasus", LT: "europe-caucasus", ES: "europe-caucasus",
  PT: "europe-caucasus", NL: "europe-caucasus", BE: "europe-caucasus",
  AT: "europe-caucasus", CH: "europe-caucasus", SE: "europe-caucasus",
  NO: "europe-caucasus", FI: "europe-caucasus", DK: "europe-caucasus",
  IE: "europe-caucasus", GR: "europe-caucasus", RO: "europe-caucasus",
  BG: "europe-caucasus", HU: "europe-caucasus", CZ: "europe-caucasus",
  SK: "europe-caucasus", HR: "europe-caucasus", SI: "europe-caucasus",
  CY: "europe-caucasus", MT: "europe-caucasus", MD: "europe-caucasus",
  BY: "europe-caucasus", AL: "europe-caucasus", RS: "europe-caucasus",
  ME: "europe-caucasus", MK: "europe-caucasus", BA: "europe-caucasus",
  IS: "europe-caucasus", LU: "europe-caucasus",
  US: "americas", CA: "americas", MX: "americas", BR: "americas",
  AR: "americas", CL: "americas", CO: "americas", PE: "americas",
  UY: "americas", EC: "americas", BO: "americas", PY: "americas",
  CR: "americas", PA: "americas", DO: "americas", JM: "americas",
  CN: "asia", JP: "asia", KR: "asia", IN: "asia", ID: "asia",
  TH: "asia", VN: "asia", MY: "asia", PH: "asia", SG: "asia",
  KZ: "asia", UZ: "asia", KG: "asia", TJ: "asia", TM: "asia",
  MN: "asia", PK: "asia", BD: "asia", LK: "asia", NP: "asia",
  TW: "asia", AF: "asia",
  IL: "mena", AE: "mena", SA: "mena", QA: "mena", KW: "mena",
  BH: "mena", OM: "mena", JO: "mena", LB: "mena", IQ: "mena",
  IR: "mena", EG: "mena", MA: "mena", TN: "mena", DZ: "mena",
  ZA: "mena", NG: "mena", KE: "mena", GH: "mena", ET: "mena",
  TZ: "mena", UG: "mena", RW: "mena", SN: "mena", CI: "mena",
  AO: "mena",
  AU: "oceania", NZ: "oceania", FJ: "oceania", PG: "oceania",
};

export const COUNTRIES_KA: CountryMetaKa[] = Object.keys(REGION_BY_ISO2).map(
  (iso2) => {
    const upper = iso2.toUpperCase();
    const kaFromIntl = regionDisplayKa?.of(upper);
    const nameKa =
      OVERRIDE_KA[upper] ??
      (kaFromIntl && kaFromIntl !== upper ? kaFromIntl : upper);
    const enAlias = regionDisplayEn?.of(upper) ?? "";
    const iso3 =
      Object.entries(ISO3_TO_ISO2).find(([, v]) => v === upper)?.[0] ?? upper;
    return {
      iso2: upper,
      iso3,
      nameKa,
      searchAliases: [enAlias, upper, iso3].filter(Boolean),
      region: REGION_BY_ISO2[upper] ?? "europe-caucasus",
      neighborOfGeorgia: NEIGHBORS_OF_GEORGIA.has(upper),
      isG7: G7_CODES.has(upper),
    };
  }
);

export const COUNTRY_BY_ISO2: Record<string, CountryMetaKa> =
  COUNTRIES_KA.reduce((acc, item) => {
    acc[item.iso2] = item;
    return acc;
  }, {} as Record<string, CountryMetaKa>);

export function iso2ToFlagEmoji(iso2?: string): string {
  if (!iso2 || iso2.length !== 2) return "🏳️";
  const up = iso2.toUpperCase();
  const c1 = 0x1f1e6 + (up.charCodeAt(0) - 65);
  const c2 = 0x1f1e6 + (up.charCodeAt(1) - 65);
  if (c1 < 0x1f1e6 || c1 > 0x1f1ff || c2 < 0x1f1e6 || c2 > 0x1f1ff) {
    return "🏳️";
  }
  return String.fromCodePoint(c1, c2);
}

export const georgianCollator = new Intl.Collator("ka", {
  sensitivity: "base",
});
