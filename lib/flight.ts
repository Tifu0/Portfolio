/**
 * Choosing a card of the cover does not scroll past everything in between: the
 * card itself grows into the picture of its section. Browsers without view
 * transitions keep the smooth scroll.
 */
export function mountFlight(jump: (target: HTMLElement) => void) {
  const cards = [...document.querySelectorAll<HTMLAnchorElement>('header a[data-piece^="tile"]')];

  const fly = (event: MouseEvent) => {
    const card = event.currentTarget as HTMLAnchorElement;
    const section = document.querySelector<HTMLElement>(card.hash);
    const picture = section?.querySelector<HTMLElement>('[data-block="picture"]');
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (!section || !picture || opensElsewhere || !document.startViewTransition) return;
    event.preventDefault();
    // Lenis also listens to the links.
    event.stopPropagation();

    card.style.viewTransitionName = "flight";
    const transition = document.startViewTransition(() => {
      card.style.removeProperty("view-transition-name");
      // The picture arrives with the card, so its crew has nothing left to place.
      delete picture.dataset.waiting;
      picture.style.viewTransitionName = "flight";
      // The construction turns this off, and here Back has to return to the cover.
      history.scrollRestoration = "auto";
      location.hash = card.hash;
      jump(section);
    });
    // Resizing the window or a second click can cancel it, and the page is already there.
    transition.ready.catch(() => {});
    void transition.finished.finally(() => picture.style.removeProperty("view-transition-name"));
  };

  cards.forEach((card) => card.addEventListener("click", fly));
  return () => cards.forEach((card) => card.removeEventListener("click", fly));
}
