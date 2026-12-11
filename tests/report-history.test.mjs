import assert from "node:assert/strict";
import test from "node:test";
import { getReportClusters } from "../lib/reportHistory.ts";

const row = (minute, reporter) => ({
  created_at: new Date(Date.UTC(2026, 10, 13, 9, minute)).toISOString(),
  client_hash: reporter,
});

test("requires six distinct reporters in a half-hour bucket", () => {
  const reports = Array.from({ length: 5 }, (_, index) => row(index, `a${index}`));
  reports.push(row(5, "a0"));
  assert.deepEqual(getReportClusters(reports), []);
});

test("merges adjacent qualifying buckets without double-counting reporters", () => {
  const reports = [
    ...Array.from({ length: 6 }, (_, index) => row(index, `a${index}`)),
    ...Array.from({ length: 6 }, (_, index) => row(30 + index, `a${index}`)),
  ];
  assert.deepEqual(getReportClusters(reports), [{
    startAt: "2026-11-13T09:00:00.000Z",
    endAt: "2026-11-13T10:00:00.000Z",
    reports: 12,
    reporters: 6,
    peakReportersPer30Minutes: 6,
  }]);
});

test("keeps separated report clusters distinct and newest first", () => {
  const reports = [
    ...Array.from({ length: 6 }, (_, index) => row(index, `a${index}`)),
    ...Array.from({ length: 7 }, (_, index) => row(60 + index, `b${index}`)),
  ];
  const clusters = getReportClusters(reports);
  assert.equal(clusters.length, 2);
  assert.equal(clusters[0].startAt, "2026-11-13T10:00:00.000Z");
  assert.equal(clusters[0].reporters, 7);
  assert.equal(clusters[1].startAt, "2026-11-13T09:00:00.000Z");
});

test("does not archive an unfinished half-hour bucket", () => {
  const reports = Array.from({ length: 6 }, (_, index) => row(index, `a${index}`));
  assert.deepEqual(getReportClusters(reports, Date.UTC(2026, 10, 13, 9, 15)), []);
});
