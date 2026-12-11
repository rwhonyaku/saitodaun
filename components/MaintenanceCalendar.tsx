import type { MaintenanceSource } from "@/lib/maintenanceCalendar";

const dateTime = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  month: "numeric",
  day: "numeric",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default function MaintenanceCalendar({ sources, checkedAt }: { sources: MaintenanceSource[]; checkedAt: string }) {
  const events = sources.flatMap((source) => source.events.map((event) => ({ ...event, service: source.name })))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, 6);

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="maintenance-calendar-title">
      <h2 id="maintenance-calendar-title" className="text-lg font-bold text-slate-950">公式発表の予定メンテナンス</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Zoom・Epic Games・Discordの公式ステータスから、今後の予定を表示しています。時刻は日本時間です。予定は変更されるため、影響範囲と最新情報は公式案内で確認してください。予定メンテナンスは障害の発生を意味しません。
      </p>
      <p className="mt-1 text-xs text-slate-500">公式フィードの最終取得：{dateTime.format(new Date(checkedAt))} JST</p>
      {events.length ? (
        <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
          {events.map((event) => (
            <li key={`${event.service}-${event.id}`} className="py-3 text-sm">
              <p className="font-semibold text-slate-900">{event.service}：{event.name}</p>
              <p className="mt-1 text-xs text-slate-600">
                {dateTime.format(new Date(event.startsAt))}〜{dateTime.format(new Date(event.endsAt))} JST
              </p>
              <a href={event.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center font-medium text-sky-700 underline underline-offset-2">
                公式の予定と影響範囲を確認 ↗
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-600">現在表示できる予定はありません。各サービスの公式情報を確認してください。</p>
      )}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {sources.map((source) => (
          <a key={source.id} href={source.statusUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sky-700 underline underline-offset-2">
            {source.name}公式{source.available ? source.events.length ? `（${source.events.length}件）` : "（予定なし）" : "（取得できません）"} ↗
          </a>
        ))}
      </div>
    </section>
  );
}
