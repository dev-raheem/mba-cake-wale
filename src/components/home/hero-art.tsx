import { ArtScene, type SceneItem } from "@/components/product/product-art";

/** Hand-drawn hero scene: a rose-and-gold two-tier cake, a rasmalai cake and cookies. */
const items: SceneItem[] = [
  {
    // two-tier ivory cake with roses, gold bands and a chocolate drip
    spec: { kind: "tiered", base: "#FBF3E4", accent: "#B3122E", layer: "#3B1F12", topping: "flowers", background: "cream" },
    x: 270,
    y: 64,
    scale: 1.4,
  },
  {
    // rasmalai cake on a gold board
    spec: { kind: "mithai", base: "#F6E7C1", layer: "#FFF6E0", accent: "#E3A21A", topping: "saffron", background: "saffron" },
    x: 52,
    y: 214,
    scale: 1.16,
  },
  {
    // brass plate of pistachio cookies
    spec: { kind: "cookies", base: "#E8BE7E", accent: "#7FA650", topping: "nuts", background: "saffron" },
    x: 452,
    y: 362,
    scale: 0.72,
  },
];

export function HeroArt({ className }: { className?: string }) {
  return (
    <ArtScene
      items={items}
      width={800}
      height={600}
      tableY={408}
      background="gold"
      seed="hero-scene"
      className={className}
      title="Illustration of a two-tier rose cake, a rasmalai cake and a plate of cookies"
    >
      {/* orange silk cloth with gold border */}
      <defs>
        <linearGradient id="hero-silk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f08a4b" />
          <stop offset="0.5" stopColor="#e07436" />
          <stop offset="1" stopColor="#b9531b" />
        </linearGradient>
      </defs>
      <path d="M-10 548 C 170 512 360 596 560 548 C 660 524 742 560 810 536 L810 610 L-10 610 Z" fill="url(#hero-silk)" />
      <path d="M-10 548 C 170 512 360 596 560 548 C 660 524 742 560 810 536" fill="none" stroke="#e2c475" strokeWidth={4} />
      <path d="M-10 562 C 170 526 360 610 560 562 C 660 538 742 574 810 550" fill="none" stroke="#f3dc8c" strokeWidth={1.4} strokeDasharray="2 6" />
      <path d="M120 580 C 220 560 300 600 420 584" fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={6} strokeLinecap="round" />
    </ArtScene>
  );
}
