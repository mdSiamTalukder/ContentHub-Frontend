import { useState } from "react";
import { getInitials } from "../../utils/format";
import { cx } from "../../utils/cx";

type Tone = "brand" | "light";

interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: "sm" | "md" | "lg";
  tone?: Tone;
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-xs",
  lg: "h-20 w-20 text-2xl",
};

const toneClasses: Record<Tone, string> = {
  brand: "border-brand/20 bg-brand/10 text-brand",
  light: "border-white/25 bg-white/15 text-white",
};

export default function Avatar({
  name,
  src,
  size = "md",
  tone = "brand",
  className,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setFailed(false);
  }

  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border font-semibold",
        sizeClasses[size],
        toneClasses[tone],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src as string}
          alt={name ? name : "Avatar"}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
