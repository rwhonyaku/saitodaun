import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/siteMeta";

const guides = {
  jalan: {
    name: "Jalan",
    title: "Jalan not working? Check booking and payment problems in Japan",
    description: "Check whether Jalan's website responds, then distinguish a wider outage from a search, login, booking, or payment failure.",
    website: "https://www.jalan.net",
    notice: "https://www.jalan.net/jalan/doc/howto/maintenance.html",
    noticeLabel: "Jalan maintenance notices",
    support: "https://www.jalan.net/help/",
    supportLabel: "Jalan help",
    symptoms: [
      "If the homepage does not load, compare Wi-Fi and mobile data before assuming Jalan is unavailable to everyone.",
      "If search works but a reservation fails, treat it as a possible booking-specific problem; a homepage check cannot confirm the reservation system.",
      "If payment or final confirmation stalls, check your reservation history and confirmation email before submitting again to avoid a duplicate booking.",
    ],
  },
  ekinet: {
    name: "Ekinet (えきねっと)",
    title: "Ekinet not working? Check train search and booking problems",
    description: "Check whether Ekinet's website responds, then distinguish a wider outage from login, train search, seat booking, or payment errors.",
    website: "https://www.eki-net.com",
    notice: "https://www.jreast.co.jp/press/",
    noticeLabel: "JR East announcements",
    support: "https://secure.okbiz.jp/eki-net/faq/show/1937?site_domain=default",
    supportLabel: "Ekinet support",
    symptoms: [
      "If the homepage does not load, compare Wi-Fi and mobile data. A network-specific failure does not prove a nationwide outage.",
      "If only login, train search, or seat selection fails, the public website may still be reachable while a booking function is impaired.",
      "If payment or final confirmation stalls, check your booking history before retrying so you do not accidentally make a second reservation.",
    ],
  },
} as const;

type GuideId = keyof typeof guides;
type PageProps = { params: Promise<{ id: string }> };

function isGuideId(id: string): id is GuideId {
  return id in guides;
}

export function generateStaticParams() {
  return Object.keys(guides).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  if (!isGuideId(id)) return { robots: { index: false, follow: false } };
  const guide = guides[id];
  const path = `/en/status/sites/${id}`;
  return {
    title: { absolute: `${guide.title} | SiteDown` },
    description: guide.description,
    alternates: { canonical: path, languages: { "en-US": path, "ja-JP": `/status/sites/${id}` } },
    openGraph: { title: guide.title, description: guide.description, url: `${SITE.origin}${path}`, locale: "en_US", type: "article" },
  };
}

export default async function EnglishServiceGuide({ params }: PageProps) {
  const { id } = await params;
  if (!isGuideId(id)) notFound();
  const guide = guides[id];
  return (
    <main lang="en" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-12">
      <nav className="text-sm text-slate-600" aria-label="Breadcrumb"><Link href="/en" className="underline underline-offset-2">English checker</Link> / {guide.name}</nav>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{guide.title}</h1>
      <p className="mt-4 text-base leading-7 text-slate-700">A working homepage does not confirm that login or booking works. Use the Japanese status page for the site&apos;s external response, then check the affected step and official information.</p>
      <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
        <Link href={`/status/sites/${id}`} className="rounded-xl bg-sky-700 px-4 py-3 text-white">Check website response (Japanese) →</Link>
        <a href={guide.website} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sky-700">Open {guide.name} ↗</a>
      </div>
      <section className="mt-9 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="triage-heading">
        <h2 id="triage-heading" className="text-xl font-bold text-slate-950">Which part is failing?</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-700">{guide.symptoms.map((symptom) => <li key={symptom}>{symptom}</li>)}</ol>
      </section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-xl font-bold text-slate-950">Official sources</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">The website check is only one external test. Confirm maintenance or account-specific errors with the service itself.</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <a href={guide.notice} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">{guide.noticeLabel} ↗</a>
          <a href={guide.support} target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">{guide.supportLabel} ↗</a>
        </div>
      </section>
    </main>
  );
}
