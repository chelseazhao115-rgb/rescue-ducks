/** A static home preview: no game engine, timers, particles, or interactive controls. */
export function AccessCodeBackdrop() {
  return (
    <div className="rescue-access-preview" aria-hidden="true">
      <img className="rescue-access-sky" src="/optimized/homescreen-back.webp" alt="" fetchPriority="high" />
      <div className="rescue-access-horizon" />
      <img className="rescue-access-cottage" src="/optimized/home.webp" alt="" />
      <img className="rescue-access-duck" src="/optimized/duck_2d_pure.webp" alt="" />
      <div className="rescue-access-title">
        <div>Rescue Ducks<span>✨</span></div>
        <p>Light the way home.</p>
      </div>
      <div className="rescue-access-journey">Start Journey</div>
    </div>
  );
}
