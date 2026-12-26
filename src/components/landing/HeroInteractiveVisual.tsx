import { Interactive3DVisual } from "@/components/effects/Interactive3DVisual";

export function HeroInteractiveVisual() {
  return (
    <Interactive3DVisual
      src="/new-year/gems-3d.webp"
      alt="GEMS United 3D logo"
      width={960}
      height={970}
      sizes="(max-width: 1023px) 54vw, (max-width: 1440px) 32vw, 460px"
      containerClassName="aspect-square w-full"
      imageClassName="drop-shadow-[0_16px_24px_#090c2999]"
      priority
    />
  );
}
