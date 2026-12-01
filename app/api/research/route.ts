import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.consent) {
      return NextResponse.json(
        { ok: false, error: 'გთხოვთ, დაადასტუროთ თანხმობა მონაცემთა დამუშავებაზე.' },
        { status: 400 }
      );
    }

    const scriptUrl = process.env.GOOGLE_SCRIPT_URL?.trim();
    const sharedSecret = process.env.SHARED_SECRET?.trim();

    if (!scriptUrl || !sharedSecret) {
      return NextResponse.json(
        { ok: false, error: 'აკლია GOOGLE_SCRIPT_URL ან SHARED_SECRET (.env.local ფაილში).' },
        { status: 500 }
      );
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        secret: sharedSecret,
        data: body,
      }),
      redirect: 'follow',
    });

    const text = await response.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { ok: false, error: `Apps Script-მა JSON-ის ნაცვლად დააბრუნა HTML/ტექსტი (შეამოწმე Deploy -> Who has access: Anyone).` },
        { status: 502 }
      );
    }

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: `Google Sheets შეცდომა: ${result.error || 'unknown'}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return NextResponse.json(
      { ok: false, error: `კავშირის შეცდომა: ${error.message || 'unknown'}` },
      { status: 500 }
    );
  }
}
