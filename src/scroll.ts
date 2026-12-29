// True when the panel was removed because the menu closed, not because you left the plugin
let keepPlace = false;

/** Puts the panel at the top when it's opened from the plugin list, and holds it
 *  there while it settles. Reopening the menu, or `skip`, leaves it alone. */
export function holdPanelAtTop(from: Element | null, skip = false): () => void {
  const parents: HTMLElement[] = [];
  for (let el = from?.parentElement; el; el = el.parentElement) parents.push(el);
  // Decky's wrapper around a plugin's panel: it stays when only the menu closes
  const wrapper = parents.find((el) => el.style.paddingTop === "16px");
  const remember = () => {
    setTimeout(() => (keepPlace = !!wrapper?.isConnected));
  };
  if (skip || keepPlace) return remember;
  const toTop = () => parents.forEach((el) => { if (el.scrollTop > 0) el.scrollTop = 0; });
  const stop = () => parents.forEach((el) => el.removeEventListener("scroll", toTop));
  toTop();
  parents.forEach((el) => el.addEventListener("scroll", toTop));
  const timers = [50, 150, 350].map((ms) => setTimeout(toTop, ms));
  timers.push(setTimeout(stop, 400));
  return () => {
    timers.forEach(clearTimeout);
    stop();
    remember();
  };
}
