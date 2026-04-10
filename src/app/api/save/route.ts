import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // The GAS_WEBAPP_URL should be added to Vercel/Environment variables
    const webAppUrl = process.env.GAS_WEBAPP_URL;

    if (!webAppUrl) {
      return NextResponse.json(
        { ok: false, error: "GAS_WEBAPP_URL not configured in environment variables." },
        { status: 500 }
      );
    }

    const response = await fetch(webAppUrl, {
      method: "POST",
      body: JSON.stringify(body),
      headers: {
        "Content-Type": "application/json",
      },
      redirect: "follow",
    });

    const responseText = await response.text();

    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      console.error("GAS non-JSON response:", response.status, responseText.slice(0, 300));
      return NextResponse.json(
        { ok: false, error: `Error del servidor GAS (status ${response.status}). Intentá de nuevo.` },
        { status: 502 }
      );
    }

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("API Error:", error);
    return NextResponse.json(
      { ok: false, error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}
