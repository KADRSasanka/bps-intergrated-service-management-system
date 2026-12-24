/* eslint-disable @next/next/no-img-element */

/**
 * The Sabha emblem, shown EXACTLY as supplied (public/brand/bps-logo.png, 504 x 495, transparent).
 * Do not recolour, crop, mask, add a filter or opacity, or run it through next/image (it re-encodes).
 * The artwork has dark outlines, so on dark backgrounds it sits on a Mist disc. The disc is only a
 * background behind the logo; the logo itself is never touched.
 */
export function BrandLogo({
  size = 48,
  decorative = false,
  className = '',
}: {
  size?: number;
  /** true when the Sabha name is written next to it */
  decorative?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-mist ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src="/brand/bps-logo.png"
        width={504}
        height={495}
        alt={decorative ? '' : 'Badulla Pradeshiya Sabha emblem'}
        style={{ width: Math.round(size * 0.82), height: 'auto' }}
      />
    </span>
  );
}
