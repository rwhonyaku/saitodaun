import "server-only";

import { unstable_cache } from "next/cache";
import { GET as getReports } from "@/app/api/reports/route";
import type { ReportSummary } from "@/components/OutageReportPanel";
import type { ReportingServiceId } from "@/lib/outageReports";
import { SITE } from "@/lib/siteMeta";

// Keep the initial HTML on the same report calculation as the client API.
const readCachedReport = unstable_cache(
  async (serviceId: ReportingServiceId): Promise<ReportSummary | null> => {
    const response = await getReports(new Request(`${SITE.origin}/api/reports?serviceId=${serviceId}`));
    if (!response.ok) return null;
    return (await response.json()) as ReportSummary;
  },
  ["status-report-initial-html-v1"],
  { revalidate: 60 }
);

export async function getStatusReportSnapshot(serviceId: ReportingServiceId) {
  try {
    const summary = await readCachedReport(serviceId);
    const updatedAt = summary && Date.parse(summary.updatedAt);
    if (!summary || !updatedAt || Date.now() - updatedAt > 2 * 60_000) return null;
    return summary;
  } catch {
    return null;
  }
}
