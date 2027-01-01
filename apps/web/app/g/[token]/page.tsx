import type { Metadata } from "next";

import GuestConciergeRuntime from "../../../components/GuestConciergeRuntime";
import GuestHousekeepingPolicy from "../../../components/GuestHousekeepingPolicy";
import GuestMarketplace from "../../../components/GuestMarketplace";
import GuestStayReview from "../../../components/GuestStayReview";
import GuestRoomDirections from "../../../components/GuestRoomDirections";
import "../../guest-concierge.css";
import "../../guest-marketplace.css";
import "../../guest-owner-corrections.css";

type GuestOsPageProps = { params: Promise<{ token: string }> };

export const metadata: Metadata = {
  title: { absolute: "MARINA SMART · гостевой кабинет" },
  description: "Личный цифровой сервис гостя на платформе MARINA SMART.",
  alternates: null,
  openGraph: null,
  twitter: null,
  keywords: null,
  robots: { index: false, follow: false, noarchive: true, nosnippet: true },
};

export default async function GuestOsPage({ params }: GuestOsPageProps) {
  const { token } = await params;
  return <>
    <GuestConciergeRuntime token={token} />
    <div className="concierge-page guest-marketplace-host"><GuestHousekeepingPolicy token={token} /></div>
    <div className="concierge-page guest-marketplace-host"><GuestMarketplace token={token} /></div>
    <div className="concierge-page guest-marketplace-host"><GuestStayReview token={token} /></div>
    <div className="concierge-page guest-marketplace-host"><GuestRoomDirections token={token} /></div>
    <style>{`.concierge-page ~ .ai-admin-root{display:none!important}`}</style>
  </>;
}
