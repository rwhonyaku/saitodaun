"use client";

import { useEffect, useState } from "react";

const STARTS_AT = "2027-01-25T02:00:00+09:00";
const ENDS_AT = "2027-01-25T08:00:00+09:00";
const MAX_TIMEOUT_MS = 2_147_483_647;
const OFFICIAL_NOTICE = "https://www.jalan.net/jalan/doc/howto/maintenance.html";

export default function JalanMaintenanceNotice() {
  // Check time in the browser so a statically generated page cannot retain an expired notice.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    function syncVisibility() {
      if (timer !== undefined) window.clearTimeout(timer);
      const remaining = Date.parse(ENDS_AT) - Date.now();
      setVisible(remaining > 0);
      timer = remaining > 0
        ? window.setTimeout(syncVisibility, Math.min(remaining, MAX_TIMEOUT_MS))
        : undefined;
    }

    syncVisibility();
    window.addEventListener("pageshow", syncVisibility);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("pageshow", syncVisibility);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  if (!visible) return null;

  return (
    <section
      className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-800"
      aria-labelledby="jalan-maintenance-title"
    >
      <h2 id="jalan-maintenance-title" className="font-bold text-slate-900">
        じゃらんnetの予定メンテナンス
      </h2>
      <p className="mt-2 leading-6">
        <time dateTime={STARTS_AT}>2027年1月25日（月）2:00</time>
        〜<time dateTime={ENDS_AT}>8:00</time>（日本時間）は、全サービスが停止する予定です。
        この間は予約の確認・変更・キャンセルができません。
      </p>
      <a href={OFFICIAL_NOTICE} className="mt-2 inline-flex min-h-11 items-center font-semibold text-sky-800 underline underline-offset-2">
        じゃらんnet公式メンテナンス情報
      </a>
    </section>
  );
}
