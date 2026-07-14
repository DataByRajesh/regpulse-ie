import { NextRequest } from "next/server";
import { getReportPayload, normaliseReportId, toCsv, toMarkdownReport, type ReportFormat } from "@/lib/reports";

export const dynamic = "force-dynamic";

const contentTypes: Record<ReportFormat, string> = {
  csv: "text/csv; charset=utf-8",
  json: "application/json; charset=utf-8",
  md: "text/markdown; charset=utf-8",
};

export async function GET(request: NextRequest) {
  const reportId = normaliseReportId(request.nextUrl.searchParams.get("report"));
  const format = (request.nextUrl.searchParams.get("format") ?? "csv") as ReportFormat;

  if (!reportId || !["csv", "json", "md"].includes(format)) {
    return Response.json({ error: "Unknown report or export format" }, { status: 400 });
  }

  const payload = await getReportPayload(reportId);
  const body = format === "json" ? JSON.stringify(payload, null, 2) : format === "md" ? toMarkdownReport(payload) : toCsv(payload.columns, payload.rows);
  const extension = format === "md" ? "md" : format;

  return new Response(body, {
    headers: {
      "content-type": contentTypes[format],
      "content-disposition": `attachment; filename="regpulse-${reportId}.${extension}"`,
      "cache-control": "no-store",
    },
  });
}
