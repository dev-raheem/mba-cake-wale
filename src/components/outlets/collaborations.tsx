import { Handshake } from "lucide-react";
import { collaborationOutlets } from "@/data/outlets";

export function Collaborations() {
  return (
    <div className="rounded-[2rem] border border-dashed border-gold-300 bg-cream-50/70 p-7 sm:p-9">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">
            <Handshake className="size-4" aria-hidden="true" /> Collaboration Outlets
          </p>
          <p className="mt-3 text-cocoa-600">
            Within a year of opening, MBA CAKE WALE grew through partnerships with these collaborative outlets.
          </p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {collaborationOutlets.map((outlet) => (
            <li
              key={outlet.name}
              className="rounded-full bg-white px-5 py-3 font-display text-lg text-cocoa-900 shadow-soft ring-1 ring-gold-200/70"
            >
              {outlet.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
