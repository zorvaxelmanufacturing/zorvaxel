import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

export function Wordmark({
  href = "/",
  onClick,
  inverse = false,
  priority = false,
}: {
  href?: string;
  onClick?: () => void;
  inverse?: boolean;
  priority?: boolean;
}) {
  const src = inverse ? "/zorvaxel-logo-inverse.png" : "/zorvaxel-logo.png";

  return (
    <Link
      aria-label={`${SITE.name} — ${SITE.ui.backToHome}`}
      className={`wordmark${inverse ? " wordmark--inverse" : ""}`}
      href={href}
      onClick={onClick}
    >
      <Image
        alt={SITE.name}
        className="wordmark__image"
        height={456}
        priority={priority}
        src={src}
        unoptimized
        width={1975}
      />
    </Link>
  );
}
