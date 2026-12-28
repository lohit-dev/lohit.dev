// Class lists used in more than one place.
const base =
  'inline-flex min-h-11 items-center justify-center rounded-lg border px-4.5 text-[14px] leading-none font-medium no-underline ' +
  '[transition:color_0.2s,border-color_0.2s,background_0.2s_var(--ease),transform_0.2s_var(--ease)] ' +
  'hover:[transform:translateY(-2px)] active:[transform:scale(0.96)]';

export const button = base + ' border-line hover:bg-card';
export const primaryButton = base + ' border-ink bg-ink text-page';
export const buttonRow = 'flex flex-wrap items-center gap-2';

// A small link with an arrow, for places off this site.
export const extLink =
  'inline-flex min-h-8 items-center gap-[5px] text-[13px] text-muted no-underline [transition:color_0.2s] hover:text-accent ' +
  "after:text-[11px] after:[transition:transform_0.2s_var(--ease)] after:content-['↗︎'] " +
  'hover:after:[transform:translate(2px,-2px)]';

export const badge = 'rounded-lg border border-line px-[11px] py-[3px] text-[12px] font-medium whitespace-nowrap';
export const muted = 'text-muted';
export const overlay = 'fixed inset-0 z-40 grid place-items-center p-4';
export const scrim = 'absolute inset-0 bg-[rgba(0,0,0,0.6)]';
