import EvergreenPageShell from "@/components/EvergreenPageShell";
import Link from "next/link";
import ErrorRelatedLinks from "@/components/ErrorRelatedLinks";

export const metadata = {
  title: "502 Bad Gatewayとは？原因と直し方",
  description:
    "502 Bad Gateway の意味、よくある原因（Cloudflare/Nginx/負荷/上流障害）、ユーザー側でできる対処、運営者側の確認ポイントを具体的に解説します。",
  alternates: { canonical: "/errors/502-bad-gateway" }
};

export default function Error502BadGatewayPage() {
  return (
    <EvergreenPageShell
      h1="502 Bad Gatewayとは？原因と直し方"
      updatedAt="2026-03-03"
      lead={[
        "502 Bad Gateway は「中継役（ゲートウェイ／プロキシ）が、上流サーバーから正しい応答を受け取れなかった」ことを意味するエラーです。",
        "まず同じ操作を一度だけやり直し、別回線でも502が出るか確認してください。複数の回線で再現するなら、利用者側の設定変更で直せる可能性は低くなります。",
      ]}
      sections={[
        {
          type: "list",
          title: "最初に確認すること",
          items: [
            "同じページを一度だけ再読み込みする。送信・決済の直後なら、重複操作を避けるため先に履歴を確認する",
            "Wi-Fiとモバイル回線で同じ操作を比べる。両方で502なら、サイト側または中継先の問題を疑う",
            "トップページだけ開くなら、失敗したログイン・検索・決済など特定機能の障害も考える",
          ],
        },

        {
          type: "list",
          title: "502 Bad Gatewayのよくある原因（サイト側）",
          items: [
            "上流サーバー（アプリ／WordPress／API）が落ちている、または過負荷で応答できない",
            "Nginx/Apache などのリバースプロキシ設定不備（上流の接続先、ポート、タイムアウトなど）",
            "Cloudflare等CDN/WAFの背後にあるオリジンサーバーが応答しない（または遮断している）",
            "データベース障害や外部API障害でアプリが固まり、結果的に上流が返せず502になる",
            "デプロイ直後の不整合（起動待ち、設定反映漏れ、ヘルスチェック失敗）",
          ],
        },
        {
          type: "list",
          title: "結果の見方",
          items: [
            "一つの回線だけで出る：その回線の経路、DNS、VPN、社内ネットワークなどの差を確認する",
            "一つのブラウザだけで出る：シークレットモードで再現するか比べ、拡張機能や保存データの影響を確認する",
            "特定操作だけで出る：公開ページへの接続確認だけでは、その操作に使うAPIの状態は分からない",
          ],
        },

        {
          type: "p",
          title: "503・504との違いをざっくり押さえる",
          body: [
            <>
              502 は『中継役が上流から正しい応答を受け取れない』ときに出やすく、混雑で一時的に受け付けられないなら{" "}
              <Link
                href="/errors/503-service-unavailable"
                className="underline hover:no-underline"
              >
                503 Service Unavailable
              </Link>{" "}
              、応答が遅すぎて時間切れになるなら{" "}
              <Link
                href="/errors/504-gateway-timeout"
                className="underline hover:no-underline"
              >
                504 Gateway Timeout
              </Link>{" "}
              が近い状態です。表示されるコードが揺れる場合でも、どの段階で詰まっているかを見分ける材料になります。
            </>,
          ],
        },

        {
          type: "list",
          title: "利用者側で試す順番",
          items: [
            "別回線でも同じなら、公式の障害情報を確認し、時間を置いて再試行する",
            "一つのブラウザだけなら、シークレットモードで比べる。改善した場合に限り、拡張機能や当該サイトの保存データを確認する",
            "一つの回線だけなら、VPNや社内ネットワークの有無を確認する。DNS変更は名前解決にも異常がある場合に検討する",
          ],
        },
        {
          type: "note",
          title: "DNSの変更が必要そうな場合",
          body: [
            "502だけを理由にDNSを変更する必要はありません。名前解決エラーも出る、または回線ごとに接続先が異なる場合は、DNSの確認手順へ進んでください。",
            <Link
              key="dns"
              href="/troubleshooting-dns"
              className="text-sky-600 font-bold underline"
            >
              → DNSエラーの直し方（パブリックDNS設定ガイド）
            </Link>,
          ],
        },

        {
          type: "list",
          title: "運営者側の確認ポイント（サイト管理者向け）",
          items: [
            "直近の変更点を確認（プラグイン更新、テーマ更新、WAF/CDN設定変更、サーバー移行、デプロイ）",
            "アプリ／PHP-FPM／Node のプロセスが落ちていないか、過負荷になっていないか（再起動で一時復旧しても原因追跡が必要）",
            "Nginx/Apache の upstream 設定・接続先・ポート・ヘルスチェック・タイムアウト（connect/read）",
            "Cloudflare等を使っている場合、オリジン到達性（オリジンIPで直接アクセスできるか、WAFでブロックしていないか）",
            "サーバーのCPU/メモリ/ディスク逼迫、DB接続数上限、外部APIの遅延/障害",
            "ログ確認（リバースプロキシ・アプリ・DB）で“いつから/何が増えたか”を特定",
          ],
        },

        {
          type: "div",
          title: "外部からの接続も確認する",
          body: [
            "外部地点から公開URLに接続できるかは、回線差を調べる材料になります。ただし、公開ページが応答してもログインや決済などの内部処理が正常とは限りません。",
            <div
              key="cta"
              className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-sm font-bold text-slate-900">
                外部から到達できるかをチェック →
              </p>
              <Link
                href="/"
                className="mt-2 inline-block text-sky-600 font-bold underline"
              >
                サイトダウンで接続チェックする
              </Link>
              <p className="mt-2 text-xs text-slate-600">
                「オンライン」は指定したURLへの外部接続の結果です。失敗した操作そのものを検査した結果ではありません。
              </p>
            </div>,
            <>
              エラー画面ではなく『読み込み中のまま終わらない』『たまに開くが遅い』に近い見え方なら{" "}
              <Link
                href="/troubleshooting/site-loads-forever"
                className="underline hover:no-underline"
              >
                サイトが読み込み中のまま終わらないケース
              </Link>{" "}
              の整理も近い症状です。
            </>,
          ],
        },

        {
          type: "list",
          title: "よくある質問",
          items: [
            "Q. 502が出たり出なかったりします。なぜ？ → 上流サーバーの負荷変動、CDN/キャッシュ、回線経路差で再現性が揺れることがあります。",
            "Q. どれくらい待てば直りますか？ → サイト側の障害なら復旧時刻は運営者次第です。公式案内を確認し、時間を置いて再試行してください。",
          ],
        },

        {
          type: "div",
          title: "関連するエラー・ガイド",
          body: [<ErrorRelatedLinks key="related" currentSlug="502-bad-gateway" />],
        },
      ]}
    />
  );
}
