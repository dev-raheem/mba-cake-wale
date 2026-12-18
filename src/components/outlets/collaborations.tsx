import { Handshake } from "lucide-react";
import { collaborationOutlets } from "@/data/outlets";

export function Collaborations() {
  return (
    <div className="rounded-[2rem] border border-dashed border-gold-300 bg-cream-50/70 p-7 sm:p-9">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">
          <Handshake className="size-4" aria-hidden="true" /> Collaboration Outlets
        </p>
        <p className="mt-3 text-cocoa-600">
          MBA CAKE WALE has grown through {collaborationOutlets.length} collaboration outlets, listed in the order we
          partnered with them.
        </p>
      </div>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {collaborationOutlets.map((outlet) => (
          <li key={outlet.name} className="rounded-2xl bg-white px-5 py-4 shadow-soft ring-1 ring-gold-200/70">
            <p className="text-[11px] font-bold tracking-[0.18em] text-gold-700 uppercase">{outlet.order}</p>
            <p className="mt-1 font-display text-lg leading-snug text-cocoa-900">{outlet.name}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
