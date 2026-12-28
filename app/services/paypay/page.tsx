import { permanentRedirect } from "next/navigation";

// The former hub only repeated links to the dedicated troubleshooting guide.
export default function PayPayHubPage() {
  permanentRedirect("/services/paypay/not-working");
}
