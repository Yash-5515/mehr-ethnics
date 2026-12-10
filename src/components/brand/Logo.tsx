import Link from "next/link";

export function Logo({
  size = "md",
  tone = "dark",
  asLink = true,
}: {
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
  asLink?: boolean;
}) {
  const color = tone === "light" ? "#F5F0E7" : "#292724";
  const accent = tone === "light" ? "#D9C4A5" : "#A27B50";
  const scale =
    size === "lg"
      ? { main: "text-[34px] md:text-[46px]", sub: "text-[8px] md:text-[9px]", gap: "gap-1.5" }
      : size === "sm"
        ? { main: "text-[20px]", sub: "text-[6.5px]", gap: "gap-0.5" }
        : { main: "text-[24px] md:text-[26px]", sub: "text-[7.5px]", gap: "gap-1" };

  const inner = (
    <span className={`inline-flex flex-col items-center ${scale.gap} leading-none`}>
      <span
        className={`font-serif ${scale.main} tracking-[0.3em] pl-[0.3em]`}
        style={{ color }}
      >
        MEHR
      </span>
      <span className="flex items-center gap-2">
        <span className="h-px w-3" style={{ background: accent }} />
        <span
          className={`${scale.sub} uppercase tracking-[0.5em] pl-[0.5em] font-medium`}
          style={{ color: accent }}
        >
          ETHNICS
        </span>
        <span className="h-px w-3" style={{ background: accent }} />
      </span>
    </span>
  );

  if (!asLink) return inner;
  return (
    <Link href="/" aria-label="Mehr Ethnics — home" data-cursor="open">
      {inner}
    </Link>
  );
}
