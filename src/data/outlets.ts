/**
 * OUTLETS: addresses as provided by MBA CAKE WALE.
 *
 * `geo`: the outlet's exact map pin (latitude, longitude), as given by
 * MBA CAKE WALE. "Get directions" then leads straight to the pin.
 * `mapsUrl`: the outlet's Google Maps link, used when there is no `geo`.
 * With neither, "Get directions" searches Google Maps for the written address.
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
  geo?: { latitude: number; longitude: number };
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
    mapsUrl: "https://maps.google.com/?q=25.756422,82.692566",
    geo: { latitude: 25.756422, longitude: 82.692566 },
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

/**
 * Online orders for pickup are collected only from this outlet (the
 * second main outlet, Sutahatti Chauraha). Customers can still walk in
 * and buy at any outlet.
 */
export const pickupOutlet: Outlet = mainOutlets.find((outlet) => outlet.id === "sutahatti-chauraha") ?? mainOutlets[0];

export function formatOutletAddress(outlet: Outlet): string {
  return `${outlet.addressLines.join(", ")}, ${outlet.locality}, ${outlet.region} – ${outlet.postalCode}`;
}

/** How the pickup outlet is written on orders and in the WhatsApp message. */
export const pickupOutletText = () => `${pickupOutlet.label}: ${formatOutletAddress(pickupOutlet)}`;

/** "Sutahatti Chauraha", the short name customers know the outlet by. */
export const pickupOutletShortName = pickupOutlet.name.split("·").pop()?.trim() ?? pickupOutlet.label;

export function outletDirectionsUrl(outlet: Outlet): string {
  if (outlet.geo) {
    const { latitude, longitude } = outlet.geo;
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
  }
  if (outlet.mapsUrl) return outlet.mapsUrl;
  const query = `MBA CAKE WALE, ${outlet.addressLines.join(", ")}, ${outlet.locality}, ${outlet.region} ${outlet.postalCode}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}
