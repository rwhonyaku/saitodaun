"use client";

type Tool = "dns-lookup" | "ip-check";

export default function BenriDeskLink({ tool }: { tool: Tool }) {
  const href = `https://benri-desk.com/tools/${tool}`;

  function trackClick() {
    window.gtag?.("event", "benri_desk_click", {
      source_path: window.location.pathname,
      benri_tool: tool,
      link_domain: "benri-desk.com",
      link_url: href,
    });
  }

  return (
    <a
      href={href}
      className="underline hover:no-underline"
      onClick={trackClick}
      onAuxClick={(event) => {
        if (event.button === 1) trackClick();
      }}
    >
      {tool === "dns-lookup" ? "DNSレコード確認" : "IPアドレス確認"}（Benri Desk）
    </a>
  );
}
