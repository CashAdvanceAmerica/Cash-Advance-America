import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, sessionValid } from "@/lib/server/admin";
import { getApplication, getApplications, toCsv } from "@/lib/server/admin-data";

/** CSV download of full application details — admin session required. */
export async function GET(req: NextRequest) {
  if (!sessionValid(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const ref = req.nextUrl.searchParams.get("ref");
  let apps;
  try {
    if (ref) {
      const one = await getApplication(ref);
      if (!one) return NextResponse.json({ error: "Not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
      apps = [one];
    } else {
      apps = await getApplications(5000);
    }
  } catch (e) {
    console.error("[admin] export failed:", (e as Error).message);
    return NextResponse.json({ error: "Export failed." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }

  const date = new Date().toISOString().slice(0, 10);
  const file = ref ? `cash-advance-america-${ref.replace(/[^A-Za-z0-9-]/g, "")}.csv` : `cash-advance-america-applications-${date}.csv`;
  console.info(`[admin] export ${ref ? "single" : "all"} (${apps.length} record${apps.length === 1 ? "" : "s"})`);
  return new NextResponse(toCsv(apps), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${file}"`,
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
