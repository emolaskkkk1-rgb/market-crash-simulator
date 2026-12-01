import { NextResponse } from 'next/server';

const SCENARIOS: Record<string, { name: string; period: string; wbYear: string; stocks: number; bonds: number; gold: number; cash: number }> = {
  '2008': { name: '2008 გლობალური ფინანსური კრიზისი', period: 'ოქტ. 2007 – მარ. 2009', wbYear: '2009', stocks: -56.8, bonds: 12.4, gold: 24.5, cash: 2.1 },
  '2020': { name: '2020 COVID-19 ბაზრის ვარდნა', period: 'თებ. 2020 – მარ. 2020', wbYear: '2020', stocks: -33.9, bonds: 4.8, gold: -3.6, cash: 0.2 },
  '2022': { name: '2022 ინფლაციისა და განაკვეთების შოკი', period: 'იან. 2022 – ოქტ. 2022', wbYear: '2022', stocks: -25.4, bonds: -16.8, gold: -9.2, cash: 1.4 },
  '2000': { name: '2000 Dot-Com ბუშტის გასკდომა', period: 'მარ. 2000 – ოქტ. 2002', wbYear: '2001', stocks: -49.1, bonds: 28.6, gold: 14.2, cash: 7.8 },
};

async function fetchWBIndicator(country: string, indicator: string, year: string): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?format=json&date=${year}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const val = data?.[1]?.[0]?.value;
    return typeof val === 'number' ? Number(val.toFixed(2)) : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const capital = Number(body.capital) || 10000;
    const scenarioKey = String(body.scenario || '2008');
    const weights = body.weights || { stocks: 60, bonds: 20, gold: 10, cash: 10 };

    const scenario = SCENARIOS[scenarioKey] || SCENARIOS['2008'];

    const portfolioReturnPct =
      (weights.stocks / 100) * scenario.stocks +
      (weights.bonds / 100) * scenario.bonds +
      (weights.gold / 100) * scenario.gold +
      (weights.cash / 100) * scenario.cash;

    const finalCapital = Math.round(capital * (1 + portfolioReturnPct / 100));
    const pnl = finalCapital - capital;

    // World Bank Open Data API-დან რეალური მაკრო-მაჩვენებლების წამოღება პარალელურად
    const [usGdp, usInflation, geoGdp, geoInflation] = await Promise.all([
      fetchWBIndicator('USA', 'NY.GDP.MKTP.KD.ZG', scenario.wbYear),
      fetchWBIndicator('USA', 'FP.CPI.TOTL.ZG', scenario.wbYear),
      fetchWBIndicator('GEO', 'NY.GDP.MKTP.KD.ZG', scenario.wbYear),
      fetchWBIndicator('GEO', 'FP.CPI.TOTL.ZG', scenario.wbYear),
    ]);

    const macroData = {
      year: scenario.wbYear,
      usGdp,
      usInflation,
      geoGdp,
      geoInflation,
    };

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY არ მოიძებნა' }, { status: 500 });
    }

    const macroContext = `World Bank (${scenario.wbYear} წ.) რეალური მაკრო-მონაცემები: აშშ მშპ ზრდა ${usGdp ?? 'N/A'}%, აშშ ინფლაცია ${usInflation ?? 'N/A'}%; საქართველოს მშპ ზრდა ${geoGdp ?? 'N/A'}%, საქართველოს ინფლაცია ${geoInflation ?? 'N/A'}%.`;

    const prompt = `შენ ხარ ფინანსური რისკ-ანალიტიკოსი (FRED და World Bank Open Data მონაცემებზე დაყრდნობით). გააანალიზე მომხმარებლის პორტფელის სტრეს-ტესტი მოკლედ, პროფესიონალურად და ქართულ ენაზე (მაქსიმუმ 4-5 წინადადება):
- სცენარი: ${scenario.name} (${scenario.period})
- საწყისი კაპიტალი: $${capital}
- განაწილება: აქციები ${weights.stocks}%, ობლიგაციები ${weights.bonds}%, ოქრო ${weights.gold}%, ნაღდი ფული ${weights.cash}%
- პორტფელის შედეგი: ${portfolioReturnPct.toFixed(1)}% (საბოლოო კაპიტალი: $${finalCapital}, სხვაობა: $${pnl})
- ${macroContext}

დაწერე: 1) როგორ აისახა იმ პერიოდის მაკროეკონომიკური შოკი (მშპ/ინფლაცია) ამ პორტფელზე; 2) ერთი კონკრეტული რეკომენდაცია დივერსიფიკაციისთვის.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const geminiData = await geminiRes.json();

    if (!geminiRes.ok) {
      console.error('Gemini API Error:', JSON.stringify(geminiData));
      return NextResponse.json(
        { error: geminiData?.error?.message || 'Gemini API შეცდომა' },
        { status: 502 }
      );
    }

    const analysis =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'ანალიზი ვერ გენერირდა.';

    return NextResponse.json({
      scenarioName: scenario.name,
      period: scenario.period,
      portfolioReturnPct: Number(portfolioReturnPct.toFixed(2)),
      finalCapital,
      pnl,
      macroData,
      analysis,
    });
  } catch (err: any) {
    console.error('Simulate Route Error:', err);
    return NextResponse.json({ error: err.message || 'სერვერის შეცდომა' }, { status: 500 });
  }
}
