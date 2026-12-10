'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import { CountryFilter, SelectedRail, useCountrySelection, MAX_SELECTED_COUNTRIES, ISO3_TO_ISO2 } from "./country-filter";

type RegionKey = 'ALL' | 'EUROPE_CAUCASUS' | 'AMERICAS' | 'ASIA' | 'MEA' | 'OCEANIA';

interface CountryMeta {
  code: string;
  iso2: string;
  nameEn: string;
  nameKa: string;
  region: RegionKey;
  color: string;
}

const REGION_LABELS: Record<RegionKey, string> = {
  ALL: 'ყველა რეგიონი',
  EUROPE_CAUCASUS: 'ევროპა და კავკასია',
  AMERICAS: 'ჩრდ. და სამხ. ამერიკა',
  ASIA: 'აზია',
  MEA: 'ახლო აღმოსავლეთი და აფრიკა',
  OCEANIA: 'ავსტრალია და ოკეანეთი',
};

const COUNTRY_INFO: Record<string, { iso2: string; region: RegionKey; kaOverride?: string }> = {
  AFG: { iso2: 'AF', region: 'ASIA' },
  ALB: { iso2: 'AL', region: 'EUROPE_CAUCASUS' },
  DZA: { iso2: 'DZ', region: 'MEA' },
  AGO: { iso2: 'AO', region: 'MEA' },
  ARG: { iso2: 'AR', region: 'AMERICAS' },
  ARM: { iso2: 'AM', region: 'EUROPE_CAUCASUS' },
  AUS: { iso2: 'AU', region: 'OCEANIA' },
  AUT: { iso2: 'AT', region: 'EUROPE_CAUCASUS' },
  AZE: { iso2: 'AZ', region: 'EUROPE_CAUCASUS' },
  BHS: { iso2: 'BS', region: 'AMERICAS' },
  BGD: { iso2: 'BD', region: 'ASIA' },
  BLR: { iso2: 'BY', region: 'EUROPE_CAUCASUS' },
  BEL: { iso2: 'BE', region: 'EUROPE_CAUCASUS' },
  BLZ: { iso2: 'BZ', region: 'AMERICAS' },
  BEN: { iso2: 'BJ', region: 'MEA' },
  BTN: { iso2: 'BT', region: 'ASIA' },
  BOL: { iso2: 'BO', region: 'AMERICAS' },
  BIH: { iso2: 'BA', region: 'EUROPE_CAUCASUS' },
  BWA: { iso2: 'BW', region: 'MEA' },
  BRA: { iso2: 'BR', region: 'AMERICAS' },
  BRN: { iso2: 'BN', region: 'ASIA' },
  BGR: { iso2: 'BG', region: 'EUROPE_CAUCASUS' },
  BFA: { iso2: 'BF', region: 'MEA' },
  BDI: { iso2: 'BI', region: 'MEA' },
  KHM: { iso2: 'KH', region: 'ASIA' },
  CMR: { iso2: 'CM', region: 'MEA' },
  CAN: { iso2: 'CA', region: 'AMERICAS' },
  CAF: { iso2: 'CF', region: 'MEA' },
  TCD: { iso2: 'TD', region: 'MEA' },
  CHL: { iso2: 'CL', region: 'AMERICAS' },
  CHN: { iso2: 'CN', region: 'ASIA' },
  COL: { iso2: 'CO', region: 'AMERICAS' },
  COG: { iso2: 'CG', region: 'MEA' },
  COD: { iso2: 'CD', region: 'MEA' },
  CRI: { iso2: 'CR', region: 'AMERICAS' },
  HRV: { iso2: 'HR', region: 'EUROPE_CAUCASUS' },
  CUB: { iso2: 'CU', region: 'AMERICAS' },
  CYP: { iso2: 'CY', region: 'EUROPE_CAUCASUS' },
  CZE: { iso2: 'CZ', region: 'EUROPE_CAUCASUS' },
  DNK: { iso2: 'DK', region: 'EUROPE_CAUCASUS' },
  DJI: { iso2: 'DJ', region: 'MEA' },
  DOM: { iso2: 'DO', region: 'AMERICAS' },
  ECU: { iso2: 'EC', region: 'AMERICAS' },
  EGY: { iso2: 'EG', region: 'MEA' },
  SLV: { iso2: 'SV', region: 'AMERICAS' },
  GNQ: { iso2: 'GQ', region: 'MEA' },
  ERI: { iso2: 'ER', region: 'MEA' },
  EST: { iso2: 'EE', region: 'EUROPE_CAUCASUS' },
  ETH: { iso2: 'ET', region: 'MEA' },
  FJI: { iso2: 'FJ', region: 'OCEANIA' },
  FIN: { iso2: 'FI', region: 'EUROPE_CAUCASUS' },
  FRA: { iso2: 'FR', region: 'EUROPE_CAUCASUS' },
  GAB: { iso2: 'GA', region: 'MEA' },
  GMB: { iso2: 'GM', region: 'MEA' },
  GEO: { iso2: 'GE', region: 'EUROPE_CAUCASUS', kaOverride: 'საქართველო' },
  DEU: { iso2: 'DE', region: 'EUROPE_CAUCASUS', kaOverride: 'გერმანია' },
  GHA: { iso2: 'GH', region: 'MEA' },
  GRC: { iso2: 'GR', region: 'EUROPE_CAUCASUS' },
  GRL: { iso2: 'GL', region: 'AMERICAS' },
  GTM: { iso2: 'GT', region: 'AMERICAS' },
  GIN: { iso2: 'GN', region: 'MEA' },
  GNB: { iso2: 'GW', region: 'MEA' },
  GUY: { iso2: 'GY', region: 'AMERICAS' },
  HTI: { iso2: 'HT', region: 'AMERICAS' },
  HND: { iso2: 'HN', region: 'AMERICAS' },
  HUN: { iso2: 'HU', region: 'EUROPE_CAUCASUS' },
  ISL: { iso2: 'IS', region: 'EUROPE_CAUCASUS' },
  IND: { iso2: 'IN', region: 'ASIA' },
  IDN: { iso2: 'ID', region: 'ASIA' },
  IRN: { iso2: 'IR', region: 'MEA' },
  IRQ: { iso2: 'IQ', region: 'MEA' },
  IRL: { iso2: 'IE', region: 'EUROPE_CAUCASUS' },
  ISR: { iso2: 'IL', region: 'MEA' },
  ITA: { iso2: 'IT', region: 'EUROPE_CAUCASUS' },
  CIV: { iso2: 'CI', region: 'MEA' },
  JAM: { iso2: 'JM', region: 'AMERICAS' },
  JPN: { iso2: 'JP', region: 'ASIA', kaOverride: 'იაპონია' },
  JOR: { iso2: 'JO', region: 'MEA' },
  KAZ: { iso2: 'KZ', region: 'ASIA' },
  KEN: { iso2: 'KE', region: 'MEA' },
  PRK: { iso2: 'KP', region: 'ASIA' },
  KOR: { iso2: 'KR', region: 'ASIA', kaOverride: 'სამხრეთ კორეა' },
  KWT: { iso2: 'KW', region: 'MEA' },
  KGZ: { iso2: 'KG', region: 'ASIA' },
  LAO: { iso2: 'LA', region: 'ASIA' },
  LVA: { iso2: 'LV', region: 'EUROPE_CAUCASUS' },
  LBN: { iso2: 'LB', region: 'MEA' },
  LSO: { iso2: 'LS', region: 'MEA' },
  LBR: { iso2: 'LR', region: 'MEA' },
  LBY: { iso2: 'LY', region: 'MEA' },
  LTU: { iso2: 'LT', region: 'EUROPE_CAUCASUS' },
  LUX: { iso2: 'LU', region: 'EUROPE_CAUCASUS' },
  MDG: { iso2: 'MG', region: 'MEA' },
  MWI: { iso2: 'MW', region: 'MEA' },
  MYS: { iso2: 'MY', region: 'ASIA' },
  MLI: { iso2: 'ML', region: 'MEA' },
  MRT: { iso2: 'MR', region: 'MEA' },
  MEX: { iso2: 'MX', region: 'AMERICAS' },
  MDA: { iso2: 'MD', region: 'EUROPE_CAUCASUS' },
  MNG: { iso2: 'MN', region: 'ASIA' },
  MNE: { iso2: 'ME', region: 'EUROPE_CAUCASUS' },
  MAR: { iso2: 'MA', region: 'MEA' },
  MOZ: { iso2: 'MZ', region: 'MEA' },
  MMR: { iso2: 'MM', region: 'ASIA' },
  NAM: { iso2: 'NA', region: 'MEA' },
  NPL: { iso2: 'NP', region: 'ASIA' },
  NLD: { iso2: 'NL', region: 'EUROPE_CAUCASUS' },
  NCL: { iso2: 'NC', region: 'OCEANIA' },
  NZL: { iso2: 'NZ', region: 'OCEANIA' },
  NIC: { iso2: 'NI', region: 'AMERICAS' },
  NER: { iso2: 'NE', region: 'MEA' },
  NGA: { iso2: 'NG', region: 'MEA' },
  MKD: { iso2: 'MK', region: 'EUROPE_CAUCASUS' },
  NOR: { iso2: 'NO', region: 'EUROPE_CAUCASUS' },
  OMN: { iso2: 'OM', region: 'MEA' },
  PAK: { iso2: 'PK', region: 'ASIA' },
  PSE: { iso2: 'PS', region: 'MEA' },
  PAN: { iso2: 'PA', region: 'AMERICAS' },
  PNG: { iso2: 'PG', region: 'OCEANIA' },
  PRY: { iso2: 'PY', region: 'AMERICAS' },
  PER: { iso2: 'PE', region: 'AMERICAS' },
  PHL: { iso2: 'PH', region: 'ASIA' },
  POL: { iso2: 'PL', region: 'EUROPE_CAUCASUS' },
  PRT: { iso2: 'PT', region: 'EUROPE_CAUCASUS' },
  PRI: { iso2: 'PR', region: 'AMERICAS' },
  QAT: { iso2: 'QA', region: 'MEA' },
  ROU: { iso2: 'RO', region: 'EUROPE_CAUCASUS' },
  RUS: { iso2: 'RU', region: 'EUROPE_CAUCASUS' },
  RWA: { iso2: 'RW', region: 'MEA' },
  SAU: { iso2: 'SA', region: 'MEA' },
  SEN: { iso2: 'SN', region: 'MEA' },
  SRB: { iso2: 'RS', region: 'EUROPE_CAUCASUS' },
  SLE: { iso2: 'SL', region: 'MEA' },
  SVK: { iso2: 'SK', region: 'EUROPE_CAUCASUS' },
  SVN: { iso2: 'SI', region: 'EUROPE_CAUCASUS' },
  SLB: { iso2: 'SB', region: 'OCEANIA' },
  SOM: { iso2: 'SO', region: 'MEA' },
  ZAF: { iso2: 'ZA', region: 'MEA' },
  SSD: { iso2: 'SS', region: 'MEA' },
  ESP: { iso2: 'ES', region: 'EUROPE_CAUCASUS' },
  LKA: { iso2: 'LK', region: 'ASIA' },
  SDN: { iso2: 'SD', region: 'MEA' },
  SUR: { iso2: 'SR', region: 'AMERICAS' },
  SWZ: { iso2: 'SZ', region: 'MEA' },
  SWE: { iso2: 'SE', region: 'EUROPE_CAUCASUS' },
  CHE: { iso2: 'CH', region: 'EUROPE_CAUCASUS' },
  SYR: { iso2: 'SY', region: 'MEA' },
  TJK: { iso2: 'TJ', region: 'ASIA' },
  TZA: { iso2: 'TZ', region: 'MEA' },
  THA: { iso2: 'TH', region: 'ASIA' },
  TLS: { iso2: 'TL', region: 'ASIA' },
  TGO: { iso2: 'TG', region: 'MEA' },
  TTO: { iso2: 'TT', region: 'AMERICAS' },
  TUN: { iso2: 'TN', region: 'MEA' },
  TUR: { iso2: 'TR', region: 'EUROPE_CAUCASUS', kaOverride: 'თურქეთი' },
  TKM: { iso2: 'TM', region: 'ASIA' },
  UGA: { iso2: 'UG', region: 'MEA' },
  UKR: { iso2: 'UA', region: 'EUROPE_CAUCASUS', kaOverride: 'უკრაინა' },
  ARE: { iso2: 'AE', region: 'MEA' },
  GBR: { iso2: 'GB', region: 'EUROPE_CAUCASUS', kaOverride: 'დიდი ბრიტანეთი' },
  USA: { iso2: 'US', region: 'AMERICAS', kaOverride: 'აშშ' },
  URY: { iso2: 'UY', region: 'AMERICAS' },
  UZB: { iso2: 'UZ', region: 'ASIA' },
  VUT: { iso2: 'VU', region: 'OCEANIA' },
  VEN: { iso2: 'VE', region: 'AMERICAS' },
  VNM: { iso2: 'VN', region: 'ASIA' },
  YEM: { iso2: 'YE', region: 'MEA' },
  ZMB: { iso2: 'ZM', region: 'MEA' },
  ZWE: { iso2: 'ZW', region: 'MEA' },
};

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

