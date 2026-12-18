/**
 * OUTLETS: addresses as provided by MBA CAKE WALE.
 *
 * `mapsUrl`: paste the outlet's exact Google Maps share link here once it is
 * verified (Google Maps → Share → Copy link). While empty, the "Get directions"
 * button searches Google Maps for the written address instead.
 */

export interface Outlet {
  id: string;
  name: string;
  label: string;
  since: string;
  addressLines: [string, ...string[]];
  locality: string;
  region: string;
  postalCode: string;
  mapsUrl: string;
}

export const mainOutlets: Outlet[] = [
  {
    id: "jesis-chauraha",
    name: "MBA CAKE WALE · Jesis Chauraha",
    label: "First Official Outlet",
    since: "Since 26 June 2023",
    addressLines: ["Jesis Chauraha Road", "Beside Maharaja Titan Showroom"],
    locality: "Jaunpur",
    region: "Uttar Pradesh",
    postalCode: "222001",
    mapsUrl: "",
  },
  {
    id: "sutahatti-chauraha",
    name: "MBA CAKE WALE · Sutahatti Chauraha",
    label: "Second Main Outlet",
    since: "Since 13 April 2025",
    addressLines: ["Jaunpur Junction Road, Sutahatti Chauraha", "Beside HDFC Bank"],
    locality: "Jaunpur",
    region: "Uttar Pradesh",
    postalCode: "222001",
    mapsUrl: "",
  },
];

/**
 * Collaboration outlets, in the order MBA CAKE WALE partnered with them.
 * Add an address or map link only once verified.
 */
export const collaborationOutlets: { order: string; name: string }[] = [
  { order: "1st Collaboration", name: "Purvanchal Food Point & Cafe" },
  { order: "2nd Collaboration", name: "The Cake Gallery" },
  { order: "3rd Collaboration", name: "Cafe & Cake Corner" },
  { order: "4th Collaboration", name: "Mastan Brothers Store" },
];

export function formatOutletAddress(outlet: Outlet): string {
  return `${outlet.addressLines.join(", ")}, ${outlet.locality}, ${outlet.region} – ${outlet.postalCode}`;
}

export function outletDirectionsUrl(outlet: Outlet): string {
  if (outlet.mapsUrl) return outlet.mapsUrl;
  const query = `MBA CAKE WALE, ${outlet.addressLines.join(", ")}, ${outlet.locality}, ${outlet.region} ${outlet.postalCode}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}
