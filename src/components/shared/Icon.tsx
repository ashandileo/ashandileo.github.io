export function Icon({ name, size = 16, className = 'hero-icon' }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <use href={`/assets/icons/heroicons.svg#${name}`} />
    </svg>
  );
}