function resolveGeorgianName(iso3: string, fallbackEn: string): string {
  const info = COUNTRY_INFO[iso3];
  if (info?.kaOverride) return info.kaOverride;
  if (info?.iso2 && typeof Intl !== 'undefined' && Intl.DisplayNames) {
    try {
      const dn = new Intl.DisplayNames(['ka'], { type: 'region' });
      const translated = dn.of(info.iso2);
      if (translated && translated !== info.iso2) return translated;
    } catch {
      // fallback
    }
  }
  return fallbackEn;
}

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


const KA_OVERRIDES: Record<string, string> = {
  GEO: "საქართველო", USA: "აშშ", GBR: "დიდი ბრიტანეთი", DEU: "გერმანია", FRA: "საფრანგეთი",
  ITA: "იტალია", ESP: "ესპანეთი", JPN: "იაპონია", CHN: "ჩინეთი", IND: "ინდოეთი",
  TUR: "თურქეთი", ARM: "სომხეთი", AZE: "აზერბაიჯანი", RUS: "რუსეთი", UKR: "უკრაინა",
  POL: "პოლონეთი", EST: "ესტონეთი", LVA: "ლატვია", LTU: "ლიეტუვა", CAN: "კანადა",
  AUS: "ავსტრალია", BRA: "ბრაზილია", ARG: "არგენტინა", MEX: "მექსიკა", KOR: "სამხრეთ კორეა",
  SAU: "საუდის არაბეთი", ARE: "არაბთა გაერთიანებული საამიროები", ISR: "ისრაელი", EGY: "ეგვიპტე",
  ZAF: "სამხრეთ აფრიკა", NGA: "ნიგერია", CHE: "შვეიცარია", SWE: "შვედეთი", NOR: "ნორვეგია",
  FIN: "ფინეთი", DNK: "დანია", NLD: "ნიდერლანდები", BEL: "ბელგია", AUT: "ავსტრია",
  GRC: "საბერძნეთი", PRT: "პორტუგალია", IRL: "ირლანდია", NZL: "ახალი ზელანდია", SGP: "სინგაპური",
  MYS: "მალაიზია", THA: "ტაილანდი", VNM: "ვიეტნამი", IDN: "ინდონეზია", PHL: "ფილიპინები",
  KAZ: "ყაზახეთი", UZB: "უზბეკეთი", BLR: "ბელარუსი", MDA: "მოლდოვა", ROU: "რუმინეთი",
  BGR: "ბულგარეთი", HUN: "უნგრეთი", CZE: "ჩეხეთი", SVK: "სლოვაკეთი", HRV: "ხორვატია",
  SRB: "სერბეთი", ISL: "ისლანდია", LUX: "ლუქსემბურგი", QAT: "კატარი", KWT: "ქუვეითი",
  CHL: "ჩილე", COL: "კოლუმბია", PER: "პერუ", PAK: "პაკისტანი", BGD: "ბანგლადეში"
};
const kaDisplay = typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["ka"], { type: "region" }) : null;
const ISO3_TO_2: Record<string, string> = {
  GEO:"GE",USA:"US",GBR:"GB",DEU:"DE",FRA:"FR",ITA:"IT",ESP:"ES",JPN:"JP",CHN:"CN",IND:"IN",
  TUR:"TR",ARM:"AM",AZE:"AZ",RUS:"RU",UKR:"UA",POL:"PL",EST:"EE",LVA:"LV",LTU:"LT",CAN:"CA",
  AUS:"AU",BRA:"BR",ARG:"AR",MEX:"MX",KOR:"KR",SAU:"SA",ARE:"AE",ISR:"IL",EGY:"EG",ZAF:"ZA",
  NGA:"NG",CHE:"CH",SWE:"SE",NOR:"NO",FIN:"FI",DNK:"DK",NLD:"NL",BEL:"BE",AUT:"AT",GRC:"GR",
  PRT:"PT",IRL:"IE",NZL:"NZ",SGP:"SG",MYS:"MY",THA:"TH",VNM:"VN",IDN:"ID",PHL:"PH",KAZ:"KZ",
  UZB:"UZ",BLR:"BY",MDA:"MD",ROU:"RO",BGR:"BG",HUN:"HU",CZE:"CZ",SVK:"SK",HRV:"HR",SRB:"RS",
  ISL:"IS",LUX:"LU",QAT:"QA",KWT:"KW",CHL:"CL",COL:"CO",PER:"PE",PAK:"PK",BGD:"BD"
};
function toGeorgianCountry(code: string, fallback: string): string {
  if (KA_OVERRIDES[code]) return KA_OVERRIDES[code];
  const iso2 = ISO3_TO_2[code];
  if (iso2 && kaDisplay) {
    try { const n = kaDisplay.of(iso2); if (n && n !== iso2) return n; } catch {}
  }
  return fallback;
}


