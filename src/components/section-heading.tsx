import type { ReactNode } from "react";

export function SectionHeading({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Tag
      className={`font-display text-3xl font-normal tracking-[0.02em] text-ink sm:text-4xl ${className}`}
    >
      {children}
    </Tag>
  );
}
