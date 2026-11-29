import Image from "next/image";

type ArtProps = {
  /** Base name in /public/images, without the -ink / -ivory suffix. */
  name: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Always use the ink variant (dark sections, hero). */
  inkOnly?: boolean;
  className?: string;
};

/**
 * Generated editorial art. Renders an ink and an ivory variant and lets CSS
 * show the one that matches the theme; the hidden one is display:none, so the
 * browser never fetches it (lazy images that aren't rendered don't load).
 * The parent must be position:relative with a size.
 */
export function Art({ name, alt, sizes, priority = false, inkOnly = false, className = "" }: ArtProps) {
  const common = { fill: true, sizes, priority, style: { objectFit: "cover" as const } };
  if (inkOnly) {
    return <Image src={`/images/${name}-ink.webp`} alt={alt} className={className} {...common} />;
  }
  return (
    <>
      <Image src={`/images/${name}-ink.webp`} alt={alt} className={`art-ink ${className}`} {...common} />
      <Image src={`/images/${name}-ivory.webp`} alt={alt} className={`art-ivory ${className}`} {...common} />
    </>
  );
}
