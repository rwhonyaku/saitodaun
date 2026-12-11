const SOURCES = [
  { id: "zoom", name: "Zoom", origin: "https://status.zoom.us" },
  { id: "epic-games", name: "Epic Games", origin: "https://status.epicgames.com" },
  { id: "discord", name: "Discord", origin: "https://discordstatus.com" },
] as const;

export type MaintenanceSource = {
  id: string;
  name: string;
  statusUrl: string;
  available: boolean;
  events: Array<{
    id: string;
    name: string;
    startsAt: string;
    endsAt: string;
    url: string;
  }>;
};

type ScheduledMaintenance = {
  id?: unknown;
  name?: unknown;
  status?: unknown;
  scheduled_for?: unknown;
  scheduled_until?: unknown;
};

export async function getMaintenanceCalendar(): Promise<MaintenanceSource[]> {
  const now = Date.now();

  return Promise.all(SOURCES.map(async (source) => {
    try {
      const response = await fetch(`${source.origin}/api/v2/scheduled-maintenances/upcoming.json`, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Maintenance feed ${response.status}`);

      const data = await response.json() as { scheduled_maintenances?: ScheduledMaintenance[] };
      if (!Array.isArray(data.scheduled_maintenances)) throw new Error("Invalid maintenance feed");

      const events = data.scheduled_maintenances.flatMap((entry) => {
        if (typeof entry.id !== "string" || !/^[a-z0-9]+$/.test(entry.id) ||
            typeof entry.name !== "string" || typeof entry.scheduled_for !== "string" ||
            typeof entry.scheduled_until !== "string" || entry.status !== "scheduled") return [];

        const starts = Date.parse(entry.scheduled_for);
        const ends = Date.parse(entry.scheduled_until);
        if (!Number.isFinite(starts) || !Number.isFinite(ends) || ends <= now || ends <= starts ||
            /no operational impact/i.test(entry.name)) return [];

        return [{
          id: entry.id,
          name: entry.name,
          startsAt: entry.scheduled_for,
          endsAt: entry.scheduled_until,
          url: `${source.origin}/incidents/${entry.id}`,
        }];
      }).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)).slice(0, 3);

      return { id: source.id, name: source.name, statusUrl: source.origin, available: true, events };
    } catch {
      return { id: source.id, name: source.name, statusUrl: source.origin, available: false, events: [] };
    }
  }));
}
