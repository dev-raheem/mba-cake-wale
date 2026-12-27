import Image from "next/image";
import { leadership, type Leader } from "@/data/leadership";
import { cn } from "@/components/ui/cn";

function initials(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

function LeaderCard({ leader }: { leader: Leader }) {
  return (
    <article className="group text-center">
      <div
        className={cn(
          "relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-2xl shadow-soft sm:rounded-[1.75rem] ring-1 ring-gold-200/70 transition duration-500 group-hover:-translate-y-1 group-hover:shadow-lift",
          !leader.photo && "bg-cocoa-900",
        )}
      >
        {leader.photo ? (
          <>
            <Image
              src={leader.photo}
              alt={`${leader.name}, ${leader.role} of MBA CAKE WALE`}
              fill
              sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
              style={{ objectPosition: leader.photoPosition ?? "50% 20%" }}
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-cocoa-950/50 to-transparent" />
          </>
        ) : (
          <div className="bg-pinstripe absolute inset-0 grid place-items-center" role="img" aria-label={`${leader.name} monogram`}>
            <span className="grid size-20 place-items-center rounded-full border border-gold-400/50 ring-8 ring-gold-500/10 sm:size-32">
              <span className="font-display text-3xl text-gold-300 italic sm:text-5xl">{initials(leader.name)}</span>
            </span>
          </div>
        )}
      </div>
      <h3 className="mt-4 text-base leading-snug font-medium sm:mt-6 sm:text-xl lg:text-[1.35rem]">
        {leader.url ? (
          <a href={leader.url} target="_blank" rel="noopener" className="hover:text-gold-700">
            {leader.name}
          </a>
        ) : (
          leader.name
        )}
      </h3>
      <p className="mt-1 text-[10px] leading-snug font-bold tracking-[0.14em] text-gold-700 uppercase sm:text-xs sm:tracking-[0.22em]">{leader.role}</p>
      {leader.detail && <p className="mt-1.5 text-xs leading-snug text-cocoa-500 sm:text-sm">{leader.detail}</p>}
    </article>
  );
}

export function LeadershipGrid() {
  return (
    // Flex rather than grid, so a last row with fewer people sits centred.
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
      {leadership.map((leader) => (
        <li key={leader.name} className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(20%-1.2rem)]">
          <LeaderCard leader={leader} />
        </li>
      ))}
    </ul>
  );
}
