/**
 * The shared look of the app: change the feel here, not page by page.
 * (PageShell and PageBanner, in components/PageShell.tsx, hold the page-level look.)
 */

/** Glass card. Add padding yourself (`${card} p-4`) or use cardPad. */
export const card =
  'rounded-2xl border border-slate-200/80 bg-white/70 shadow-[0_8px_30px_rgba(2,6,23,0.06)] backdrop-blur';

export const cardPad = `${card} p-5`;

/** Extra hover look for cards that are links. */
export const cardHover = 'transition hover:border-garnet/40 hover:shadow-[0_12px_36px_rgba(2,6,23,0.12)]';

/** Text input, select and textarea. Pass true to show the error border. */
export const fieldClass = (hasError = false) =>
  `mt-1 block w-full rounded-xl border bg-white px-3 py-2.5 text-slate-900 shadow-[inset_0_1px_3px_rgba(2,6,23,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet ${
    hasError ? 'border-red-500' : 'border-slate-300'
  }`;

const pill =
  'rounded-full bg-oxblood font-bold uppercase tracking-wider text-white shadow-[0_6px_16px_rgba(114,2,30,0.25)] transition-colors hover:bg-garnet-deep focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

/** The main action of a card or form. */
export const primaryButton = `${pill} px-4 py-2 text-xs`;

/** Full-width submit button at the bottom of a form. */
export const primaryButtonFull = `${pill} w-full px-4 py-3`;

/** A link that looks like the primary button. */
export const primaryLink = `inline-block ${pill} px-4 py-2 text-sm`;

/** Secondary action. */
export const outlineButton =
  'rounded-full border border-oxblood/40 bg-white/60 px-4 py-[7px] text-xs font-bold uppercase tracking-wider text-oxblood transition-colors hover:bg-oxblood hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-garnet disabled:opacity-60';