const kaRegionNames = typeof Intl !== "undefined" ? new Intl.DisplayNames(["ka"], { type: "region" }) : null;
const KA_CUSTOM_NAMES: Record<string, string> = {
  GEO: "საქართველო", USA: "აშშ", DEU: "გერმანია", GBR: "დიდი ბრიტანეთი",
  FRA: "საფრანგეთი", JPN: "იაპონია", CHN: "ჩინეთი", TUR: "თურქეთი",
  ARM: "სომხეთი", AZE: "აზერბაიჯანი", UKR: "უკრაინა", POL: "პოლონეთი",
  EST: "ესტონეთი", LVA: "ლატვია", LTU: "ლიეტუვა", ITA: "იტალია",
  ESP: "ესპანეთი", CAN: "კანადა", AUS: "ავსტრალია", KOR: "სამხრეთ კორეა",
  IND: "ინდოეთი", BRA: "ბრაზილია", ISR: "ისრაელი", ARE: "არაბთა გაერთიანებული საამიროები"
};

export default function MacroCharts() {
  const crashlabFilter = useCountrySelection({ maxSelected: MAX_SELECTED_COUNTRIES });
  const [externalFilterOpen, setExternalFilterOpen] = React.useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);
  const [indicator, setIndicator] = useState<'gdp' | 'inflation'>('gdp');
  const [viewMode, setViewMode] = useState<'map' | 'line' | 'bar' | 'table'>('map');
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['GEO', 'USA']);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [regionFilter, setRegionFilter] = useState<RegionKey>('ALL');
  const [yearIndex, setYearIndex] = useState<number>(YEARS.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showDrawer, setShowDrawer] = useState<boolean>(true);
  const [hoveredMapCountry, setHoveredMapCountry] = useState<{
    nameKa: string;
    regionKa: string;
    code?: string;
    val?: number;
    yearly?: Record<number, number>;
    x: number;
    y: number;
  } | null>(null);

  const [dataCache, setDataCache] = useState<Record<string, Record<string, Record<number, number>>>>({
    gdp: {},
    inflation: {},
  });
  const [countryDirectory, setCountryDirectory] = useState<Record<string, CountryMeta>>({});
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeYear = YEARS[yearIndex];
  const wbCode = indicator === 'gdp' ? 'NY.GDP.MKTP.KD.ZG' : 'FP.CPI.TOTL.ZG';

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
        const fallbackEn = f.properties?.name || 'ქვეყანა';
        return {
          id: numId,
          iso3,
          nameKa: iso3 ? resolveGeorgianName(iso3, fallbackEn) : fallbackEn,
          d: pathGenerator(f) || '',
        };
      });
  }, []);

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
            const info = COUNTRY_INFO[iso3];
            nextDir[iso3] = {
              code: iso3,
              iso2: info?.iso2 || '',
              nameEn: enName,
              nameKa: resolveGeorgianName(iso3, enName),
              region: info?.region || 'EUROPE_CAUCASUS',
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

  const applyGroupPreset = (codes: string[]) => {
    setSelectedCodes(codes);
  };

  const allCountriesList = useMemo(() => {
    const list = Object.values(countryDirectory);
    if (list.length > 0) {
      return list.sort((a, b) => {
        const aSel = selectedCodes.includes(a.code) ? 0 : 1;
        const bSel = selectedCodes.includes(b.code) ? 0 : 1;
        if (aSel !== bSel) return aSel - bSel;
        return a.nameKa.localeCompare(b.nameKa, 'ka');
      });
    }
    return [
      { code: 'GEO', iso2: 'GE', nameEn: 'Georgia', nameKa: 'საქართველო', region: 'EUROPE_CAUCASUS' as RegionKey, color: '#F59E0B' },
      { code: 'USA', iso2: 'US', nameEn: 'United States', nameKa: 'აშშ', region: 'AMERICAS' as RegionKey, color: '#38BDF8' },
    ];
  }, [countryDirectory, selectedCodes]);

  const filteredCountries = allCountriesList.filter((c) => {
    const matchesRegion = regionFilter === 'ALL' || c.region === regionFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.nameKa.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q);
    return matchesRegion && matchesSearch;
  });

  const currentSeries = selectedCodes.map((code) => {
    const meta = countryDirectory[code] || {
      code,
      iso2: COUNTRY_INFO[code]?.iso2 || '',
      nameEn: code,
      nameKa: resolveGeorgianName(code, code),
      region: COUNTRY_INFO[code]?.region || ('EUROPE_CAUCASUS' as RegionKey),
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

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400">
                WORLD BANK & OWID • გლობალური მაკრო-ანალიზი ({allCountriesList.length} ქვეყანა)
              </span>
            </div>
            <h3 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              {indicator === 'gdp'
                ? 'მშპ-ს წლიური ზრდა (1995–2024)'
                : 'სამომხმარებლო ინფლაცია CPI (1995–2024)'}
            </h3>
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

        {/* View Switcher Toolbar with Clean FinTech SVG Icons */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/[0.07] py-3 mb-5">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'map'
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
              }`}
            >
              <svg className="h-3.5 w-3.5 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>რუკა</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('line')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'line'
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
              }`}
            >
              <svg className="h-3.5 w-3.5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
              <span>ხაზოვანი</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('bar')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'bar'
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
              }`}
            >
              <svg className="h-3.5 w-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
              <span>სვეტოვანი</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                viewMode === 'table'
                  ? 'bg-white/15 text-white border border-white/20'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border border-transparent'
              }`}
            >
              <svg className="h-3.5 w-3.5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
                <line x1="9" y1="9" x2="9" y2="21" />
              </svg>
              <span>ცხრილი</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowDrawer((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            <span>ქვეყნების ფილტრი ({selectedCodes.length})</span>
          </button>
        </div>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={showDrawer ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#131722]/80 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">წელი:</span>
                <span className="font-mono text-base font-bold text-white">{activeYear}</span>
                {loadingData && (
                  <span className="text-[11px] text-sky-400 animate-pulse">
                    იტვირთება მონაცემები...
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
                      <span className="text-zinc-300">{toGeorgianCountry(meta.code, meta.nameKa)}:</span>
                      <span className="font-mono font-bold text-white">
                        {val !== undefined ? `${val > 0 ? '+' : ''}${val}%` : 'არ არის'}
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
                          const displayNameKa = meta?.nameKa || feat.nameKa;
                          const displayRegionKa = meta
                            ? REGION_LABELS[meta.region]
                            : 'მსოფლიო';

                          return (
                            <path
                              key={feat.id + feat.nameKa}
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
                                  nameKa: toGeorgianCountry(iso3 || "", displayNameKa),
                                  regionKa: displayRegionKa,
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

                    {hoveredMapCountry && (
                      <div
                        style={{
                          left: Math.min(Math.max(hoveredMapCountry.x + 14, 10), 420),
                          top: Math.max(hoveredMapCountry.y - 70, 10),
                        }}
                        className="pointer-events-none absolute z-20 w-52 rounded-xl border border-white/15 bg-[#0D1017]/95 p-3 text-xs shadow-2xl backdrop-blur"
                      >
                        <div className="font-bold text-white leading-snug">
                          {hoveredMapCountry.nameKa}
                        </div>
                        <div className="text-[10px] text-zinc-400 mt-0.5">
                          {hoveredMapCountry.regionKa} • {activeYear} წ.
                        </div>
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
                          <span className="h-2.5 w-2.5 rounded-sm bg-[#BE123C]" />
                          {indicator === 'gdp' ? 'კლება (<0%)' : 'მაღალი (>10%)'}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[#0284C7]" />
                          ზომიერი
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm bg-[#047857]" />
                          {indicator === 'gdp' ? 'მაღალი ზრდა (>5%)' : 'დაბალი (<2%)'}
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
                      className="w-full h-[270px] sm:h-[310px] overflow-visible cursor-crosshair select-none touch-none"
                    >
                      {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                        const val = minVal + step * range;
                        const y = getY(val);
                        return (
                          <g key={step}>
                            <line
                              x1={padL}
                              y1={y}
                              x2={width - padR}
                              y2={y}
                              stroke="rgba(255,255,255,0.06)"
                            />
                            <text
                              x={padL - 8}
                              y={y + 4}
                              textAnchor="end"
                              className="fill-zinc-500 font-mono text-[10px]"
                            >
                              {Math.round(val)}%
                            </text>
                          </g>
                        );
                      })}

                      {minVal < 0 && maxVal > 0 && (
                        <line
                          x1={padL}
                          y1={getY(0)}
                          x2={width - padR}
                          y2={getY(0)}
                          stroke="rgba(255,255,255,0.22)"
                          strokeDasharray="4 4"
                        />
                      )}

                      {currentSeries.map(({ meta, yearly }) => {
                        const pts = YEARS.map((y, idx) => {
                          const v = yearly[y];
                          return v !== undefined ? { x: getX(idx), y: getY(v) } : null;
                        }).filter((p): p is { x: number; y: number } => p !== null);

                        if (pts.length === 0) return null;

                        return (
                          <path
                            key={meta.code}
                            d={buildSmoothPath(pts)}
                            fill="none"
                            stroke={meta.color}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                          />
                        );
                      })}

                      <line
                        x1={getX(yearIndex)}
                        y1={padT}
                        x2={getX(yearIndex)}
                        y2={height - padB}
                        stroke="rgba(255,255,255,0.35)"
                      />

                      {currentSeries.map(({ meta, yearly }) => {
                        const val = yearly[activeYear];
                        if (val === undefined) return null;
                        return (
                          <circle
                            key={meta.code}
                            cx={getX(yearIndex)}
                            cy={getY(val)}
                            r="4.5"
                            fill={meta.color}
                            stroke="#080B11"
                            strokeWidth="2"
                          />
                        );
                      })}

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
                    </svg>
                  </motion.div>
                )}

                {viewMode === 'bar' && (
                  <motion.div
                    key="bar"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3 py-2 max-h-[300px] overflow-y-auto pr-1"
                  >
                    {currentSeries.map(({ meta, yearly }) => {
                      const val = yearly[activeYear];
                      const barPct =
                        val !== undefined ? Math.min(Math.abs(val) * 6, 100) : 0;
                      const isNeg = (val || 0) < 0;
                      return (
                        <div key={meta.code} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-zinc-200">{toGeorgianCountry(meta.code, meta.nameKa)}</span>
                            <span
                              className={`font-mono font-bold ${
                                val === undefined
                                  ? 'text-zinc-500'
                                  : isNeg
                                  ? 'text-rose-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {val !== undefined ? `${val > 0 ? '+' : ''}${val}%` : 'არ არის'}
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-white/[0.06] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${barPct}%` }}
                              transition={{ duration: 0.35 }}
                              className="h-full rounded-full"
                              style={{
                                backgroundColor: isNeg ? '#F43F5E' : meta.color,
                              }}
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
                    className="overflow-x-auto max-h-[300px]"
                  >
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-zinc-400">
                          <th className="py-2 pr-3 font-medium">ქვეყანა</th>
                          <th className="py-2 px-2 font-mono">2000</th>
                          <th className="py-2 px-2 font-mono">2008</th>
                          <th className="py-2 px-2 font-mono">2020</th>
                          <th className="py-2 px-2 font-mono">2022</th>
                          <th className="py-2 pl-2 font-mono text-amber-400">{activeYear}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {currentSeries.map(({ meta, yearly }) => {
                          const cells = [2000, 2008, 2020, 2022, activeYear];
                          return (
                            <tr key={meta.code} className="hover:bg-white/[0.02]">
                              <td className="py-2.5 pr-3 font-medium text-white flex items-center gap-2">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: meta.color }}
                                />
                                <span>{toGeorgianCountry(meta.code, meta.nameKa)}</span>
                              </td>
                              {cells.map((yr, idx) => {
                                const v = yearly[yr];
                                return (
                                  <td
                                    key={`${yr}-${idx}`}
                                    className={`py-2.5 px-2 font-mono ${
                                      v === undefined
                                        ? 'text-zinc-600'
                                        : v < 0
                                        ? 'text-rose-400'
                                        : 'text-zinc-200'
                                    }`}
                                  >
                                    {v !== undefined ? `${v}%` : '—'}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Timeline Scrubber */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#131722]/70 px-3.5 py-2.5">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400 shrink-0"
              >
                {isPlaying ? (
                  <>
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="6" y="4" width="4" height="16" />
                      <rect x="14" y="4" width="4" height="16" />
                    </svg>
                    <span>პაუზა</span>
                  </>
                ) : (
                  <>
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    <span>გაშვება</span>
                  </>
                )}
              </button>

              <span className="font-mono text-[11px] text-zinc-500">1995</span>
              <input
                type="range"
                min={0}
                max={YEARS.length - 1}
                value={yearIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setYearIndex(Number(e.target.value));
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-zinc-500">2024</span>
            </div>
          </div>

          {/* Compact Collapsible Country Filter Popover */}
          <div ref={dropdownRef} className="relative mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0F17]/90 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-zinc-400">შერჩეული ქვეყნები:</span>
              {selectedCodes.map((code) => {
                const meta = filteredCountries.find((item) => item.code === code);
                const label = meta ? toGeorgianCountry(code, meta.nameKa) : toGeorgianCountry(code, code);
                return (
                  <span
                    key={code}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-200"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta?.color || "#38bdf8" }} />
                    {label}
                    {selectedCodes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => toggleCountry(code)}
                        className="ml-0.5 text-zinc-400 hover:text-rose-400"
                        aria-label="წაშლა"
                      >
                        ×
                      </button>
                    )}
                  </span>
                );
              })}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCountryDropdownOpen((prev: boolean) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 transition cursor-pointer"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span>ქვეყნების ფილტრი ({selectedCodes.length})</span>
                <svg
                  className={`h-3.5 w-3.5 transition-transform ${countryDropdownOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {countryDropdownOpen && (
                <div className="absolute right-0 bottom-full mb-2 z-50 w-80 sm:w-96 rounded-xl border border-white/15 bg-[#0A0E17] p-3.5 shadow-2xl shadow-black/80">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold text-white">აირჩიეთ ქვეყნები შესადარებლად</span>
                    {selectedCodes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCodes(["GEO"])}
                        className="text-[11px] text-amber-400 hover:underline"
                      >
                        გასუფთავება
                      </button>
                    )}
                  </div>

                  <div className="relative mb-2">
                    <select
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value as RegionKey)}
                      className="w-full appearance-none rounded-lg border border-white/10 bg-[#060910] px-3 py-1.5 pr-8 text-xs text-zinc-200 focus:border-sky-400 focus:outline-none cursor-pointer"
                    >
                      {(Object.keys(REGION_LABELS) as RegionKey[]).map((key) => (
                        <option key={key} value={key}>
                          {REGION_LABELS[key]}
                        </option>
                      ))}
                    </select>
                    <svg
                      className="pointer-events-none absolute right-2.5 top-2 h-3.5 w-3.5 text-zinc-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    <button
                      type="button"
                      onClick={() => applyGroupPreset(["GEO", "ARM", "AZE", "TUR"])}
                      className="rounded-md border border-white/10 bg-[#060910] px-2 py-1 text-[10px] text-zinc-300 hover:border-amber-400/50 hover:text-amber-300 transition"
                    >
                      + კავკასია და რეგიონი
                    </button>
                    <button
                      type="button"
                      onClick={() => applyGroupPreset(["GEO", "USA", "DEU", "GBR", "JPN"])}
                      className="rounded-md border border-white/10 bg-[#060910] px-2 py-1 text-[10px] text-zinc-300 hover:border-sky-400/50 hover:text-sky-300 transition"
                    >
                      + G7 ლიდერები
                    </button>
                    <button
                      type="button"
                      onClick={() => applyGroupPreset(["GEO", "EST", "LTU", "LVA", "POL"])}
                      className="rounded-md border border-white/10 bg-[#060910] px-2 py-1 text-[10px] text-zinc-300 hover:border-emerald-400/50 hover:text-emerald-300 transition"
                    >
                      + აღმ. ევროპა
                    </button>
                  </div>

                  <div className="relative mb-2">
                    <svg
                      className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500"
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
                      className="w-full rounded-lg border border-white/10 bg-[#060910] pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                    {filteredCountries.map((c) => {
                      const active = selectedCodes.includes(c.code);
                      const currentVal = dataCache[indicator]?.[c.code]?.[activeYear];
                      const labelKa = toGeorgianCountry(c.code, c.nameKa);
                      return (
                        <label
                          key={c.code}
                          onClick={() => toggleCountry(c.code)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs cursor-pointer transition ${
                            active
                              ? "bg-white/10 text-white font-medium"
                              : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            <span
                              className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border text-[9px] ${
                                active
                                  ? "border-transparent text-zinc-950 font-bold"
                                  : "border-white/25 bg-transparent"
                              }`}
                              style={{ backgroundColor: active ? c.color : "transparent" }}
                            >
                              {active ? "✓" : ""}
                            </span>
                            <span className="truncate">{labelKa}</span>
                          </div>
                          <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                            {currentVal !== undefined ? `${currentVal}%` : ""}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Source Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            მონაცემთა წყარო: World Bank Open Data API ({wbCode}) • Our World in Data
          </span>
          <span>1995–2024 წლების ოფიციალური სტატისტიკა</span>
        </div>
      </div>
    </motion.section>
  );
}