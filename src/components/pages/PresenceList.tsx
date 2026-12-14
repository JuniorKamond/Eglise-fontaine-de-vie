import { config } from "@/config";

type FlagCode = "CI" | "FR" | "CA" | "GN";

const FLAG_BY_COUNTRY: Record<string, FlagCode> = {
  Abidjan: "CI",
  "Côte d'Ivoire": "CI",
  France: "FR",
  Canada: "CA",
  Guinée: "GN",
};

function CountryFlag({ pays }: { pays: string }) {
  const code = FLAG_BY_COUNTRY[pays];
  if (!code) return null;

  const base = "h-5 w-7 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/25 shadow-sm";

  if (code === "CI") {
    return (
      <svg viewBox="0 0 30 20" className={base} aria-hidden>
        <rect x="0" y="0" width="10" height="20" fill="#F77F00" />
        <rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />
        <rect x="20" y="0" width="10" height="20" fill="#009E60" />
      </svg>
    );
  }

  if (code === "FR") {
    return (
      <svg viewBox="0 0 30 20" className={base} aria-hidden>
        <rect x="0" y="0" width="10" height="20" fill="#002395" />
        <rect x="10" y="0" width="10" height="20" fill="#FFFFFF" />
        <rect x="20" y="0" width="10" height="20" fill="#ED2939" />
      </svg>
    );
  }

  if (code === "GN") {
    return (
      <svg viewBox="0 0 30 20" className={base} aria-hidden>
        <rect x="0" y="0" width="10" height="20" fill="#CE1126" />
        <rect x="10" y="0" width="10" height="20" fill="#FCD116" />
        <rect x="20" y="0" width="10" height="20" fill="#009460" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 20" className={base} aria-hidden>
      <rect x="0" y="0" width="7" height="20" fill="#D80621" />
      <rect x="7" y="0" width="14" height="20" fill="#FFFFFF" />
      <rect x="21" y="0" width="7" height="20" fill="#D80621" />
      <path
        d="M14 3.5 L15.1 6.3 L17.3 5.7 L16.3 8.6 L18.6 8.2 L17.9 9.5 L19.2 10.3 L16.9 12.1 L17.3 13.3 L14.5 12.9 L14.5 16.5 L13.5 16.5 L13.5 12.9 L10.7 13.3 L11.1 12.1 L8.8 10.3 L10.1 9.5 L9.4 8.2 L11.7 8.6 L10.7 5.7 L12.9 6.3 Z"
        fill="#D80621"
      />
    </svg>
  );
}

/** Siège + annexes du mouvement, en colonnes séparées par des filets */
export function PresenceList() {
  const m = config.mouvement;
  const items = [
    { pays: m.siege.split(",")[0], role: "Siège principal", description: m.siege.split(",").slice(1).join(",").trim() },
    ...m.annexes.map((a) => ({ pays: a.pays, role: "Annexe", description: a.description })),
  ];
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (
        <li key={it.pays} className="border-t border-white/20 py-6">
          <p className="text-meta text-or-pale/80">{it.role}</p>
          <h3 className="mt-2 flex items-center gap-3 font-serif text-[1.9rem] leading-tight text-white">
            <CountryFlag pays={it.pays} />
            <span>{it.pays}</span>
          </h3>
          <p className="mt-3 text-[0.98rem] leading-relaxed text-white/65">{it.description}</p>
        </li>
      ))}
    </ul>
  );
}
