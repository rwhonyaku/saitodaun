import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteById, SITE_CATEGORIES, STATUS_SITES } from "@/lib/statusSites";
import StatusClient from "./StatusClient";
import { SITE } from "@/lib/siteMeta";
import IMobileAd from "@/components/ads/IMobileAd";
import { alertSignupEnabled } from "@/lib/alertSignupServer";
import { unstable_noStore as noStore } from "next/cache";
import { getStatusReportSnapshot } from "@/lib/statusReportSnapshot";
import type { ReportingServiceId } from "@/lib/outageReports";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const dynamicParams = false;

const REPORT_HTML_PILOT_IDS = new Set<ReportingServiceId>([
  "jalan",
  "yahoo-japan",
  "prime-video",
  "paypay",
]);

const STATUS_SERVICE_MARKS: Record<string, string> = {
  teams: "MT",
  twitter: "X",
  notion: "N",
  steam: "S",
  line: "L",
  youtube: "▶",
  instagram: "IG",
  openai: "AI",
  discord: "D",
  slack: "S",
  zoom: "Z",
  google: "G",
  paypay: "P",
  "amazon-jp": "A",
  "yahoo-japan": "Y!",
  "microsoft-365": "M",
};

export function generateStaticParams() {
  return STATUS_SITES.map(({ id }) => ({ id }));
}

const STATUS_AD_ENABLED_IDS = new Set([
  "twitter",
  "line",
  "discord",
  "prime-video",
  "google",
  "youtube",
  "netflix",
  "amazon-jp",
  "rakuten",
  "mercari",
  "paypay",
  "instagram",
  "tiktok",
  "yahoo-japan",
  "gmail",
  "openai",
  "slack",
  "zoom",
  "notion",
  "teams",
  "steam",
  "microsoft-365",
  "aws",
  "jira",
]);

