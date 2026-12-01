import { NextResponse } from 'next/server';

const SCENARIOS: Record<
  string,
  {
    name: string;
    period: string;
    wbYear: string;
    stocks: number;
    bonds: number;
    gold: number;
    cash: number;
    macro: { usGdp: number; usInflation: number; geoGdp: number; geoInflation: number };
    driverNote: string;
  }
> = {
  '2008': {
    name: '2008 გლობალური ფინანსური კრიზისი',
    period: 'ოქტ. 2007 – მარ. 2009',
    wbYear: '2009',
    stocks: -56.8,
    bonds: 12.4,
    gold: 24.5,
    cash: 2.1,
    macro: { usGdp: -2.58, usInflation: -0.36, geoGdp: -3.65, geoInflation: 1.73 },
    driverNote: 'საბანკო ლიკვიდობის კრიზისისა და S&P 500-ის 56.8%-იანი ვარდნის ფონზე სახაზინო ობლიგაციებმა (+12.4%) და ოქრომ (+24.5%) დამცავი ბუფერის როლი შეასრულეს.',
  },
  '2020': {
    name: '2020 COVID-19 ბაზრის ვარდნა',
    period: 'თებ. 2020 – მარ. 2020',
    wbYear: '2020',
    stocks: -33.9,
    bonds: 4.8,
    gold: -3.6,
    cash: 0.2,
    macro: { usGdp: -2.21, usInflation: 1.23, geoGdp: -6.29, geoInflation: 5.2 },
    driverNote: 'პანდემიური ლოქდაუნებით გამოწვეული მკვეთრი რეცესიის დროს აქციების სწრაფი ვარდნა ნაწილობრივ დააბალანსა ობლიგაციების სტაბილურობამ (+4.8%).',
  },
  '2022': {
    name: '2022 ინფლაციისა და განაკვეთების შოკი',
    period: 'იან. 2022 – ოქტ. 2022',
    wbYear: '2022',
    stocks: -25.4,
    bonds: -16.8,
    gold: -9.2,
    cash: 1.4,
    macro: { usGdp: 2.51, usInflation: 8.0, geoGdp: 10.96, geoInflation: 11.9 },
    driverNote: 'მაღალი ინფლაციისა (8.0% აშშ-ში) და FED-ის მიერ საპროცენტო განაკვეთების აგრესიული ზრდის გამო ერთდროულად დაეცა როგორც აქციები (-25.4%), ისე ობლიგაციები (-16.8%).',
  },
  '2000': {
    name: '2000 Dot-Com ბუშტის გასკდომა',
    period: 'მარ. 2000 – ოქტ. 2002',
    wbYear: '2001',
    stocks: -49.1,
    bonds: 28.6,
    gold: 14.2,
    cash: 7.8,
    macro: { usGdp: 0.95, usInflation: 2.83, geoGdp: 4.81, geoInflation: 4.65 },
    driverNote: 'ტექნოლოგიური სექტორის გადაფასების კორექციისას აქციების ხანგრძლივი ვარდნა წარმატებით დააზღვია ობლიგაციების მაღალმა შემოსავლიანობამ (+28.6%).',
  },
};

