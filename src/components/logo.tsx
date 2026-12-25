export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-bold tracking-tight text-tinta ${className}`}>
      <svg viewBox="0 0 32 32" className="size-8 overflow-visible" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#1b54d6" />
        <path d="m9 16.5 5 5 9.5-11" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Gorro de Navidad: solo se ve en temporada (ver src/lib/fiestas.ts). */}
        <g className="gorro" transform="translate(-1 -1) rotate(-14 9 3)">
          <path d="M1 4C3-3 9-8 17-7c3 .4 5 3 5 6-2-2-4-2.5-5-2 .8 2 1 4 1 7Z" fill="#d42a2a" />
          <rect x="-1.5" y="2" width="21" height="5" rx="2.5" fill="#fff" stroke="#cbd5e1" strokeWidth=".7" />
          <circle cx="22" cy="0" r="2.7" fill="#fff" stroke="#cbd5e1" strokeWidth=".7" />
        </g>
      </svg>
      Laburo
    </span>
  );
}
