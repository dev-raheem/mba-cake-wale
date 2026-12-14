import { BadgeCheck, ChefHat, Cookie, Handshake, Heart, MapPin, Sparkles, Store, type LucideIcon } from "lucide-react";
import { milestones, type MilestoneIcon } from "@/data/timeline";
import { cn } from "@/components/ui/cn";

const icons: Record<MilestoneIcon, LucideIcon> = {
  kitchen: ChefHat,
  badge: BadgeCheck,
  store: Store,
  handshake: Handshake,
  spark: Sparkles,
  cookie: Cookie,
};

export function Timeline() {
  return (
    <div className="relative">
      {/* the line */}
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-6 w-px bg-gradient-to-b from-gold-300 via-gold-400 to-orange-300 md:left-1/2 md:-translate-x-1/2"
      />
      <ol className="space-y-10 md:space-y-4">
        {milestones.map((milestone, index) => {
          const Icon = icons[milestone.icon];
          const right = index % 2 === 1;
          return (
            <li key={milestone.id} className="relative grid md:grid-cols-2 md:gap-16">
              <span
                aria-hidden="true"
                className="absolute top-1 left-6 z-10 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-cocoa-900 text-gold-300 shadow-gold ring-4 ring-cream-100 md:left-1/2"
              >
                <Icon className="size-5" />
              </span>
              <div className={cn("pl-16 md:pl-0", right ? "md:col-start-2" : "md:text-right")}>
                <p className="font-display text-2xl text-gold-600 italic sm:text-3xl">{milestone.date}</p>
                <div
                  className={cn(
                    "mt-3 rounded-3xl bg-white p-6 text-left shadow-soft ring-1 ring-gold-200/60 transition duration-500 hover:shadow-lift sm:p-7",
                    !right && "md:ml-auto",
                  )}
                >
                  <h3 className="text-xl font-medium sm:text-2xl">{milestone.title}</h3>
                  <p className="mt-3 leading-relaxed text-cocoa-600">{milestone.summary}</p>
                  {milestone.points && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {milestone.points.map((point) => (
                        <li
                          key={point}
                          className="rounded-full bg-cream-100 px-3.5 py-1.5 text-sm font-semibold text-cocoa-800 ring-1 ring-gold-200/70"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                  {milestone.address && (
                    <p className="mt-4 flex items-start gap-2 rounded-2xl bg-cream-50 p-3 text-sm text-cocoa-700">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                      {milestone.address}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        <li className="relative grid md:grid-cols-1">
          <span
            aria-hidden="true"
            className="absolute top-1 left-6 z-10 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-orange-500 text-white ring-4 ring-cream-100 md:left-1/2"
          >
            <Heart className="size-5" />
          </span>
          <div className="pl-16 md:mx-auto md:max-w-md md:pt-16 md:pl-0 md:text-center">
            <p className="font-display text-2xl text-orange-600 italic sm:text-3xl">Today</p>
            <p className="mt-2 leading-relaxed text-cocoa-600">
              The journey continues, one celebration at a time. Thank you, Jaunpur, for making us part of your sweetest
              moments.
            </p>
          </div>
        </li>
      </ol>
    </div>
  );
}
