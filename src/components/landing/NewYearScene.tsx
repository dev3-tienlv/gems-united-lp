import { HeroInteractiveVisual } from "./HeroInteractiveVisual";

export function NewYearScene() {
  return (
    <div className="ny-scene" aria-hidden="true">
      <div className="ny-emblem">
        <HeroInteractiveVisual />
      </div>
      <div className="ny-breeze">
        {Array.from({ length: 7 }, (_, index) => <i key={index} />)}
      </div>
    </div>
  );
}
