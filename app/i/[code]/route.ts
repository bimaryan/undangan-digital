import { NextRequest, NextResponse } from "next/server";
import { getShortLinkTarget } from "@/lib/undangan";
import { getLongGuestPath } from "@/lib/whatsapp";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const target = await getShortLinkTarget(code);

  if (!target) {
    return NextResponse.redirect(new URL("/", req.url), {
      status: 307,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const destPath = getLongGuestPath(target.slug, target.nama, target.tamu_id);
  return NextResponse.redirect(new URL(destPath, req.url), {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}
