/** Joins class names and leaves out the ones that do not apply */
export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

const buttonShape =
  'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors';

export const button = cx(buttonShape, 'bg-brand text-on-brand hover:bg-brand/85');
export const quietButton = cx(
  buttonShape,
  'bg-surface text-ink ring-1 ring-line ring-inset hover:bg-brand-soft',
);
export const link = cx(
  'font-medium text-brand underline decoration-brand/40 underline-offset-3 hover:decoration-brand',
);
export const card = cx('rounded-2xl bg-surface ring-1 ring-line');
export const pageTitle = cx('text-2xl font-bold tracking-tight text-balance sm:text-3xl');
export const sectionTitle = cx('text-lg font-bold tracking-tight');
/** A row of small choices */
export const chip = cx(
  'rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink ring-1 ring-line transition-colors ring-inset hover:bg-brand-soft aria-pressed:bg-brand aria-pressed:text-on-brand aria-pressed:ring-brand',
);
