import { NextResponse } from "next/server";

type ScenarioKey = "2008_gfc" | "2020_covid" | "2022_inflation";

const SCENARIOS: Record<
  ScenarioKey,
  {
    name: string;
    period: string;
    impacts: { stocks: number; bonds: number; gold: number; cash: number };
    recoveryMonths: number;
  }
> = {
  "2008_gfc": {
    name: "2008 წლის გლობალური ფინანსური კრიზისი",
    period: "2007 ოქტომბერი – 2009 მარტი",
    impacts: { stocks: -0.568, bonds: 0.052, gold: 0.045, cash: 0.01 },
    recoveryMonths: 49,
  },
  "2020_covid": {
    name: "2020 COVID-19 პანდემიური ვარდნა",
    period: "2020 თებერვალი – 2020 მარტი",
    impacts: { stocks: -0.339, bonds: 0.031, gold: 0.038, cash: 0.002 },
    recoveryMonths: 5,
  },
  "2022_inflation": {
    name: "2022 ინფლაციური და განაკვეთების შოკი",
    period: "2022 იანვარი – 2022 ოქტომბერი",
    impacts: { stocks: -0.254, bonds: -0.171, gold: -0.025, cash: 0.015 },
    recoveryMonths: 14,
  },
};

async function fetchLiveFredSP500() {
  try {
    const res = await fetch("https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500", {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("FRED fetch failed");
    const text = await res.text();
    const lines = text.trim().split("\n");
    for (let i = lines.length - 1; i >= 1; i--) {
      const [date, val] = lines[i].split(",");
      if (val && val !== "." && !isNaN(Number(val))) {
        return {
          latestValue: Number(val),
          observationDate: date.trim(),
          sourceUrl: "https://fred.stlouisfed.org/series/SP500",
        };
      }
    }
    throw new Error("No valid FRED data");
  } catch {
    return {
      latestValue: null,
      observationDate: "უახლესი საბაზრო სესია",
      sourceUrl: "https://fred.stlouisfed.org/series/SP500",
    };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const stocks = Number(body.stocks ?? 0);
    const bonds = Number(body.bonds ?? 0);
    const gold = Number(body.gold ?? 0);
    const cash = Number(body.cash ?? 0);
    const scenarioKey = body.scenario as ScenarioKey;

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: "გთხოვთ მიუთითოთ საწყისი თანხა ($0-ზე მეტი)." },
        { status: 400 }
      );
    }

    const totalWeight = stocks + bonds + gold + cash;
    if (Math.round(totalWeight) !== 100) {
      return NextResponse.json(
        { error: `აქტივების ჯამი უნდა იყოს 100% (ახლა არის ${totalWeight}%).` },
        { status: 400 }
      );
    }

    const scenario = SCENARIOS[scenarioKey];
    if (!scenario) {
      return NextResponse.json(
        { error: "არჩეული კრიზისის სცენარი ვერ მოიძებნა." },
        { status: 400 }
      );
    }

    // 1. რეალური მონაცემის წამოღება FRED API-დან
    const fredData = await fetchLiveFredSP500();

    // 2. Max Drawdown-ის გამოთვლა
    const portfolioReturn =
      (stocks / 100) * scenario.impacts.stocks +
      (bonds / 100) * scenario.impacts.bonds +
      (gold / 100) * scenario.impacts.gold +
      (cash / 100) * scenario.impacts.cash;

    const maxDrawdownPercent = Number((portfolioReturn * 100).toFixed(2));
    const dollarChange = Number((amount * portfolioReturn).toFixed(2));
    const lowestValue = Number((amount + dollarChange).toFixed(2));

    // 3. AI აგენტის გამოძახება (Gemini API)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "სერვერზე GEMINI_API_KEY არ არის კონფიგურირებული." },
        { status: 500 }
      );
    }

    const prompt = `შენ ხარ პროფესიონალი ფინანსური რისკ-ანალიტიკოსი AI აგენტი პლატფორმაზე "Market Crash Simulator".
გააანალიზე მომხმარებლის პორტფელის სტრეს-ტესტის შედეგები მოკლედ, კონკრეტულად და გასაგებ ქართულ ენაზე (მაქსიმუმ 4-5 წინადადება, პუნქტებად):

- საწყისი კაპიტალი: $${amount}
- პორტფელი: აქციები (S&P 500) ${stocks}%, ობლიგაციები ${bonds}%, ოქრო ${gold}%, ნაღდი ფული ${cash}%
- სცენარი: ${scenario.name} (${scenario.period})
- Max Drawdown (მაქსიმალური ვარდნა): ${maxDrawdownPercent}% ($${dollarChange})
- მინიმალური ღირებულება კრიზისის პიკზე: $${lowestValue}
- სავარაუდო აღდგენის დრო: ~${scenario.recoveryMonths} თვე
- FRED S&P 500 მიმდინარე ინდექსი: ${fredData.latestValue ?? "N/A"} (${fredData.observationDate})

მიუთითე: 1) რატომ მიიღო პორტფელმა ეს შედეგი, 2) რომელი აქტივი იყო მთავარი რისკის წყარო ან დამცავი, 3) ერთი კონკრეტული რეკომენდაცია რისკის შესამცირებლად.`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API Error:", errText);
      return NextResponse.json(
        { error: "AI აგენტთან დაკავშირება ვერ მოხერხდა. შეამოწმეთ API კვოტა ან გასაღები." },
        { status: 502 }
      );
    }

    const geminiData = await geminiRes.json();
    const aiAnalysis =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "ანალიზის გენერირება ვერ მოხერხდა.";

    return NextResponse.json({
      scenario: scenario.name,
      period: scenario.period,
      maxDrawdownPercent,
      dollarChange,
      lowestValue,
      recoveryMonths: scenario.recoveryMonths,
      aiAnalysis,
      metadata: {
        source: "FRED (Federal Reserve Bank of St. Louis) — Series SP500",
        sourceUrl: fredData.sourceUrl,
        sp500Latest: fredData.latestValue,
        sp500Date: fredData.observationDate,
        analyzedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error("Simulate API Error:", err);
    return NextResponse.json(
      { error: "სერვერული შეცდომა სიმულაციის დამუშავებისას." },
      { status: 500 }
    );
  }
}
