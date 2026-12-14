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
          "relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-gold-200/70 transition duration-500 group-hover:-translate-y-1 group-hover:shadow-lift",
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
            <span className="grid size-32 place-items-center rounded-full border border-gold-400/50 ring-8 ring-gold-500/10">
              <span className="font-display text-5xl text-gold-300 italic">{initials(leader.name)}</span>
            </span>
          </div>
        )}
      </div>
      <h3 className="mt-6 text-xl font-medium sm:text-[1.35rem]">{leader.name}</h3>
      <p className="mt-1 text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">{leader.role}</p>
    </article>
  );
}

export function LeadershipGrid() {
  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {leadership.map((leader) => (
        <li key={leader.name}>
          <LeaderCard leader={leader} />
        </li>
      ))}
    </ul>
  );
}