const statusOverrides: Record<string, { title: string; description: string }> = {
  google: {
    title: "Google障害・不具合は今日発生中？現在状況を確認",
    description:
      "Googleで障害や不具合が起きているか確認できます。検索できない、ログインできない、Gmail・マップ・Driveなど一部サービスだけ開かない時に影響範囲を確認します。",
  },
  slack: {
    title: "Slack障害・不具合｜繋がらない・メッセージ送れない時の現在状況",
    description:
      "Slackで現在広い障害や不具合が起きているか確認できます。繋がらない、メッセージが送れない、通知だけ遅い、通話だけ不安定な場合は影響範囲も確認できます。",
  },
  aws: {
    title: "AWS障害・不具合｜今どうなってる？現在の状況を確認",
    description:
      "AWSで障害や不具合が発生しているか、今の状況を確認できます。リージョン障害・API エラー・コンソール不調などをすぐチェック。",
  },
  jira: {
    title: "Jira障害・不具合｜更新できない・遅い時の現在状況",
    description:
      "Jiraで現在広い障害や不具合が起きているか確認できます。課題の表示・更新・通知・APIだけ不安定な場合は、一部機能の問題かも確認できます。",
  },
  github: {
    title: "GitHub障害・不具合｜push・Actions・ログインできない時の現在状況",
    description:
      "GitHubで障害や不具合が起きているか確認できます。pushできない、Actionsが遅い、ログインできない、APIだけ不安定な時に影響範囲を確認します。",
  },
  "udemy-business": {
    title: "Udemy Business障害・不具合｜ログイン・視聴できない時の現在状況",
    description:
      "Udemy Businessで障害や不具合が起きているか確認できます。ログインできない、SSOで止まる、コースや動画だけ開けない時に影響範囲を確認します。",
  },
  youtube: {
    title: "YouTube障害・不具合｜今日見れない・繋がらない時の状況",
    description:
      "YouTubeが今日見れない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。動画やライブ配信だけの不具合にも対応します。",
  },
  netflix: {
    title: "Netflix不具合・障害｜今日のリアルタイム状況",
    description:
      "Netflixで現在広い不具合が起きているか、接続結果と日本の利用者報告、Netflix公式情報から確認できます。繋がらない、再生できない場合も切り分けます。",
  },
  "disney-plus": {
    title: "Disney+（ディズニープラス）障害｜今日見れない時の状況",
    description:
      "Disney+（ディズニープラス）が今日見れない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。再生だけの不具合にも対応します。",
  },
  "hulu-jp": {
    title: "Hulu障害・不具合｜今日見れない・繋がらない時の状況",
    description:
      "Huluが今日見れない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。再生やアプリだけの不具合にも対応します。",
  },
  "u-next": {
    title: "U-NEXT障害・不具合｜見れない・再生できない時の現在状況",
    description:
      "U-NEXT（ユーネクスト）が見れない、再生できない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。購入だけの不具合にも対応します。",
  },
  "tv-tver": {
    title: "TVerで今日通信エラー？見れない・再生できない時の状況",
    description:
      "TVerで今日通信エラーが出る、見逃し配信が見れない時にサイトへの接続を確認。番組ページは開くが広告や再生だけ止まる場合は、別番組・別回線で切り分けます。",
  },
  wowow: {
    title: "WOWOW障害・不具合｜今日見れない・繋がらない時の状況",
    description:
      "WOWOWが今日見れない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。オンデマンド再生やログインだけの不具合にも対応します。",
  },
  "apple-tv": {
    title: "Apple TV障害・不具合｜今日見れない・再生できない時の状況",
    description:
      "Apple TVやApple TV+が今日見れない、繋がらない時に、通信障害やサーバーダウン、メンテナンスの可能性を確認できます。アプリや再生だけの不具合にも対応します。",
  },
  openai: {
    title: "ChatGPT障害・不具合｜今どうなってる？現在の状況を確認",
    description:
      "ChatGPTで障害や不具合が発生しているか、今の状況を確認できます。使えない・ログインできない・エラーなどのトラブルをすぐチェック。",
  },
  gmail: {
    title: "Gmail障害・不具合｜今どうなってる？現在の状況を確認",
    description:
      "Gmailで障害や不具合が発生しているか、今の状況を確認できます。送れない・受信できない・ログインできないなどのトラブルをすぐチェック。",
  },
  mercari: {
    title: "メルカリ障害・不具合｜出品できない・購入できない時の現在状況",
    description:
      "メルカリで現在広い障害や不具合が起きているか確認できます。出品、購入、取引画面、決済だけ使えない場合は、一部機能やアプリ側の問題かも確認できます。",
  },
  paypay: {
    title: "PayPay障害・不具合｜今どうなってる？現在の状況を確認",
    description:
      "PayPayで障害や不具合が発生しているか、今の状況を確認できます。支払いできない・決済できない・チャージできない・ログインできないなどのトラブルをすぐチェック。",
  },
  "rakuten-pay": {
    title: "楽天ペイの障害は今？支払い・コード表示の不具合状況",
    description:
      "楽天ペイで今支払いできない時、日本の利用者報告とサイトへの接続結果を確認。コード表示・QR払いだけ失敗する場合は、決済履歴を確かめてから再試行してください。",
  },
  tiktok: {
    title: "TikTok障害・不具合｜今どうなってる？現在の状況を確認",
    description:
      "TikTokで障害や不具合が発生しているか、今の状況を確認できます。今日見れない・投稿できない・ログインできないなどのトラブルをすぐチェック。",
  },
  zoom: {
    title: "Zoom障害・不具合｜会議に繋がらない・遅い時の現在状況",
    description:
      "Zoomで現在広い障害や不具合が起きているか確認できます。会議に繋がらない、音声や映像だけ不安定な場合は、一部機能や地域限定の問題かも確認できます。",
  },
  notion: {
    title: "Notion障害・不具合｜落ちてる・サーバーダウン時の現在状況",
    description:
      "Notionが現在落ちているか、サーバーダウンやDB障害が起きているかをリアルタイムで確認できます。広い障害でなければページやワークスペース側も確認できます。",
  },
  "microsoft-365": {
    title: "Microsoft 365障害・不具合｜Outlook・Teams・ログインの現在状況",
    description:
      "Microsoft 365で障害や不具合が起きているか確認できます。Outlookだけ送受信できない、Teamsだけ不安定、ログインだけ失敗する時に影響範囲を確認します。",
  },
  outlook: {
    title: "Outlook障害・不具合｜送受信・ログインできない時の現在状況",
    description:
      "Outlookで障害や不具合が起きているか確認できます。メール送受信だけ失敗する、ログインできない、予定表だけ不安定な時に影響範囲を確認します。",
  },
  discord: {
    title: "Discord障害・不具合は今？リアルタイムのサーバー状況",
    description:
      "Discordで現在障害や不具合が起きているか、日本の利用者報告と接続結果から確認できます。サーバーに入れない、メッセージを送れない、ログインできない、ボイスチャットだけ使えない場合も確認できます。",
  },
  steam: {
    title: "Steam障害・サーバー状況｜落ちてる・ログインできない時の現在状況",
    description:
      "Steamが落ちてる、ログインできない、接続できない、ストアが重い、ダウンロードやフレンド機能だけ不安定な時に、障害か自分側の問題かを確認できます。",
  },
  teams: {
    title: "Microsoft Teams障害情報｜リアルタイムの現在状況",
    description:
      "Microsoft Teamsで広い障害や不具合が起きているか、現在の接続結果、日本の利用者報告、Microsoft公式情報から確認できます。会議に入れない場合も切り分けます。",
  },
  chatwork: {
    title: "チャットワーク（Chatwork）障害・不具合｜現在の状況",
    description:
      "チャットワーク（Chatwork）が開かない時や「現在オフラインになっています」と表示される時に、外部接続結果を確認できます。画面は開くが送信や通知だけ失敗する場合は、別回線での再現も確認します。",
  },
  shopify: {
    title: "Shopify障害・不具合｜リアルタイムで現在状況を確認",
    description:
      "Shopifyで現在障害やサーバーダウンが起きているかリアルタイムで確認できます。ストア表示、管理画面、決済、チェックアウトだけ不安定な場合も確認できます。",
  },
  base: {
    title: "BASE障害・不具合｜リアルタイムで現在状況を確認",
    description:
      "BASEで現在広い障害や不具合が起きているか確認できます。ショップ表示、管理画面、商品購入、決済だけ不安定な場合も確認できます。",
  },
  stores: {
    title: "STORES障害・不具合｜管理画面・注文処理の現在状況",
    description:
      "STORESで現在広い障害や不具合が起きているか確認できます。ショップ表示、管理画面、注文処理、決済だけ不安定な場合も確認できます。",
  },
  makeshop: {
    title: "MakeShop障害・不具合｜管理画面・注文処理の現在状況",
    description:
      "MakeShopで現在広い障害や不具合が起きているか確認できます。管理画面へのログイン、ショップ表示、注文処理だけ不安定な場合も確認できます。",
  },
  "ec-cube": {
    title: "EC-CUBE障害・不具合｜管理画面・サイト接続の現在状況",
    description:
      "EC-CUBEで現在広い障害や不具合が起きているか確認できます。管理画面、ショップ表示、プラグイン連携だけ不安定な場合も確認できます。",
  },
  qoo10: {
    title: "Qoo10障害・不具合｜開かない・システムエラー時の現在状況",
    description:
      "Qoo10で現在アクセス障害やシステムエラーが起きているか確認できます。開かない、繋がらない、注文や決済でエラーになる場合にも対応します。",
  },
  "yahoo-shopping": {
    title: "Yahoo!ショッピング障害・不具合｜注文できない・決済エラー時の現在状況",
    description:
      "Yahoo!ショッピングで現在広い障害や不具合が起きているか確認できます。商品ページ、カート、注文確定、決済だけ失敗する場合も確認できます。",
  },
  "yahoo-auctions": {
    title: "Yahoo!オークション障害・不具合｜入札・取引できない時の現在状況",
    description:
      "Yahoo!オークション（ヤフオク）で現在広い障害や不具合が起きているか確認できます。入札、購入手続き、取引ナビ、支払いだけ使えない場合も確認できます。",
  },
  yodobashi: {
    title: "ヨドバシ.com障害・不具合｜注文できない・開かない時の現在状況",
    description:
      "ヨドバシ.comが開かない時はサイトへの接続を確認。商品ページは開くがカート・注文確定だけ失敗する場合は、注文履歴を見てから再試行してください。",
  },
  biccamera: {
    title: "ビックカメラ.com障害・不具合｜注文・決済できない時の現在状況",
    description:
      "ビックカメラ.comで現在広い障害や不具合が起きているか確認できます。在庫表示、カート、注文、決済だけ不安定な場合も確認できます。",
  },
  lohaco: {
    title: "LOHACO障害・不具合｜注文できない・開かない時の現在状況",
    description:
      "LOHACOで現在広い障害や不具合が起きているか確認できます。商品表示、カート、注文確定、決済だけ失敗する場合も確認できます。",
  },
  nissen: {
    title: "ニッセン障害・不具合｜注文できない・ログインできない時の現在状況",
    description:
      "ニッセンで現在広い障害や不具合が起きているか確認できます。商品表示、会員ログイン、注文処理、決済だけ不安定な場合も確認できます。",
  },
  "line-works": {
    title: "LINE WORKS障害・不具合｜繋がらない・遅い時の現在状況",
    description:
      "LINE WORKSが今日繋がらない時、日本の利用者報告と公式案内を確認。履歴は読めるが送信・ファイル共有だけ失敗する場合は、別端末と会社の認証状態を比べます。",
  },
  "genshin-impact": {
    title: "原神で通信エラー？ログインできない時の障害・メンテナンス確認",
    description:
      "原神で通信エラーが出る時、公式サイトへの接続と運営のお知らせを確認。公式サイトが開いてもゲームサーバーの状態は分からないため、ログインだけ失敗する場合は回線も比べます。",
  },
  cybozu: {
    title: "Cybozu障害・不具合｜各サービスの現在状況を確認",
    description:
      "Cybozuで現在障害や不具合が起きているか確認できます。kintoneなど一部サービスだけ不安定な場合は、影響を受けている範囲も確認できます。",
  },
  kintone: {
    title: "kintone障害・不具合｜開かない・更新できない時の現在状況",
    description:
      "kintoneで現在広い障害や不具合が起きているか確認できます。アプリ表示、レコード更新、APIだけ失敗する場合は、一部機能の問題かも確認できます。",
  },
  ekinet: {
    title: "えきねっとは今繋がらない？システム障害・予約エラーの状況",
    description:
      "えきねっとが今繋がらない、開かない時に、通信障害やサーバーダウンが起きているか確認できます。ログイン、列車検索、指定席予約だけ失敗する場合も確認できます。",
  },
  radiko: {
    title: "radiko障害・不具合｜今日繋がらない時の現在状況",
    description:
      "radikoで今日障害や不具合が起きているか確認できます。繋がらない、開かない、再生できない時に、広い通信障害か地域・端末側の問題かを確認します。",
  },
  jcb: {
    title: "JCB障害・不具合｜決済・本人認証ができない時の状況",
    description:
      "JCBのサイト接続、MyJCB、オンライン決済、J/Secureの本人認証を切り分けます。サイトが開いていても決済や認証だけ失敗する場合があります。",
  },
  "rakuten-card": {
    title: "楽天カード障害・不具合｜e-NAVIにログインできない時の状況",
    description:
      "楽天カードのサイト接続と利用者報告を確認します。楽天e-NAVIのログイン、利用明細、カード決済だけ失敗する場合は、影響範囲を切り分けます。",
  },
  mizuho: {
    title: "みずほ銀行障害・不具合｜みずほダイレクトが使えない時の状況",
    description:
      "みずほ銀行のサイト接続と利用者報告を確認します。みずほダイレクトのログイン、振込、アプリだけ使えない場合は、メンテナンスや一部機能の問題も確認します。",
  },
  "e-tax": {
    title: "e-Tax障害・不具合｜ログイン・送信できない時の状況",
    description:
      "e-Taxのサイト接続と利用者報告を確認します。ログイン、申告書の送信だけ失敗する場合は、利用可能時間やメンテナンスと切り分けます。",
  },
  "hello-work": {
    title: "ハローワークシステム障害｜インターネットサービスの現在状況",
    description:
      "ハローワークインターネットサービスでシステム障害や不具合が起きているか確認できます。求人検索、ログイン、応募機能だけ使えない場合も確認できます。",
  },
  confluence: {
    title: "Confluence障害・不具合｜開かない・編集できない時の現在状況",
    description:
      "Confluenceで現在広い障害や不具合が起きているか確認できます。ページ表示、検索、編集だけ不安定な場合は、一部機能の問題かも確認できます。",
  },
  asana: {
    title: "Asana障害・不具合｜開かない・更新できない時の現在状況",
    description:
      "Asanaで現在広い障害や不具合が起きているか確認できます。タスク表示、更新、通知だけ遅い場合は、一部機能の問題かも確認できます。",
  },
  trello: {
    title: "Trello障害・不具合｜開かない・カード更新できない時の現在状況",
    description:
      "Trelloで現在広い障害や不具合が起きているか確認できます。ボードは開くがカード編集や同期だけ失敗する場合は、一部機能の問題かも確認できます。",
  },
  "prime-video": {
    title: "Amazonプライムビデオが今日見れない？障害・再生不具合",
    description:
      "Amazonプライムビデオが今日見れない時、直近30分の日本の利用者報告とストア画面への外部接続を確認。テレビだけ、または特定作品だけ再生できない場合も切り分けます。",
  },
  line: {
    title: "LINE（ライン）不具合・障害｜今日のリアルタイム状況",
    description:
      "LINE（ライン）で現在広い不具合が起きているか、接続結果と日本の利用者報告から確認できます。メッセージ、通話、ログインなど症状別の状況も確認できます。",
  },
  expedia: {
    title: "Expedia障害・不具合｜今日どうなってる？今の状況を確認",
    description:
      "Expediaで障害や不具合が発生しているか、今日の状況を確認できます。予約できない・検索できないなどのトラブルをすぐチェック。",
  },
  "yahoo-japan": {
    title: "Yahoo! JAPAN（ヤフー）障害｜今日の不具合・現在状況を確認",
    description:
      "Yahoo! JAPAN（ヤフー）で今日障害や不具合が起きているか確認できます。繋がらない、遅い、接続障害やサーバーダウンのほか、一部サービスだけの問題も確認できます。",
  },
  abema: {
    title: "ABEMA障害・不具合｜今繋がらない・見れない時の現在状況",
    description:
      "ABEMAが今見れない時、日本の利用者報告とサイトへの接続結果を確認。番組一覧が開く場合は、生放送・見逃し配信・コメントのどこで止まるかを切り分けます。",
  },
  zozotown: {
    title: "ZOZOTOWNシステム障害は今日？繋がらない・注文できない時",
    description:
      "ZOZOTOWNが今日繋がらない時、サイトへの接続結果を確認。商品ページは開くがカート・注文確定だけ失敗する場合は、注文履歴を確認してから再試行してください。",
  },
  roblox: {
    title: "ロブロックス（Roblox）障害・不具合｜今日のサーバー状況",
    description:
      "ロブロックス（Roblox）で今日障害や不具合が起きているか確認できます。ゲームに入れない、接続できない、通信障害やサーバーダウンが疑われる場合も確認できます。",
  },
  rakuten: {
    title: "楽天市場障害・不具合｜注文できない・決済できない時の現在状況",
    description:
      "楽天市場で現在広い障害や不具合が起きているか確認できます。商品ページ、ログイン、注文、決済、購入履歴だけ不安定な場合も確認できます。",
  },
  instagram: {
    title: "Instagram（インスタ）障害｜見れない・開かない時の現在状況",
    description:
      "Instagram（インスタ）が見れない、開かない、投稿できない、ログインできない、DMやストーリーズだけ不安定な時に、広い障害か自分側かを確認できます。",
  },
  "amazon-jp": {
    title: "Amazon.co.jp障害・不具合｜注文できない・開かない時の現在状況",
    description:
      "Amazon.co.jpで現在広い障害や不具合が起きているか確認できます。商品表示、ログイン、注文、決済、購入履歴だけ不安定な場合も確認できます。",
  },
  twitter: {
    title: "X（旧Twitter）は今落ちてる？Twitter障害・鯖落ちの現在状況",
    description:
      "X（旧Twitter / Twitter）が今落ちてる、落ちた、繋がらない時に、接続結果と日本の利用者報告から、鯖落ち・通信障害か自分側の不具合かを確認できます。",
  },
  jalan: {
    title: "じゃらん障害は今日発生中？システムエラー・現在状況",
    description:
      "じゃらんで今日システム障害やエラーが発生しているか、現在状況を確認できます。宿泊検索、ログイン、予約手続き、決済だけ失敗する場合も切り分けます。",
  },
  "rakuten-travel": {
    title: "楽天トラベル障害・不具合｜予約できない時の状況",
    description: "楽天トラベルの接続状況と利用者報告を確認。予約ボタンの後にエラーが出た場合は、再操作の前に予約の成立状況を確認する手順も案内します。",
  },
  mynaportal: {
    title: "マイナポータル障害は今日？メンテナンス・ログイン状況を確認",
    description: "マイナポータルが使えない時は、公式の障害・メンテナンス情報を確認。サイトへの接続と、ログインや個別の申請手続きの不具合を分けて調べます。",
  },
  facebook: {
    title: "Facebook障害・不具合｜ログイン・投稿できない時の状況",
    description: "Facebookの接続状況と利用者報告を確認。ログイン、フィード表示、投稿だけ失敗する場合を切り分けます。",
  },
  spotify: {
    title: "Spotify障害・不具合｜再生できない時の状況",
    description: "Spotifyの接続状況と利用者報告を確認。アプリが開かない、楽曲だけ再生できない、検索だけ失敗する場合を切り分けます。",
  },
  nuro: {
    title: "NURO光の通信障害｜繋がらない・遅い時の状況",
    description: "NURO光の利用者報告と公式の障害情報を確認。自宅だけ繋がらない場合と、地域で広がる通信障害を切り分けます。",
  },
  nintendo: {
    title: "任天堂のネットワーク障害｜オンラインで遊べない時の状況",
    description: "任天堂の公式ネットワーク情報と利用者報告を確認。ゲームのオンライン機能だけ使えない場合と、広い接続障害を切り分けます。",
  },
  "app-store": {
    title: "App Store障害・不具合｜ダウンロードできない時の状況",
    description: "App Storeの接続状況とAppleのシステム状況を確認。検索、ダウンロード、アプリ更新だけ失敗する場合を切り分けます。",
  },
  "epic-games": {
    title: "Epic Games障害・不具合｜ログイン・購入できない時の状況",
    description: "Epic Gamesの公式ステータスと利用者報告を確認。ストア、ログイン、購入、ゲームのオンライン機能の影響範囲を切り分けます。",
  },
  "rakuten-mobile": {
    title: "楽天モバイルの通信障害｜圏外・繋がらない時の状況",
    description: "楽天モバイルの公式情報と利用者報告を確認。地域の通信障害か、自分の端末・SIM・回線設定の問題かを切り分けます。",
  },
};

