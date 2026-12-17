import { useState } from "react";
import { industryAssetUrl } from "../data/assets";

type PhotoProps = { name: string; alt: string; eager?: boolean };

export function Photo({ name, alt, eager = false }: PhotoProps) {
  const [failed, setFailed] = useState(false);

  return failed ? (
    <div className="grid h-full min-h-32 w-full place-items-center bg-[#1c3042] p-5 text-center text-sm text-white">
      Industry photo unavailable
    </div>
  ) : (
    <img
      src={industryAssetUrl(`${name}.jpg`)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
