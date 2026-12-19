import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_INDICATORS = new Set(['NY.GDP.MKTP.KD.ZG', 'FP.CPI.TOTL.ZG']);

export async function GET(req: NextRequest) {
  const indicator = req.nextUrl.searchParams.get('indicator') || 'NY.GDP.MKTP.KD.ZG';
  if (!ALLOWED_INDICATORS.has(indicator)) {
    return NextResponse.json({ error: 'Invalid indicator', rows: [] }, { status: 400 });
  }

  const url = `https://api.worldbank.org/v2/country/all/indicator/${indicator}?date=1995:2024&format=json&per_page=4000&page=1`;
  try {
    const res = await fetch(url, { next: { revalidate: 86400 }, headers: { Accept: 'application/json' } });
    if (!res.ok) return NextResponse.json({ indicator, rows: [] }, { status: 200 });
    const json = await res.json();
    const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
    return NextResponse.json({ indicator, rows }, { status: 200 });
  } catch {
    return NextResponse.json({ indicator, rows: [] }, { status: 200 });
  }
}