async function callGemini(model: string, prompt: string, apiKey: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 1000,
            temperature: 0.4,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text && text.length > 80 ? text : null;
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

    const macroData = {
      year: scenario.wbYear,
      ...scenario.macro,
    };

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    let analysis: string | null = null;

    if (apiKey) {
      const prompt = `შენ ხარ უფროსი ფინანსური რისკ-ანალიტიკოსი (FRED ისტორიულ მონაცემებსა და World Bank Open Data მაკროეკონომიკურ ინდიკატორებზე დაყრდნობით).
დაწერე პროფესიონალური, სრულყოფილი და დეტალური სტრეს-ტესტის დასკვნა მხოლოდ ქართულ ენაზე (არ გამოიყენო ინგლისური სიტყვები ტერმინების გარდა).

მონაცემები:
- სცენარი: ${scenario.name} (${scenario.period})
- საწყისი კაპიტალი: $${capital.toLocaleString()} | საბოლოო კაპიტალი: $${finalCapital.toLocaleString()} (${portfolioReturnPct.toFixed(2)}%, სხვაობა: $${pnl.toLocaleString()})
- პორტფელის სტრუქტურა: აქციები ${weights.stocks}%, ობლიგაციები ${weights.bonds}%, ოქრო ${weights.gold}%, ნაღდი ფული ${weights.cash}%
- World Bank (${scenario.wbYear} წ.): აშშ მშპ ზრდა ${scenario.macro.usGdp}%, აშშ ინფლაცია ${scenario.macro.usInflation}%; საქართველო მშპ ზრდა ${scenario.macro.geoGdp}%, საქართველო ინფლაცია ${scenario.macro.geoInflation}%

აუცილებლად ჩამოაყალიბე ზუსტად ეს 4 პუნქტი სრული წინადადებებით:
• **შედეგის მიზეზი და რისკის წყარო:** ახსენი, რატომ დაფიქსირდა ${portfolioReturnPct.toFixed(2)}%-იანი შედეგი და რომელი აქტივი იყო ვარდნის მთავარი წყარო.
• **დამცავი აქტივების როლი:** შეაფასე, როგორ იმუშავა ობლიგაციების (${weights.bonds}%), ოქროს (${weights.gold}%) და ქეშის (${weights.cash}%) ბუფერმა ამ კონკრეტულ შოკში.
• **მაკროეკონომიკური კონტექსტი (World Bank):** დააკავშირე შედეგი იმ წლის რეალურ მშპ-სა და ინფლაციის მაჩვენებლებთან (აშშ და საქართველო).
• **რეკომენდაცია დივერსიფიკაციისთვის:** მიეცი კონკრეტული, პრაქტიკული რჩევა პორტფელის რისკის შესამცირებლად.`;

      analysis =
        (await callGemini('gemini-3.8-flash', prompt, apiKey)) ||
        (await callGemini('gemini-3.8-flash-lite', prompt, apiKey));
    }

    if (!analysis) {
      analysis = `• **შედეგის მიზეზი და რისკის წყარო:** ${scenario.name}-ის პერიოდში (${scenario.period}) პორტფელის მაქსიმალურმა ვარდნამ შეადგინა ${portfolioReturnPct.toFixed(2)}% ($${Math.abs(pnl).toLocaleString()}), რაც ძირითადად აქციების (${weights.stocks}%) პოზიციაზე დაფიქსირებულმა ${scenario.stocks}%-იანმა კორექციამ განაპირობა.\n• **დამცავი აქტივების როლი:** ${scenario.driverNote}\n• **მაკროეკონომიკური კონტექსტი (World Bank):** ${scenario.wbYear} წელს აშშ-ის მშპ-ს ზრდამ შეადგინა ${scenario.macro.usGdp}% (ინფლაცია: ${scenario.macro.usInflation}%), ხოლო საქართველოს ეკონომიკაში დაფიქსირდა მშპ-ს ${scenario.macro.geoGdp}%-იანი დინამიკა და ${scenario.macro.geoInflation}%-იანი ინფლაცია, რამაც პირდაპირი გავლენა იქონია აქტივების ფასებსა და ლიკვიდობაზე.\n• **რეკომენდაცია დივერსიფიკაციისთვის:** კრიზისულ პერიოდებში კაპიტალის ღრმა ვარდნის (Max Drawdown) შესამცირებლად რეკომენდებულია აქციების წილის 45–50%-მდე დაბალანსება და დამცავი ინსტრუმენტების (სახაზინო ობლიგაციები და ოქრო) ჯამური წილის 35–40%-მდე გაზრდა.`;
    }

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
    return NextResponse.json({ error: err.message || 'სერვერის შეცდომა' }, { status: 500 });
  }
}
