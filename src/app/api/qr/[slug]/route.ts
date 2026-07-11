import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { requireDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { getGuestUrl } from "@/lib/utils";

type RouteParams = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { slug } = await params;
  const db = requireDb();

  const [event] = await db.select().from(events).where(eq(events.slug, slug));
  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const url = getGuestUrl(slug);
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 512,
    margin: 2,
    color: {
      dark: event.accentColor,
      light: "#ffffff",
    },
  });

  const base64 = qrDataUrl.replace(/^data:image\/png;base64,/, "");
  const buffer = Buffer.from(base64, "base64");

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
