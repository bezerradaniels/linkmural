import { NextResponse, type NextRequest } from "next/server";
import { buildAdminCsv } from "@/lib/admin/csv";
import { getAdminDashboardData } from "@/lib/admin/dashboard-data";
import { parseAdminDateRange } from "@/lib/admin/date-range";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  await requireAdmin();
  const { searchParams } = request.nextUrl;
  const range = parseAdminDateRange({
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    preset: searchParams.get("preset") ?? undefined,
  });

  const data = await getAdminDashboardData(range);
  const csv = buildAdminCsv(data);
  const filename = `linkmural-admin-${range.fromKey}_a_${range.toKey}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
