import type { Metadata } from "next";
import Link from "next/link";
import AffiliateLink from "@/components/AffiliateLink";
import EvergreenPageShell from "@/components/EvergreenPageShell";

const rakutenSearchBase =
  "https://af.moshimo.com/af/c/click?a_id=5399070&p_id=54&pc_id=54&pl_id=616&url=";
const rakutenImpression =
  "https://i.moshimo.com/af/i/impression?a_id=5399070&p_id=54&pc_id=54&pl_id=616";

export const metadata: Metadata = {
  title: "ルーターがつながらない原因と対処法",
  description:
    "ルーターが原因でインターネットにつながらない場合の確認方法と対処法を解説します。再起動、ランプ状態、回線障害、設定の問題などを順番に確認する方法を紹介します。",
  alternates: { canonical: "/troubleshooting/router-not-working" },
};

export default function Page() {
  return (
    <EvergreenPageShell
      h1="ルーターがつながらない原因と対処法"
      lead={[
        "家庭のインターネットトラブルの多くは、ルーターが原因で発生します。Wi-Fiには接続できているのにサイトが開かない、すべての端末で通信できないといった場合は、ルーターの状態を確認する必要があります。",
        "ルーターは長時間稼働する機器のため、一時的な不具合が起きることも珍しくありません。特に電源再起動で改善するケースは多くあります。",
        "このページでは、ルーターが原因でインターネットが使えないときに確認したいポイントを順番に解説します。",
      ]}
      sections={[
        {
          type: "list",
          title: "最短で確認するなら",
          items: [
            "家のすべての端末で同時にだめなら、ルーターか回線側を優先して疑う",
            "Wi-Fiにはつながるのにサイトが開かないなら、ルーターの先の回線やDNSも疑う",
            "ルーターのランプ異常があるなら、端末設定より先に機器状態を確認する",
            "モバイル回線では使えるなら、端末ではなく自宅ネットワーク側の問題に絞りやすい",
          ],
        },
        {
          type: "p",
          title: "まずルーターのランプ状態を確認する",
          body: [
            "多くのルーターには通信状態を示すランプがあります。インターネットランプやWANランプが消灯している場合、回線側と接続できていない可能性があります。",
            "逆にWi-Fiランプだけが点灯している場合、端末とルーターの接続はできていても、外部インターネットと通信できていないことがあります。つまり『Wi-Fiは見えるのにネットが使えない』状態です。",
          ],
        },
        {
          type: "list",
          title: "ルーターが原因で起きる主な症状",
          items: [
            "家のすべての端末でインターネットが使えない",
            "Wi-Fiには接続できるがサイトが開かない",
            "接続が頻繁に切れる",
            "ルーターのランプが赤または消灯している",
            "再起動直後だけ一時的に直る",
          ],
        },
        {
          type: "p",
          title: "まず再起動を試す",
          body: [
            "ルーターの一時的な不具合は再起動で解消することがあります。電源を切り、30秒ほど待ってから再度電源を入れてください。",
            "モデムが別にある場合は、モデム → ルーターの順番で再起動すると安定しやすくなります。再起動直後だけ直ってまた落ちるなら、熱、負荷、機器劣化の可能性もあります。",
          ],
        },
        {
          type: "list",
          title: "症状ごとの見分け方",
          items: [
            "Wi-Fiには接続できるがどのサイトも開かないなら、ルーターの先の回線やDNSを疑う",
            "家の一部の部屋だけ不安定なら、故障より電波環境や干渉を疑う",
            "すべての端末で頻繁に切れるなら、ルーター本体、熱暴走、回線側不安定を疑う",
            "自分の端末だけだめなら、ルーター全体より端末側設定の可能性が高い",
          ],
        },
        {
          type: "p",
          title: "回線障害かルーター不具合か迷うとき",
          body: [
            "家のすべての端末で同時にだめでも、原因はルーター本体とは限りません。再起動で変わるか、障害情報が出ているかをあわせて見ると確認しやすくなります。",
            <>
              迷う場合は{" "}
              <Link
                href="/troubleshooting/router-vs-isp-problem"
                className="underline hover:no-underline"
              >
                ルーターが原因か回線障害か見分ける方法
              </Link>{" "}
              が近いページです。
            </>,
          ],
        },
        {
          type: "p",
          title: "回線障害の可能性",
          body: [
            "ルーター自体に問題がなくても、回線事業者側の障害で通信できないことがあります。",
            <>
              日本国内の広域障害については{" "}
              <Link href="/outages/japan" className="underline hover:no-underline">
                ネット障害情報
              </Link>{" "}
              を確認してください。
            </>,
          ],
        },
        {
          type: "p",
          title: "Wi-Fi設定の問題",
          body: [
            "ルーターは正常でも、Wi-Fi接続設定の問題で通信できない場合があります。",
            <>
              Wi-Fi接続のトラブルについては{" "}
              <Link href="/troubleshooting/wifi-not-working" className="underline hover:no-underline">
                Wi-Fiがつながらない原因
              </Link>{" "}
              を確認してください。
            </>,
          ],
        },
        {
          type: "p",
          title: "アプリだけ使えないときは別の原因もある",
          body: [
            "ルーター全体が不調ならブラウザもアプリも広く影響しますが、ブラウザは使えるのに一部アプリだけ失敗する場合は、ルーターよりアプリ側やサービス側の可能性が高くなります。",
            <>
              その場合は{" "}
              <Link
                href="/troubleshooting/internet-working-but-apps-not-loading"
                className="underline hover:no-underline"
              >
                インターネットは使えるのにアプリが読み込めない原因
              </Link>{" "}
              も確認してください。
            </>,
          ],
        },
        {
          type: "p",
          title: "ルーター本体ではなく電波環境が原因のこともある",
          body: [
            "ルーター本体が壊れているのではなく、設置場所や干渉の影響で通信が不安定になることもあります。壁が多い場所、距離が遠い場所、電子レンジなど干渉しやすい機器の近くでは速度低下や切断が起こりやすくなります。",
            "この場合は、ルーターの近くでは使えるのに離れると不安定になる、特定の部屋だけ弱い、といった症状が出やすいです。",
          ],
        },
        {
          type: "div",
          title: "買い替えを考える前に",
          body: [
            "特定の部屋だけ弱いなら、まず設置場所を変えてルーターの近くでも試してください。家中の端末で使えないなら、回線障害やモデムの状態を確認してから判断します。サービス側の障害はルーターを替えても直りません。",
            <div key="router-options" className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-bold text-slate-900">機器側の問題が残る場合の比較候補</p>
              <p className="mt-2 text-xs text-slate-600">以下は広告・アフィリエイトリンクです。購入により当サイトが紹介料を受け取る場合があります。</p>
              <ul className="mt-4 space-y-4 text-sm">
                <li>
                  <p className="font-semibold">広い家・接続台数が多い場合：Buffalo WSR3600BE4P</p>
                  <AffiliateLink href={`${rakutenSearchBase}${encodeURIComponent("https://search.rakuten.co.jp/search/mall/WSR3600BE4P/")}`} product="buffalo_wsr3600be4p" placement="router_not_working" className="inline-flex min-h-11 items-center text-sky-700 underline underline-offset-4">
                    楽天市場でWSR3600BE4Pの販売店を比較
                  </AffiliateLink>
                </li>
                <li>
                  <p className="font-semibold">費用を抑えて交換したい場合：Buffalo WSR-1500AX2L</p>
                  <AffiliateLink href={`${rakutenSearchBase}${encodeURIComponent("https://search.rakuten.co.jp/search/mall/WSR-1500AX2L/")}`} product="buffalo_wsr_1500ax2l" placement="router_not_working" className="inline-flex min-h-11 items-center text-sky-700 underline underline-offset-4">
                    楽天市場でWSR-1500AX2Lの販売店を比較
                  </AffiliateLink>
                </li>
              </ul>
              <p className="mt-3 text-xs text-slate-600">検索結果では型番の末尾、販売店、送料を確認してください。IPv6接続方式への対応は契約中のプロバイダにも確認が必要です。</p>
              <img src={rakutenImpression} width="1" height="1" className="hidden" alt="" />
            </div>,
          ],
        },
        {
          type: "note",
          title: "判断のポイント",
          body: [
            "複数の端末で同時に通信できない場合は、端末ではなくルーターまたは回線側の問題である可能性が高くなります。逆に一台だけなら、ルーター本体より端末設定の可能性を優先して見たほうが早いです。",
          ],
        },
        {
          type: "p",
          title: "まとめ",
          body: [
            "ルーターが原因のトラブルは、再起動だけで改善することも多くあります。まずは機器の状態を確認し、回線障害やWi-Fi設定の問題と確認していくことが重要です。",
            <>
              特定のサイトだけ開かない場合は{" "}
              <Link href="/troubleshooting/specific-site-not-working" className="underline hover:no-underline">
                特定のサイトが開かない原因
              </Link>{" "}
              も参考になります。
            </>,
          ],
        },
      ]}
      updatedAt="2026-12-31"
    />
  );
}