type StatusHero = {
  heading: string;
  lead: string;
  reinforcement: string;
  secondaryReinforcement?: string;
  symptomChips?: string[];
  relatedStatusLinks?: { label: string; href: string }[];
  notWorkingHref: string;
  notWorkingLabel: string;
};

const statusHero: Record<string, StatusHero> = {
  google: {
    heading: "Google障害・不具合は今日発生中？",
    lead: "Google検索が今繋がらないのか、Gmail・Drive・マップなど個別サービスだけ不安定なのかをまず確認します。",
    reinforcement:
      "検索、Gmail、Google マップ、Drive、Analyticsなど、Google内の一部サービスだけ不安定になる場合があります。",
    secondaryReinforcement:
      "検索だけ使えないのか、ログインやWorkspace系まで影響しているのかを見て、自分側かGoogle側かを確認します。",
    symptomChips: [
      "今日の障害",
      "繋がらない",
      "検索できない",
      "Gmail",
      "Drive",
      "Maps",
      "Analytics",
      "Search Console",
    ],
    relatedStatusLinks: [
      { label: "Gmail", href: "/status/sites/gmail" },
      { label: "YouTube", href: "/status/sites/youtube" },
      { label: "Google マップ", href: "/status/sites/google-maps" },
      { label: "Google Drive", href: "/status/sites/google-drive" },
      { label: "Search Console", href: "/status/sites/google-search-console" },
      { label: "Analytics", href: "/status/sites/google-analytics" },
    ],
    notWorkingHref: "/services/google/not-working",
    notWorkingLabel: "Googleが開かない時の確認",
  },
  slack: {
    heading: "Slack障害・不具合",
    lead: "Slackが今繋がらない、メッセージが送れない原因が広い障害かを確認します。",
    reinforcement:
      "画面は開くがメッセージや通知だけ遅い、通話やログインだけ失敗するなど、部分的な不具合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・回線・ログイン状態を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "繋がらない",
      "送れない",
      "メッセージ遅延",
      "通知が遅い",
      "ログイン",
    ],
    relatedStatusLinks: [
      { label: "Chatwork", href: "/status/sites/chatwork" },
      { label: "Microsoft Teams", href: "/status/sites/teams" },
      { label: "LINE WORKS", href: "/status/sites/line-works" },
    ],
    notWorkingHref: "/services/slack/not-working",
    notWorkingLabel: "Slackが使えない時の確認",
  },
  aws: {
    heading: "AWS障害・不具合",
    lead: "現在のAWSの障害・不具合状況を確認できます。",
    reinforcement:
      "「リージョン障害」「API エラー」「コンソールに入れない」などの不具合をすぐ判断できます。",
    notWorkingHref: "/services/aws/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  jira: {
    heading: "Jira障害・不具合",
    lead: "Jiraで現在広い障害や不具合が起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "課題一覧は開くが更新だけ失敗する、通知やAPIだけ遅いなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害情報",
      "リアルタイム",
      "更新できない",
      "表示が遅い",
      "通知が遅い",
      "API不具合",
    ],
    relatedStatusLinks: [
      { label: "Confluence", href: "/status/sites/confluence" },
      { label: "Trello", href: "/status/sites/trello" },
      { label: "Asana", href: "/status/sites/asana" },
    ],
    notWorkingHref: "/services/jira/not-working",
    notWorkingLabel: "Jiraが使えない時の確認",
  },
  github: {
    heading: "GitHub障害・不具合",
    lead: "GitHubが広く不安定になっているかを確認します。",
    reinforcement:
      "サイトは開くがpushだけ失敗する、Actionsだけ遅い、ログインだけできない、APIだけ不安定といった部分的な不具合もあります。",
    secondaryReinforcement:
      "まず影響範囲を確認し、自分の環境だけの問題か見分けます。",
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "udemy-business": {
    heading: "Udemy Business障害・不具合",
    lead: "Udemy Businessが広く使えない状態かを確認します。",
    reinforcement:
      "サイトは開くがログインだけできない、SSOで止まる、コース一覧だけ表示されない、動画だけ再生できない場合があります。",
    secondaryReinforcement:
      "全体障害か、会社側の認証やネットワーク環境の問題かを確認します。",
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  youtube: {
    heading: "YouTube障害・不具合",
    lead: "YouTubeが今見れない・繋がらない原因が、広い障害か一部機能の不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、動画やライブ配信だけ再生できない場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "ライブだけ",
      "メンテナンス",
      "サーバーダウン",
    ],
    notWorkingHref: "/services/youtube/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  netflix: {
    heading: "Netflixの現在の不具合・障害状況",
    lead: "Netflixが見られない状態が広がっているか、接続結果と直近30分の日本の利用者報告で確認します。",
    reinforcement:
      "再生、接続、ログイン、アプリ起動のどこに報告が集まっているかを、端末・回線・アカウントだけの問題と分けて表示します。",
    secondaryReinforcement:
      "広い障害でなければ、作品、端末、アプリ、回線、アカウントの順に原因を切り分けます。",
    symptomChips: [
      "再生できない",
      "繋がらない",
      "ログインできない",
      "アプリが開かない",
      "音声・映像がおかしい",
    ],
    relatedStatusLinks: [
      { label: "Prime Video", href: "/status/sites/prime-video" },
      { label: "Disney+", href: "/status/sites/disney-plus" },
      { label: "TVer", href: "/status/sites/tv-tver" },
    ],
    notWorkingHref: "/services/netflix/not-working",
    notWorkingLabel: "Netflixが見れない時の確認",
  },
  "disney-plus": {
    heading: "Disney+（ディズニープラス）障害・不具合",
    lead: "Disney+が今見れない・繋がらない原因が、広い障害か視聴機能だけの不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、ログイン後の再生開始や画質切替だけ失敗する場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "アプリだけ",
      "メンテナンス",
      "サーバーダウン",
    ],
    relatedStatusLinks: [
      { label: "Netflix", href: "/status/sites/netflix" },
      { label: "Prime Video", href: "/status/sites/prime-video" },
      { label: "U-NEXT", href: "/status/sites/u-next" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "hulu-jp": {
    heading: "Hulu障害・不具合",
    lead: "Huluが今見れない・繋がらない原因が、広い障害か一部環境の不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、再生やログイン、特定のアプリだけ使えない場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "ログインできない",
      "メンテナンス",
      "通信障害",
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "u-next": {
    heading: "U-NEXT障害・不具合",
    lead: "U-NEXT（ユーネクスト）が今見れない・再生できない原因が、広い障害か一部機能の不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、再生開始や作品購入だけ失敗する場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "購入できない",
      "メンテナンス",
      "サーバーダウン",
    ],
    relatedStatusLinks: [
      { label: "Netflix", href: "/status/sites/netflix" },
      { label: "Disney+", href: "/status/sites/disney-plus" },
      { label: "TVer", href: "/status/sites/tv-tver" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "tv-tver": {
    heading: "TVerで今日通信エラー？見れない・再生できない時",
    lead: "サイトへの外部接続を確認します。番組ページが開いても、広告読み込みや動画再生が動くとは限りません。",
    reinforcement:
      "別番組でも止まるか、同じ番組を別端末・別回線で再生できるかを比べ、番組固有か視聴環境側かを分けます。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "広告で止まる",
      "メンテナンス",
      "通信障害",
    ],
    relatedStatusLinks: [
      { label: "ABEMA", href: "/status/sites/abema" },
      { label: "U-NEXT", href: "/status/sites/u-next" },
      { label: "YouTube", href: "/status/sites/youtube" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  wowow: {
    heading: "WOWOW障害・不具合",
    lead: "WOWOWが今見れない・繋がらない原因が、広い障害かオンデマンド側の不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、オンデマンド再生やログインだけ使えない場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "オンデマンド",
      "メンテナンス",
      "サーバーダウン",
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "apple-tv": {
    heading: "Apple TV障害・不具合",
    lead: "Apple TVやApple TV+が今見れない・繋がらない原因が、広い障害かアプリ側の不具合かを確認します。",
    reinforcement:
      "通信障害・サーバーダウン・メンテナンスのほか、作品一覧は開くが再生だけ失敗する場合もあります。",
    symptomChips: [
      "見れない",
      "繋がらない",
      "再生できない",
      "アプリだけ",
      "メンテナンス",
      "通信障害",
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  openai: {
    heading: "ChatGPT障害・不具合",
    lead: "現在のChatGPTの障害・不具合状況を確認できます。",
    reinforcement: "「使えない」「ログインできない」「エラーが出る」と感じた時に今の状況をすぐ確認できます。",
    notWorkingHref: "/services/chatgpt/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  gmail: {
    heading: "Gmail障害・不具合",
    lead: "現在のGmailの障害・不具合状況を確認できます。",
    reinforcement: "「送れない」「受信できない」「ログインできない」などの不具合をすぐ判断できます。",
    notWorkingHref: "/services/gmail/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  mercari: {
    heading: "メルカリ障害・不具合",
    lead: "メルカリで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "出品、購入、コメント、取引画面、決済など、一部機能だけ使えない場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・アカウント・支払い方法側を確認します。",
    symptomChips: [
      "障害",
      "出品できない",
      "購入できない",
      "取引画面",
      "決済",
      "ログイン",
    ],
    relatedStatusLinks: [
      { label: "Yahoo!オークション", href: "/status/sites/yahoo-auctions" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Qoo10", href: "/status/sites/qoo10" },
    ],
    notWorkingHref: "/services/mercari/not-working",
    notWorkingLabel: "メルカリが使えない時の確認",
  },
  paypay: {
    heading: "PayPay障害・不具合",
    lead: "現在のPayPayの障害・不具合状況を確認できます。",
    reinforcement: "「支払いできない」「決済できない」「チャージできない」「ログインできない」と感じた時に今の状況をすぐ確認できます。",
    notWorkingHref: "/services/paypay/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  tiktok: {
    heading: "TikTok障害・不具合",
    lead: "現在のTikTokの障害・不具合状況を確認できます。",
    reinforcement: "「今日見れない」「投稿できない」「ログインできない」などの不具合をすぐ判断できます。",
    notWorkingHref: "/services/tiktok/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  zoom: {
    heading: "Zoom障害・不具合",
    lead: "Zoomで現在広い障害や不具合が起きているか、接続状況を確認します。",
    reinforcement:
      "会議には入れるが音声や映像だけ不安定、特定地域や時間帯だけ繋がりにくい場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・端末・マイク設定・回線側を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "会議に入れない",
      "繋がらない",
      "音声が途切れる",
      "映像が遅い",
    ],
    relatedStatusLinks: [
      { label: "Microsoft Teams", href: "/status/sites/teams" },
      { label: "Slack", href: "/status/sites/slack" },
    ],
    notWorkingHref: "/services/zoom/not-working",
    notWorkingLabel: "Zoomが使えない時の確認",
  },
  notion: {
    heading: "Notion障害・不具合",
    lead: "Notionが現在落ちているか、サーバーダウンやDB関連の障害が起きているかを確認します。",
    reinforcement:
      "ワークスペースは開くが特定ページ、データベース、検索、同期だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ページ・ワークスペース・ブラウザ・ネットワーク側を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "サーバーダウン",
      "落ちてる",
      "DB障害",
      "不具合",
    ],
    relatedStatusLinks: [
      { label: "Slack", href: "/status/sites/slack" },
      { label: "Asana", href: "/status/sites/asana" },
      { label: "Confluence", href: "/status/sites/confluence" },
    ],
    notWorkingHref: "/services/notion/not-working",
    notWorkingLabel: "Notionが開かない時の確認",
  },
  "microsoft-365": {
    heading: "Microsoft 365障害・不具合",
    lead: "Microsoft 365全体ではなく、どのサービスに影響が出ているかを確認します。",
    reinforcement:
      "Outlookだけ送受信できない、Teamsだけ会議・チャットが不安定、OneDriveだけ同期できないなど、部分的な不具合もあります。",
    secondaryReinforcement:
      "Microsoft側の広い障害か、会社側の認証・端末・ネットワーク環境かを確認します。",
    symptomChips: [
      "Outlook",
      "Teams",
      "OneDrive",
      "ログイン",
      "メール",
      "会議",
    ],
    relatedStatusLinks: [
      { label: "Teams", href: "/status/sites/teams" },
      { label: "OneDrive", href: "/status/sites/onedrive" },
    ],
    notWorkingHref: "/services/microsoft365/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  outlook: {
    heading: "Outlook障害・不具合",
    lead: "Outlookが広く不安定になっているかを確認します。",
    reinforcement:
      "メール送信だけ失敗する、受信だけ遅い、予定表だけ同期しない、ログインだけ失敗するなど、部分的な不具合もあります。",
    secondaryReinforcement:
      "まず影響範囲を確認し、Microsoft側の障害か会社アカウント・アプリ・ネットワーク環境かを見分けます。",
    notWorkingHref: "/services/outlook/not-working",
    notWorkingLabel: "使えない場合はこちら",
  },
  discord: {
    heading: "Discord障害・不具合は今？リアルタイム状況",
    lead: "Discordが今接続できない、サーバーに入れない原因が広い障害か、日本の利用者報告と接続結果から確認します。",
    reinforcement:
      "ログインだけ失敗する、メッセージだけ送れない、ボイスチャットだけ接続できない、通知だけ遅いなど、一部機能だけの不具合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・VPN・端末・通話品質側の原因を確認します。",
    symptomChips: [
      "接続できない",
      "サーバーに入れない",
      "ログインできない",
      "メッセージ不可",
      "通話できない",
      "通知が遅い",
    ],
    relatedStatusLinks: [
      { label: "Slack", href: "/status/sites/slack" },
      { label: "LINE", href: "/status/sites/line" },
      { label: "Telegram", href: "/status/sites/telegram" },
    ],
    notWorkingHref: "/services/discord/not-working",
    notWorkingLabel: "Discordがつながらない時の確認",
  },
  steam: {
    heading: "Steam障害・サーバー状況",
    lead: "Steamが今落ちてるか、ログインや接続に広い障害が出ているかを確認します。",
    reinforcement:
      "ログインだけ失敗する、ストアだけ重い、ダウンロードだけ進まない、フレンドやチャットだけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・回線・DNS・Steamクライアント側の原因を確認します。",
    symptomChips: [
      "落ちてる",
      "ログインできない",
      "接続できない",
      "ストアが重い",
      "ダウンロード不可",
      "フレンド不安定",
      "エラー",
    ],
    relatedStatusLinks: [
      { label: "PlayStation Network", href: "/status/sites/playstation-network" },
      { label: "Nintendo", href: "/status/sites/nintendo" },
      { label: "Epic Games", href: "/status/sites/epic-games" },
    ],
    notWorkingHref: "/services/steam/not-working",
    notWorkingLabel: "Steamが使えない時の確認",
  },
  teams: {
    heading: "Teams障害情報｜現在のリアルタイム状況",
    lead: "Teamsへの接続結果と直近30分の日本の利用者報告を照らし合わせ、会議やチャットに影響する広い障害の兆候を確認します。",
    reinforcement:
      "会議、チャット、通話、ログインなど、一部機能だけの問題や、自分の組織・端末だけの問題とは分けて表示します。",
    secondaryReinforcement:
      "広い障害でなければ、自分の組織・端末・アプリ・ネットワーク側を確認します。",
    symptomChips: [
      "障害情報",
      "会議に入れない",
      "つながらない",
      "チャット不具合",
      "ログインできない",
    ],
    relatedStatusLinks: [
      { label: "Microsoft 365", href: "/status/sites/microsoft-365" },
      { label: "OneDrive", href: "/status/sites/onedrive" },
      { label: "Zoom", href: "/status/sites/zoom" },
    ],
    notWorkingHref: "/services/teams/not-working",
    notWorkingLabel: "Teamsが使えない時の確認",
  },
  chatwork: {
    heading: "チャットワーク（Chatwork）障害・不具合",
    lead: "画面が開かない場合と、画面は開くのに「現在オフラインになっています」と表示される場合を分けて確認します。",
    reinforcement:
      "外部からの接続結果だけでは、メッセージ送信や通知などアプリ内の不具合は判断できません。",
    secondaryReinforcement:
      "別回線でも同じ症状か確認し、自分の回線・ブラウザ・ログイン状態による問題か切り分けます。",
    symptomChips: [
      "現在オフライン",
      "画面が開かない",
      "メッセージ送れない",
      "通知が来ない",
      "ログインできない",
      "履歴が重い",
    ],
    relatedStatusLinks: [
      { label: "Slack", href: "/status/sites/slack" },
      { label: "Microsoft Teams", href: "/status/sites/teams" },
      { label: "LINE WORKS", href: "/status/sites/line-works" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  shopify: {
    heading: "Shopify障害・不具合",
    lead: "Shopifyで現在障害やサーバーダウンが起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "ストア表示、管理画面、決済、チェックアウトなど、一部機能だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "サーバーダウン",
      "管理画面",
      "ストア表示",
      "決済",
    ],
    relatedStatusLinks: [
      { label: "BASE", href: "/status/sites/base" },
      { label: "STORES", href: "/status/sites/stores" },
      { label: "MakeShop", href: "/status/sites/makeshop" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  base: {
    heading: "BASE障害・不具合",
    lead: "BASEで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "ショップは開くが、管理画面、商品購入、注文処理、決済だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "ショップ表示",
      "管理画面",
      "注文できない",
      "決済",
    ],
    relatedStatusLinks: [
      { label: "Shopify", href: "/status/sites/shopify" },
      { label: "STORES", href: "/status/sites/stores" },
      { label: "MakeShop", href: "/status/sites/makeshop" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  stores: {
    heading: "STORES障害・不具合",
    lead: "STORESで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "ショップ表示、管理画面、注文処理、決済など、一部機能だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "管理画面",
      "ショップ表示",
      "注文処理",
      "決済",
    ],
    relatedStatusLinks: [
      { label: "Shopify", href: "/status/sites/shopify" },
      { label: "BASE", href: "/status/sites/base" },
      { label: "MakeShop", href: "/status/sites/makeshop" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  makeshop: {
    heading: "MakeShop障害・不具合",
    lead: "MakeShopで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "ショップは開くが、管理画面へのログインや注文処理だけ失敗する場合もあります。",
    symptomChips: [
      "障害情報",
      "リアルタイム",
      "管理画面",
      "ログイン",
      "注文処理",
      "ショップ表示",
    ],
    relatedStatusLinks: [
      { label: "Shopify", href: "/status/sites/shopify" },
      { label: "BASE", href: "/status/sites/base" },
      { label: "EC-CUBE", href: "/status/sites/ec-cube" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "ec-cube": {
    heading: "EC-CUBE障害・不具合",
    lead: "EC-CUBEで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "ショップは表示できるが、管理画面やプラグイン連携だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "管理画面",
      "サイト接続",
      "プラグイン",
      "不具合",
    ],
    relatedStatusLinks: [
      { label: "Shopify", href: "/status/sites/shopify" },
      { label: "MakeShop", href: "/status/sites/makeshop" },
      { label: "BASE", href: "/status/sites/base" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  qoo10: {
    heading: "Qoo10障害・不具合",
    lead: "Qoo10で現在アクセス障害やシステムエラーが起きているかを確認します。",
    reinforcement:
      "サイトが開かない、繋がらない、商品は見られるが注文や決済でエラーになる場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・ログイン状態・支払い方法側を確認します。",
    symptomChips: [
      "アクセス障害",
      "システムエラー",
      "開かない",
      "繋がらない",
      "注文できない",
      "決済エラー",
    ],
    relatedStatusLinks: [
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "ZOZOTOWN", href: "/status/sites/zozotown" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "yahoo-shopping": {
    heading: "Yahoo!ショッピング障害・不具合",
    lead: "Yahoo!ショッピングで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品ページは見られるが、カート、注文確定、決済だけ失敗する場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・ログイン状態・支払い方法側を確認します。",
    symptomChips: [
      "障害",
      "注文できない",
      "決済エラー",
      "カート",
      "ログイン",
      "商品ページ",
    ],
    relatedStatusLinks: [
      { label: "Yahoo!オークション", href: "/status/sites/yahoo-auctions" },
      { label: "LOHACO", href: "/status/sites/lohaco" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "yahoo-auctions": {
    heading: "Yahoo!オークション障害・不具合",
    lead: "Yahoo!オークション（ヤフオク）で現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品は見られるが、入札、購入手続き、取引ナビ、支払いだけ使えない場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・ログイン状態・支払い方法側を確認します。",
    symptomChips: [
      "障害",
      "入札できない",
      "購入できない",
      "取引ナビ",
      "支払い",
      "ログイン",
    ],
    relatedStatusLinks: [
      { label: "メルカリ", href: "/status/sites/mercari" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "Qoo10", href: "/status/sites/qoo10" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  yodobashi: {
    heading: "ヨドバシ.com障害・不具合",
    lead: "ヨドバシ.comへの外部接続を確認します。トップや商品ページが開いても、カート・注文確定・決済の正常動作までは分かりません。",
    reinforcement:
      "注文確定で止まった時は、再操作の前に注文履歴と確認メールを確認。注文がなければ、別回線やブラウザで再現するかを比べます。",
    symptomChips: [
      "障害",
      "開かない",
      "注文できない",
      "決済エラー",
      "カート",
      "商品ページ",
    ],
    relatedStatusLinks: [
      { label: "ビックカメラ.com", href: "/status/sites/biccamera" },
      { label: "Amazon.co.jp", href: "/status/sites/amazon-jp" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  biccamera: {
    heading: "ビックカメラ.com障害・不具合",
    lead: "ビックカメラ.comで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品ページは見られるが、在庫表示、カート、注文、決済だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "開かない",
      "在庫表示",
      "注文できない",
      "決済エラー",
      "カート",
    ],
    relatedStatusLinks: [
      { label: "ヨドバシ.com", href: "/status/sites/yodobashi" },
      { label: "Amazon.co.jp", href: "/status/sites/amazon-jp" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  lohaco: {
    heading: "LOHACO障害・不具合",
    lead: "LOHACOで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品は見られるが、カート、注文確定、決済だけ失敗する場合もあります。",
    symptomChips: [
      "障害",
      "開かない",
      "注文できない",
      "決済エラー",
      "カート",
      "ログイン",
    ],
    relatedStatusLinks: [
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Amazon.co.jp", href: "/status/sites/amazon-jp" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  nissen: {
    heading: "ニッセン障害・不具合",
    lead: "ニッセンで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品ページは見られるが、会員ログイン、注文処理、決済だけ不安定な場合もあります。",
    symptomChips: [
      "障害",
      "開かない",
      "注文できない",
      "ログイン",
      "決済エラー",
      "商品ページ",
    ],
    relatedStatusLinks: [
      { label: "ZOZOTOWN", href: "/status/sites/zozotown" },
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "line-works": {
    heading: "LINE WORKSの障害は今日？送信・ログインの状況",
    lead: "日本の利用者報告と公式案内を確認します。サイトが開いても、メッセージ送信・ファイル共有・管理画面の動作までは判定できません。",
    reinforcement:
      "履歴は読めるが送信だけ失敗するなら、別端末でも同じかを確認。ログインだけ失敗するなら会社側の認証状態も確認します。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・会社側の認証・端末・ネットワーク環境を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "繋がらない",
      "ログイン",
      "メッセージ",
      "ファイル共有",
    ],
    relatedStatusLinks: [
      { label: "Chatwork", href: "/status/sites/chatwork" },
      { label: "Slack", href: "/status/sites/slack" },
      { label: "Microsoft Teams", href: "/status/sites/teams" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "genshin-impact": {
    heading: "原神で通信エラー？ログインできない時の状況",
    lead: "原神の公式サイトへの外部接続を確認します。サイトが開いても、ゲームサーバーやログインの稼働状況は判定できません。",
    reinforcement:
      "ゲームに入れない時は運営のお知らせでメンテナンスを確認し、別回線でも同じエラーかを比べてください。",
    symptomChips: ["通信エラー", "ログインできない", "メンテナンス", "ゲームに入れない"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  cybozu: {
    heading: "Cybozu障害・不具合",
    lead: "Cybozu内のどのサービスで現在障害や不具合が起きているかを確認します。",
    reinforcement:
      "Cybozu全体ではなく、kintoneなど一部サービスや機能だけ影響を受ける場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、利用中のサービス・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害情報",
      "リアルタイム",
      "kintone",
      "ログイン",
      "接続できない",
      "不具合",
    ],
    relatedStatusLinks: [
      { label: "kintone", href: "/status/sites/kintone" },
      { label: "Microsoft 365", href: "/status/sites/microsoft-365" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  kintone: {
    heading: "kintone障害・不具合",
    lead: "kintoneで現在広い障害や不具合が起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "アプリは開くがレコード更新やAPIだけ失敗するなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ設定・権限・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "開かない",
      "更新できない",
      "API不具合",
      "ログイン",
    ],
    relatedStatusLinks: [
      { label: "Cybozu", href: "/status/sites/cybozu" },
      { label: "Jira", href: "/status/sites/jira" },
      { label: "Asana", href: "/status/sites/asana" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  ekinet: {
    heading: "えきねっとは今繋がらない？障害・不具合状況",
    lead: "えきねっとが今繋がらない時、サイト全体の接続障害か、ログイン・列車検索・予約だけの問題かを切り分けます。",
    reinforcement:
      "トップページは開くが、ログイン、列車検索、指定席予約、決済だけ失敗する場合は、一部機能の問題の可能性があります。",
    secondaryReinforcement:
      "ページ自体が開かない時は回線を切り替えて再確認。予約・決済だけ失敗する時は、操作を重ねる前に申込履歴を確認し、急ぎなら公式のシステムトラブル案内を確認してください。",
    symptomChips: ["繋がらない", "障害", "サーバーダウン", "開かない", "ログイン", "予約できない"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  radiko: {
    heading: "radikoの今日の障害・不具合状況",
    lead: "radikoが今繋がらない、開かない、再生できない原因が広い障害かを確認します。",
    reinforcement:
      "サイトは開くが音声だけ再生できない場合は、地域判定、配信局、端末、アプリだけの問題の可能性もあります。",
    secondaryReinforcement:
      "広い障害でなければ、位置情報・地域設定・アプリ・ブラウザ・回線を順に確認します。",
    symptomChips: ["障害", "不具合", "今日", "繋がらない", "開かない", "再生できない"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  jcb: {
    heading: "JCBの障害・決済できない時の状況",
    lead: "JCBのサイト接続と利用者報告を確認します。サイトが開いても、カード決済やJ/Secureの本人認証が正常とは限りません。",
    reinforcement:
      "特定の店舗だけで失敗するなら、店舗側の決済画面やカードの利用条件も確認してください。",
    secondaryReinforcement:
      "決済が止まった時は再試行の前に利用履歴を確認。本人認証だけ失敗する場合はJ/Secureの設定と認証方法を確認してください。",
    symptomChips: ["決済できない", "本人認証できない", "J/Secure", "MyJCB", "ログインできない"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "rakuten-card": {
    heading: "楽天カードの障害・e-NAVIに入れない時の状況",
    lead: "楽天カードのサイト接続と利用者報告を確認します。サイトが開いても、楽天e-NAVIのログインやカード決済が正常とは限りません。",
    reinforcement:
      "e-NAVIだけ入れない時は公式のログイン案内とメンテナンス情報を確認。決済だけ失敗する時は利用履歴と利用店舗を確認してください。",
    symptomChips: ["楽天e-NAVI", "ログインできない", "明細が見られない", "決済できない", "メンテナンス"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  mizuho: {
    heading: "みずほ銀行の障害・みずほダイレクトの状況",
    lead: "みずほ銀行のサイト接続と利用者報告を確認します。サイトが開いても、みずほダイレクトのログインや振込が使えるとは限りません。",
    reinforcement:
      "ダイレクトだけ使えない時は公式のお知らせでメンテナンス対象と時間を確認。振込で止まった場合は再操作の前に取引履歴を確認してください。",
    symptomChips: ["みずほダイレクト", "ログインできない", "振込できない", "アプリが使えない", "メンテナンス"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "e-tax": {
    heading: "e-Taxの障害・ログインや送信ができない時の状況",
    lead: "e-Taxのサイト接続と利用者報告を確認します。トップページが開いても、受付システムへのログインや申告データの送信ができるとは限りません。",
    reinforcement:
      "ログインや送信だけ失敗する時は、公式の利用可能時間とメンテナンス情報を確認。送信後に止まった場合は再送の前に受付結果を確認してください。",
    symptomChips: ["ログインできない", "送信できない", "受付システム", "メンテナンス", "エラー"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "hello-work": {
    heading: "ハローワークのシステム障害・不具合状況",
    lead: "ハローワークインターネットサービスで現在システム障害が起きているかを確認します。",
    reinforcement:
      "サイト全体ではなく、求人検索、マイページへのログイン、応募機能だけ利用できない場合もあります。",
    secondaryReinforcement:
      "一部機能だけ使えない時は公式のお知らせでメンテナンスや制限を確認。マイページだけ失敗する場合はログイン状態を確認してください。",
    symptomChips: ["システム障害", "インターネット障害", "不具合", "開かない", "求人検索", "ログイン"],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  confluence: {
    heading: "Confluence障害・不具合",
    lead: "Confluenceで現在広い障害や不具合が起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "ページは表示できるが検索や編集だけ失敗するなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "開かない",
      "編集できない",
      "検索できない",
      "遅い",
    ],
    relatedStatusLinks: [
      { label: "Jira", href: "/status/sites/jira" },
      { label: "Trello", href: "/status/sites/trello" },
      { label: "Notion", href: "/status/sites/notion" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  asana: {
    heading: "Asana障害・不具合",
    lead: "Asanaで現在広い障害や不具合が起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "画面は開くがタスク更新や通知だけ遅いなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・アプリ・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "開かない",
      "更新できない",
      "通知が遅い",
      "重い",
    ],
    relatedStatusLinks: [
      { label: "Trello", href: "/status/sites/trello" },
      { label: "Jira", href: "/status/sites/jira" },
      { label: "Notion", href: "/status/sites/notion" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  trello: {
    heading: "Trello障害・不具合",
    lead: "Trelloで現在広い障害や不具合が起きているか、リアルタイムの状況を確認します。",
    reinforcement:
      "ボードは開くがカード編集や同期だけ失敗するなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・アプリ・会社側の認証・ネットワーク環境を確認します。",
    symptomChips: [
      "障害",
      "リアルタイム",
      "ボードが開かない",
      "カード更新不可",
      "同期できない",
      "重い",
    ],
    relatedStatusLinks: [
      { label: "Jira", href: "/status/sites/jira" },
      { label: "Confluence", href: "/status/sites/confluence" },
      { label: "Asana", href: "/status/sites/asana" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "prime-video": {
    heading: "Amazonプライムビデオが今日見れない？障害・再生不具合",
    lead: "直近30分の日本の利用者報告と、ストア画面への外部接続結果を確認します。ストアが開いても、動画再生やテレビアプリが使えるとは限りません。",
    reinforcement:
      "複数の作品が別端末・別回線でも再生できず、報告も増えているなら広い不具合を疑います。テレビだけ見れない場合は、同じWi-Fiのスマホで同じ作品を再生し、端末差を確認してください。",
    secondaryReinforcement:
      "一つの作品だけ見れない場合は、別作品が再生できるか試し、その作品の配信・購入条件を確認してください。",
    symptomChips: [
      "見れない",
      "再生できない",
      "読み込めない",
      "テレビだけ",
      "アプリだけ",
      "エラー",
      "ログインできない",
    ],
    relatedStatusLinks: [
      { label: "ABEMA", href: "/status/sites/abema" },
      { label: "Netflix", href: "/status/sites/netflix" },
      { label: "YouTube", href: "/status/sites/youtube" },
    ],
    notWorkingHref: "/services/prime-video/not-working",
    notWorkingLabel: "Prime Videoが見れない時の確認",
  },
  line: {
    heading: "LINE（ライン）の現在の不具合・障害状況",
    lead: "LINEのトークや通話で不具合が広がっているか、接続結果と直近30分の日本の利用者報告で確認します。",
    reinforcement:
      "メッセージ、通話、通知、ログイン、アプリ起動のどこに報告が集まっているかも分けて表示します。",
    secondaryReinforcement:
      "まず影響範囲を確認し、自分の端末・回線・アプリだけの問題か見分けます。",
    symptomChips: [
      "メッセージが送れない",
      "通話できない",
      "つながらない",
      "ログインできない",
      "通知が来ない",
    ],
    relatedStatusLinks: [
      { label: "X（旧Twitter）", href: "/status/sites/twitter" },
      { label: "Instagram", href: "/status/sites/instagram" },
      { label: "Discord", href: "/status/sites/discord" },
    ],
    notWorkingHref: "/services/line/not-working",
    notWorkingLabel: "LINEが使えない・送れない時の確認",
  },
  expedia: {
    heading: "Expedia障害・不具合",
    lead: "現在のExpediaの障害・不具合状況を確認できます。",
    reinforcement: "「予約できない」「検索できない」「今日の不具合」をすぐ判断できます。",
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "yahoo-japan": {
    heading: "Yahoo! JAPAN障害・不具合",
    lead: "Yahoo! JAPANが現在繋がらない・遅い状態か、広い障害やサーバーダウンが起きているかを確認します。",
    reinforcement:
      "トップは開くが検索だけできない、Yahoo!ニュースだけ表示されない、Yahoo!メール・ヤフオク・ショッピングだけ不安定な場合もあります。",
    secondaryReinforcement:
      "Yahoo!全体の障害か、一部サービスだけの不具合か、自分側の回線・DNS・ブラウザかを確認します。",
    symptomChips: [
      "障害",
      "今日",
      "繋がらない",
      "遅い",
      "検索できない",
      "接続障害",
      "サーバーダウン",
    ],
    notWorkingHref: "/services/yahoo/not-working",
    notWorkingLabel: "Yahoo! JAPANが開かない時の確認",
  },
  abema: {
    heading: "ABEMAは今繋がらない？障害・不具合",
    lead: "日本の利用者報告とサイトへの外部接続を確認します。番組一覧が開いても、生放送や見逃し配信の再生までは判定できません。",
    reinforcement:
      "生放送だけ止まるなら見逃し配信と比較し、コメントだけ使えないなら視聴自体の障害とは分けて確認します。",
    secondaryReinforcement:
      "報告が通常範囲なら、同じ番組を別端末・別回線で試し、アプリか通信環境かを絞ります。",
    symptomChips: [
      "今繋がらない",
      "今日見れない",
      "再生できない",
      "生放送",
      "コメントできない",
      "通信障害",
      "メンテナンス",
    ],
    relatedStatusLinks: [
      { label: "Prime Video", href: "/status/sites/prime-video" },
      { label: "YouTube", href: "/status/sites/youtube" },
      { label: "Netflix", href: "/status/sites/netflix" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  zozotown: {
    heading: "ZOZOTOWNは今日繋がらない？システム障害・注文エラー",
    lead: "サイトへの外部接続を確認します。商品ページが開いても、カート・注文確定・決済が動くとは限りません。",
    reinforcement:
      "注文確定画面で止まった時は、再操作の前に注文履歴と確認メールを見て、二重注文を避けてください。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・ログイン状態・支払い方法側を確認します。",
    symptomChips: [
      "システム障害",
      "最終確認",
      "購入手続き",
      "繋がらない",
      "バグ",
      "注文できない",
    ],
    relatedStatusLinks: [
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "Qoo10", href: "/status/sites/qoo10" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  roblox: {
    heading: "ロブロックス（Roblox）の今日の障害・不具合",
    lead: "ロブロックスで現在、通信障害やサーバーダウンなど広い不具合が起きているかを確認します。",
    reinforcement:
      "一部のゲームだけ入れない、ログインだけ失敗する、特定サーバーだけ接続できない場合は、Roblox全体ではなく一部機能やゲーム側の問題の可能性もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・端末・回線・アカウント側の原因を確認します。",
    symptomChips: [
      "障害",
      "不具合",
      "できない",
      "通信障害",
      "サーバー障害",
      "鯖落ち",
    ],
    relatedStatusLinks: [
      { label: "Steam", href: "/status/sites/steam" },
      { label: "VALORANT", href: "/status/sites/valorant" },
      { label: "PlayStation Network", href: "/status/sites/playstation-network" },
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  rakuten: {
    heading: "楽天市場障害・不具合",
    lead: "楽天市場で現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品ページ、ログイン、注文、決済、購入履歴など、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・アカウント・支払い方法側を確認します。",
    symptomChips: [
      "障害",
      "注文できない",
      "決済できない",
      "ログイン",
      "商品ページ",
      "購入履歴",
    ],
    relatedStatusLinks: [
      { label: "Amazon.co.jp", href: "/status/sites/amazon-jp" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "Qoo10", href: "/status/sites/qoo10" },
    ],
    notWorkingHref: "/services/rakuten/not-working",
    notWorkingLabel: "楽天市場が使えない時の確認",
  },
  instagram: {
    heading: "Instagram障害・不具合",
    lead: "Instagram（インスタ）が今見れない・開かない原因が、広い障害か一部機能の不具合かを確認します。",
    reinforcement:
      "フィードは見れるが投稿だけ失敗する、DMやストーリーズだけ読み込めない、ログインだけできない場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・回線・キャッシュ・アカウント側の原因を確認します。",
    symptomChips: [
      "インスタ",
      "見れない",
      "投稿できない",
      "ログインできない",
      "DM",
      "ストーリーズ",
      "読み込めない",
    ],
    relatedStatusLinks: [
      { label: "X（旧Twitter）", href: "/status/sites/twitter" },
      { label: "Threads", href: "/status/sites/threads" },
      { label: "LINE", href: "/status/sites/line" },
    ],
    notWorkingHref: "/services/instagram/not-working",
    notWorkingLabel: "Instagramが使えない時の確認",
  },
  "amazon-jp": {
    heading: "Amazon.co.jp障害・不具合",
    lead: "Amazon.co.jpで現在広い障害や不具合が起きているかを確認します。",
    reinforcement:
      "商品表示、ログイン、注文、決済、購入履歴など、買い物機能の一部だけ不安定になる場合があります。",
    secondaryReinforcement:
      "広い障害でなければ、アプリ・ブラウザ・アカウント・支払い方法側を確認します。",
    symptomChips: [
      "開かない",
      "注文できない",
      "決済エラー",
      "ログイン",
      "商品ページ",
      "購入履歴",
    ],
    relatedStatusLinks: [
      { label: "楽天市場", href: "/status/sites/rakuten" },
      { label: "Yahoo!ショッピング", href: "/status/sites/yahoo-shopping" },
      { label: "ヨドバシ.com", href: "/status/sites/yodobashi" },
    ],
    notWorkingHref: "/services/amazon/not-working",
    notWorkingLabel: "Amazon.co.jpが使えない時の確認",
  },
  twitter: {
    heading: "X（旧Twitter）は今落ちてる？Twitter障害・鯖落ち",
    lead: "X（旧Twitter / Twitter）が今落ちた・繋がらない時に、接続結果と日本の利用者報告から広い障害かを確認します。",
    reinforcement:
      "タイムラインは開くが投稿だけ失敗する、通知だけ遅い、DMや画像だけ読み込めない場合は、一部機能だけの不具合の可能性があります。",
    secondaryReinforcement:
      "アプリだけ失敗するならブラウザ版でも確認。両方で失敗するならWi-Fiとモバイル回線を切り替え、投稿だけ失敗する場合はアカウントや投稿内容のエラーも確認します。",
    symptomChips: [
      "Twitter障害",
      "通信障害",
      "落ちた",
      "鯖落ち",
      "今日",
      "見れない",
      "投稿できない",
      "繋がらない",
    ],
    relatedStatusLinks: [
      { label: "Instagram", href: "/status/sites/instagram" },
      { label: "LINE", href: "/status/sites/line" },
      { label: "Threads", href: "/status/sites/threads" },
    ],
    notWorkingHref: "/services/x/not-working",
    notWorkingLabel: "X（旧Twitter）が使えない時の確認",
  },
  jalan: {
    heading: "じゃらん障害・システムエラー",
    lead: "じゃらんで今日、広いシステム障害やエラーが起きているかを確認します。",
    reinforcement:
      "宿泊検索はできるが予約手続き、ログイン、決済だけ失敗するなど、一部機能だけ不安定な場合もあります。",
    secondaryReinforcement:
      "広い障害でなければ、ブラウザ・アプリ・回線・アカウント・支払い方法側を確認します。",
    symptomChips: [
      "今日の障害",
      "システムエラー",
      "予約できない",
      "検索できない",
      "ログインできない",
      "決済できない",
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
  "rakuten-travel": {
    heading: "楽天トラベルで予約できない時の障害状況",
    lead: "サイトへの外部接続と利用者報告を確認します。検索画面が開いても、ログインや予約手続きが使えるとは限りません。",
    reinforcement: "予約ボタンを押した後にエラーが出た場合、完了画面がなくても予約が成立している可能性があります。再操作の前に予約の確認・変更ページと確認メールを見てください。",
    symptomChips: ["予約できない", "ログインできない", "決済エラー", "検索できない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  mynaportal: {
    heading: "マイナポータルの障害・メンテナンス状況",
    lead: "公式の障害・メンテナンス情報と、サイトへの外部接続結果を確認します。サイトが開いても、ログインや申請手続きまで使えるとは限りません。",
    reinforcement: "ログインだけ失敗する場合は公式FAQでエラー内容を確認。申請だけ進まない場合は、公式情報で対象の手続きに影響が出ていないか見てください。",
    symptomChips: ["今日の障害", "メンテナンス", "ログインできない", "申請できない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  facebook: {
    heading: "Facebookの障害・ログインできない時の状況",
    lead: "サイトへの接続と利用者報告を確認します。サイトが開いても、ログインや投稿だけ失敗する場合があります。",
    reinforcement: "ログインだけ失敗する時は別端末でも同じかを確認し、投稿だけ失敗する時は下書きや公開状態を確認してください。",
    symptomChips: ["ログインできない", "投稿できない", "フィードが見られない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  spotify: {
    heading: "Spotifyが再生できない時の障害状況",
    lead: "サイトへの接続と利用者報告を確認します。サイトが開いても、アプリの楽曲再生までは判定できません。",
    reinforcement: "複数の曲・端末・回線で同じ症状か確認。ダウンロード済みの曲だけ再生できる場合は通信経路も疑ってください。",
    symptomChips: ["再生できない", "検索できない", "アプリが開かない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  nuro: {
    heading: "NURO光が繋がらない・遅い時の障害状況",
    lead: "利用者報告と公式の障害情報を確認します。このサイトからNURO光の各家庭の回線状態は測定できません。",
    reinforcement: "同じ回線の複数端末で使えないなら、ONU・ルーターのランプと公式の地域別障害情報を確認してください。",
    symptomChips: ["繋がらない", "速度が遅い", "地域の障害", "ONU"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  nintendo: {
    heading: "任天堂のオンライン障害・メンテナンス状況",
    lead: "公式ネットワーク情報と利用者報告を確認します。任天堂のサイトが開いても、ゲームのオンライン対戦が使えるとは限りません。",
    reinforcement: "特定タイトルだけ使えない時はそのタイトルの案内を確認し、複数タイトルで失敗する時は本体の接続テストも確認してください。",
    symptomChips: ["オンライン対戦", "ログインできない", "メンテナンス"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  "app-store": {
    heading: "App Storeでダウンロードできない時の障害状況",
    lead: "ストアへの接続とAppleのシステム状況を確認します。ストアが開いても、購入やアプリ更新が成功するとは限りません。",
    reinforcement: "特定アプリだけ止まるならそのアプリの提供状況を確認。すべての更新が止まるなら端末の空き容量と通信を確認してください。",
    symptomChips: ["ダウンロードできない", "更新できない", "購入できない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  "epic-games": {
    heading: "Epic Gamesの障害・ログインできない時の状況",
    lead: "公式ステータスと利用者報告を確認します。ストアが開いても、アカウント認証やゲーム側のオンライン機能は別に影響を受ける場合があります。",
    reinforcement: "購入だけ失敗する時は再操作前に注文履歴を確認し、特定ゲームだけ失敗する時は公式ステータスの対象サービスを確認してください。",
    symptomChips: ["ログインできない", "購入できない", "ゲームに接続できない"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  "rakuten-mobile": {
    heading: "楽天モバイルが圏外・繋がらない時の障害状況",
    lead: "公式情報と利用者報告を確認します。サイトへの接続結果だけでは、端末の通話やモバイルデータ通信の状態は分かりません。",
    reinforcement: "Wi-Fiを切ってモバイル通信を確認し、同じ地域の障害情報がなければ機内モード・SIM設定・端末再起動を順に確認してください。",
    symptomChips: ["圏外", "通信できない", "通話できない", "地域の障害"],
    notWorkingHref: "", notWorkingLabel: "",
  },
  "rakuten-pay": {
    heading: "楽天ペイの障害は今？支払いできない時の状況",
    lead: "日本の利用者報告とサイトへの外部接続を確認します。サイトが開いても、アプリのコード表示や店舗での決済が通るとは限りません。",
    reinforcement:
      "支払い画面で止まった時は再試行の前に決済履歴を確認。重複がなければ、回線と利用店舗の違いを切り分けます。",
    secondaryReinforcement:
      "広い障害でなければ、通信環境、支払い元、利用店舗、アプリの状態を確認します。",
    symptomChips: [
      "支払いできない",
      "コードが出ない",
      "QRを読めない",
      "通信エラー",
      "ログインできない",
      "残高が反映されない",
    ],
    notWorkingHref: "",
    notWorkingLabel: "",
  },
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const base = SITE.origin;
  const site = getSiteById(params.id);

  if (!site) {
    return {
      title: "ステータスが見つかりません",
      description: "指定されたサービスは見つかりませんでした。",
      alternates: { canonical: `${base}/status` },
      robots: { index: false, follow: false },
    };
  }

  const effectiveTitle =
    statusOverrides[site.id]?.title ?? `${site.name} は今落ちてる？（障害・稼働状況チェック）`;
  const effectiveDescription =
    statusOverrides[site.id]?.description ??
    `${site.name} の外部からの到達性を確認。${site.serviceNote}`;

  return {
    title: effectiveTitle,
    description: effectiveDescription,
    alternates: {
      canonical: `${base}/status/sites/${site.id}`,
      ...(site.id === "jalan" || site.id === "ekinet" ? {
        languages: {
          "ja-JP": `/status/sites/${site.id}`,
          "en-US": `/en/status/sites/${site.id}`,
        },
      } : {}),
    },
    openGraph: {
      title: effectiveTitle,
      description: effectiveDescription,
      url: `${base}/status/sites/${site.id}`,
      siteName: SITE.name,
      locale: "ja_JP",
      type: "website",
    },
    twitter: {
      card: "summary",
      title: effectiveTitle,
      description: effectiveDescription,
    },
  };
}

export default async function Page(props: PageProps) {
  const params = await props.params;
  const site = getSiteById(params.id);

  if (!site) {
    notFound();
  }

  const categoryLabel = SITE_CATEGORIES[site.category];
  const isTwitterStatus = site.id === "twitter";
  const isLineStatus = site.id === "line";
  const isNotionStatus = site.id === "notion";
  const activeHero = statusHero[site.id];
  const serviceLabel = isTwitterStatus ? "X（旧Twitter）" : site.name;
  const serviceMark = STATUS_SERVICE_MARKS[site.id] ?? serviceLabel.slice(0, 2);
  const showStatusAd = STATUS_AD_ENABLED_IDS.has(site.id);
  const isReportHtmlPilot = REPORT_HTML_PILOT_IDS.has(site.id as ReportingServiceId);
  if (isReportHtmlPilot) noStore();
  const initialReport = isReportHtmlPilot
    ? await getStatusReportSnapshot(site.id as ReportingServiceId)
    : null;

  return (
    <main className="bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="relative mb-5 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-5 shadow-lg sm:p-7">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_90%_0%,rgba(14,165,233,0.24),transparent_35%)]" />
        <div className="relative flex items-start gap-4 sm:gap-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lg font-black text-white shadow-inner sm:h-14 sm:w-14">
            {serviceMark}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-2.5 py-1 text-sky-200">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                LIVE STATUS
              </span>
              <span>{categoryLabel}</span>
            </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
          {activeHero
            ? activeHero.heading
            : isNotionStatus
            ? "Notion 障害？今開かない？現在の状況"
            : `${serviceLabel} の稼働状況`}
        </h1>
        {activeHero ? (
          <>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">{activeHero.lead}</p>
            <p className="mt-2 max-w-3xl text-xs leading-5 text-slate-400 sm:text-sm">{activeHero.reinforcement}</p>
            {activeHero.symptomChips?.length ? (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="よくある症状">
                {activeHero.symptomChips.slice(0, 5).map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-slate-200"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            ) : null}
            {activeHero.relatedStatusLinks?.length ? (
              <div className="mt-3 flex flex-wrap gap-2" aria-label="関連するステータスページ">
                {activeHero.relatedStatusLinks.map((link) => (
                  <Link
                    key={link.href}
                    prefetch={false}
                    className="rounded-full border border-sky-400/20 bg-sky-400/10 px-2.5 py-1 text-xs font-medium text-sky-200 hover:border-sky-300/50 hover:bg-sky-400/15"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}
            {activeHero.notWorkingHref ? (
              <p className="mt-2">
                {isTwitterStatus ? (
                  <a className="mr-4 inline-flex min-h-11 items-center text-sm font-semibold text-sky-200 underline underline-offset-2" href="#twitter-current-status">
                    今の障害状況を見る ↓
                  </a>
                ) : null}
                <Link prefetch={false} className="text-sm font-medium text-sky-300 underline underline-offset-2" href={activeHero.notWorkingHref}>
                  {activeHero.notWorkingLabel}
                </Link>
              </p>
            ) : null}
          </>
        ) : (
          <>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 sm:text-base">
            {isLineStatus
              ? "このページは、LINEで今日つながらない時に今の状況や通信障害の有無を確認するためのページです。全体障害か、自分だけの不具合かを最初に分けます。"
              : isNotionStatus
              ? "Notion が今、広く障害状態かどうかを確認します。全体障害か、自分だけの不具合か、一部機能だけの問題かをすぐに分けられます。"
              : site.serviceNote}
          </p>
          {!isLineStatus && !isNotionStatus ? (
            <p className="mt-2 max-w-3xl text-xs leading-5 text-slate-400 sm:text-sm">
              外部からの到達性チェックだけでは、一部機能や利用者の回線で起きる問題は判定できません。公式情報も確認してください。
            </p>
          ) : null}
          </>
        )}
          </div>
        </div>
      </div>

      <section className="mb-8">
        <StatusClient
          id={site.id}
          initialReport={initialReport}
          emailAlertSignupEnabled={alertSignupEnabled}
          selfCheckHref={activeHero?.notWorkingHref || undefined}
          selfCheckLabel={activeHero?.notWorkingLabel || undefined}
        />
      </section>

      {site.id === "rakuten-travel" ? (
        <section className="mb-8 rounded-2xl border border-amber-200 bg-white p-5 text-sm text-slate-700" aria-labelledby="rakuten-travel-booking-error-title">
          <h2 id="rakuten-travel-booking-error-title" className="font-bold text-slate-900">予約ボタンの後にエラーが出たら</h2>
          <p className="mt-2 leading-6">完了画面が出なくても、予約が成立している場合があります。もう一度予約する前に確認してください。</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 leading-6">
            <li>楽天トラベルの「予約の確認・変更」で、同じ日程・宿泊先の予約がないか見る。</li>
            <li>予約確認メールを確認し、予約一覧の内容と照らし合わせる。</li>
            <li>成立状況を確認できない場合は、再操作を急がず公式ヘルプの案内に従う。</li>
          </ol>
          <a href="https://travel.faq.rakuten.net/detail/000031531" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold text-sky-700 underline underline-offset-2">
            楽天トラベル公式：エラーが発生した時の確認 ↗
          </a>
          <p className="mt-2 text-xs leading-5 text-slate-500">このページの接続結果では、個別の予約が成立したかどうかは判定できません。</p>
        </section>
      ) : null}

      {site.id === "nintendo" && site.officialStatusUrl ? (
        <section className="mb-8 rounded-2xl border border-sky-200 bg-white p-5 text-sm text-slate-700" aria-labelledby="nintendo-maintenance-title">
          <h2 id="nintendo-maintenance-title" className="font-bold text-slate-900">予定されたメンテナンスを確認</h2>
          <p className="mt-2 leading-6">
            オンラインプレイなど特定の機能だけ使えない場合は、障害だけでなく予定されたメンテナンスも確認してください。任天堂の公式ページでは、現在の障害・実施中のメンテナンス・今後の予定を分けて掲載しています。
          </p>
          <a href={site.officialStatusUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold text-sky-700 underline underline-offset-2">
            任天堂のネットワークメンテナンス情報・稼働状況 ↗
          </a>
          <p className="mt-2 text-xs leading-5 text-slate-500">このページの接続結果だけでは、ゲーム内の個別機能や予定の実施状況は判定できません。Pokémon HOMEの告知は別の公式窓口で確認してください。</p>
        </section>
      ) : null}

      {showStatusAd ? <IMobileAd slot="status_mid" /> : null}
      </div>
    </main>
  );
}
