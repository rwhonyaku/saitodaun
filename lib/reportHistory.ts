export type HistoricalReport = { created_at: string; client_hash: string };

export type ReportCluster = {
  startAt: string;
  endAt: string;
  reports: number;
  reporters: number;
  peakReportersPer30Minutes: number;
};

const BUCKET_MS = 30 * 60 * 1000;
const MIN_REPORTERS = 6;

// This identifies concentrated user reports, not confirmed service outages.
export function getReportClusters(rows: HistoricalReport[], completedBefore = Date.now()): ReportCluster[] {
  const buckets = new Map<number, { reports: number; reporters: Set<string> }>();

  for (const row of rows) {
    const timestamp = Date.parse(row.created_at);
    if (!Number.isFinite(timestamp)) continue;
    const start = Math.floor(timestamp / BUCKET_MS) * BUCKET_MS;
    if (start + BUCKET_MS > completedBefore) continue;
    const bucket = buckets.get(start) ?? { reports: 0, reporters: new Set<string>() };
    bucket.reports += 1;
    bucket.reporters.add(row.client_hash);
    buckets.set(start, bucket);
  }

  const qualifying = [...buckets.entries()]
    .filter(([, bucket]) => bucket.reporters.size >= MIN_REPORTERS)
    .sort(([a], [b]) => a - b);
  const clusters: Array<{
    start: number;
    end: number;
    reports: number;
    reporters: Set<string>;
    peak: number;
  }> = [];

  for (const [start, bucket] of qualifying) {
    const previous = clusters.at(-1);
    if (previous && previous.end === start) {
      previous.end = start + BUCKET_MS;
      previous.reports += bucket.reports;
      previous.peak = Math.max(previous.peak, bucket.reporters.size);
      for (const reporter of bucket.reporters) previous.reporters.add(reporter);
    } else {
      clusters.push({
        start,
        end: start + BUCKET_MS,
        reports: bucket.reports,
        reporters: new Set(bucket.reporters),
        peak: bucket.reporters.size,
      });
    }
  }

  return clusters.reverse().map((cluster) => ({
    startAt: new Date(cluster.start).toISOString(),
    endAt: new Date(cluster.end).toISOString(),
    reports: cluster.reports,
    reporters: cluster.reporters.size,
    peakReportersPer30Minutes: cluster.peak,
  }));
}
