# Market Crash Simulator — AI Portfolio Stress-Testing & Risk Lab

**Live Demo:** [market-crash-simulator.vercel.app](https://market-crash-simulator.vercel.app)  
**User Discovery Survey:** [market-crash-simulator.vercel.app/research](https://market-crash-simulator.vercel.app/research)

## პროექტის აღწერა
**Market Crash Simulator** არის ფინანსური სტრეს-ტესტირებისა და რისკების ანალიზის ვებ-აპლიკაცია, რომელიც მომხმარებელს საშუალებას აძლევს გამოსცადოს საინვესტიციო პორტფელი ბოლო 25 წლის უმსხვილეს ფინანსურ კრიზისებში (2000 Dot-Com, 2008 Global Financial Crisis, 2020 COVID-19, 2022 Inflation Shock) რეალური კაპიტალის დაკარგვის გარეშე.

## ძირითადი ფუნქციონალი
- **პორტფელის კრიზისების სიმულაცია:** ითვლის მაქსიმალურ ვარდნას (`Max Drawdown`), მინიმალურ ღირებულებას და კაპიტალის აღდგენის სავარაუდო დროს.
- **სავალუტო რისკის მოდელირება (`USD $` / `GEL ₾`):** World Bank-ის ოფიციალური გაცვლითი კურსის (`PA.NUS.FCRF`) მიხედვით აჩვენებს, როგორ მოქმედებს დოლარი/ლარის კურსის ცვლილება პორტფელზე.
- **Panic Sell vs. Hold შედარება:** ქცევითი ფინანსების მოდული, რომელიც აჩვენებს ფსკერზე პანიკურ გაყიდვასა და 5-წლიან მოთმინებას შორის ფულად სხვაობას.
- **AI Auto-Rebalance & Risk Analyst (Gemini AI):** აგენტი აანალიზებს შედეგებს 4 სტრუქტურირებულ პუნქტად ქართულ ენაზე და ერთი კლიკით სთავაზობს ოპტიმიზებულ განაწილებას.
- **ინტერაქტიული მაკრო-გრაფიკები:** ჩაშენებული **Our World in Data** ვიჯეტები აშშ-ისა და საქართველოს რეალური მშპ-ს ზრდისა და ინფლაციის შესადარებლად.
- **User Discovery კვლევის პლატფორმა (`/research`):** 15-კითხვიანი სტრუქტურირებული კითხვარი მომხმარებელთა ქცევის შესასწავლად.

## მონაცემთა წყაროები და ტექნოლოგიები
- **Frontend & Backend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **AI მოდელი:** Google Gemini API (`gemini-3.8-flash` / `gemini-3.8-flash-lite`)
- **საბაზრო და მაკრო მონაცემები:**
  - [Federal Reserve Economic Data (FRED)](https://fred.stlouisfed.org/)
  - [World Bank Open Data API](https://data.worldbank.org/) (`NY.GDP.MKTP.KD.ZG`, `FP.CPI.TOTL.ZG`, `PA.NUS.FCRF`)
  - [Our World in Data](https://ourworldindata.org/)
- **Deployment:** Vercel

## დიზაინ-სისტემა, ანიმაცია და რესურსების ლიცენზიები
ინტერფეისის დაპროექტებისას გამოყენებულია შემდეგი 3 რესურსი:
1. **shadcn/ui (`ui.shadcn.com`)** — ბარათების, ფორმებისა და სეგმენტირებული ღილაკების იერარქია (**MIT License**, უფასო/Open Source).
2. **Aceternity UI (`ui.aceternity.com`)** — Dark-Mode (`#07090E`), ბადისებრი ფონი და AI ბლოკის მნათობი აქცენტები (**MIT License**, უფასო კომპონენტები).
3. **Motion (`motion.dev`)** — შედეგების რბილი გამოჩენის (`fadeSlideUp`) და ინტერაქტიული გადასვლების პრინციპები `prefers-reduced-motion` ხელმისაწვდომობის სრული დაცვით (**MIT License**, უფასო).

## ლოკალურად გაშვება
1. დააყენეთ ბიბლიოთეკები: `npm install`
2. `.env.local` ფაილში დაამატეთ: `GEMINI_API_KEY=თქვენი_გასაღები`
3. გაუშვით სერვერი: `npm run dev`

> *დისქლეიმერი: სიმულაცია ატარებს საგანმანათლებლო და კვლევით ხასიათს და არ წარმოადგენს საინვესტიციო რჩევას.*
