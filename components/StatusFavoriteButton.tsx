"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readStatusFavorites, writeStatusFavorites } from "@/lib/statusFavorites";

export default function StatusFavoriteButton({ id, name }: { id: string; name: string }) {
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSaved(readStatusFavorites().includes(id));
    setReady(true);
  }, [id]);

  const toggle = () => {
    const next = new Set(readStatusFavorites());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    writeStatusFavorites([...next]);
    setSaved(next.has(id));
  };

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
      <button
        type="button"
        onClick={toggle}
        disabled={!ready}
        aria-pressed={saved}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 font-semibold text-slate-800 shadow-sm hover:border-sky-300 disabled:opacity-60"
      >
        <span aria-hidden="true" className={saved ? "text-amber-500" : "text-slate-400"}>{saved ? "★" : "☆"}</span>
        {saved ? `${name}を保存済み` : `${name}を保存`}
      </button>
      <Link href="/status#saved-services" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-sky-700 underline underline-offset-2">
        保存したサービスを見る →
      </Link>
    </div>
  );
}
