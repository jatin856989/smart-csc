import { NextResponse } from "next/server";
import { readAdminStore } from "@/lib/adminStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = readAdminStore();
  return NextResponse.json({
    site: store.site,
    upi: store.upi,
    banner: store.banner,
    popup: store.popup,
    services: store.services,
  });
}
