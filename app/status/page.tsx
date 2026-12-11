import type { Metadata } from "next";
import StatusListClient from "@/components/StatusListClient";
import MaintenanceCalendar from "@/components/MaintenanceCalendar";
import { getMaintenanceCalendar } from "@/lib/maintenanceCalendar";
import { SITE } from "@/lib/siteMeta";

export const metadata: Metadata = {
  title: "ステータス一覧",
  description: `主要サービスの障害・稼働状況（ステータス）を簡易チェックできます。`,
  alternates: { canonical: "/status" },
};

export default async function Page() {
  const sources = await getMaintenanceCalendar();
  return <StatusListClient maintenanceCalendar={<MaintenanceCalendar sources={sources} checkedAt={new Date().toISOString()} />} />;
}
