import type { gsap } from "gsap";
import type { Content } from "@/content/types";
import { setBackground } from "@/lib/background";
import { acceptMotion, motionAllowed } from "@/lib/motion";
import { clearBlend, readSilk } from "@/lib/palette";
import { getTheme, setTheme, type Theme } from "@/lib/theme";
import { build, SENT_AT } from "./build";
import { restartCrews } from "./crews";
import { restyle } from "./restyle";
import { Stage, type StageElements } from "./stage";

const FONTS = ["--font-funnel-display", "--font-funnel-sans", "--font-sora", "--font-anybody", "--font-reem-kufi"];
const FONT_TIMEOUT = 1500;

/** The agents measure the page as they work, so its fonts must be ready. */
async function loadFonts() {
  const styles = getComputedStyle(document.documentElement);
  const loads = FONTS.map((name) => document.fonts.load(`700 40px ${styles.getPropertyValue(name)}`));
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT));
  await Promise.race([Promise.allSettled(loads), timeout]);
}

type State = "done" | "loading" | "building" | "restyling";

/** Decides what the swarm does. The mark `data-build` on <html> is what CSS reads (see globals.css). */
export class Director {
  private readonly stage: Stage;
  private readonly root = document.documentElement;
  private state: State = "done";
  private timeline?: gsap.core.Timeline;
  private width = innerWidth;

  constructor(
    elements: StageElements,
    content: Content,
    private readonly onBusy: (busy: boolean) => void,
  ) {
    this.stage = new Stage(elements, content);
    elements.hero.addEventListener("focusin", this.handleFocus);
    addEventListener("resize", this.handleResize);
    if (this.root.dataset.build) void this.build();
    else this.finish();
  }

  /** The button next to the prompt: Send, then Skip, then Approve. */
  press() {
    if (this.state !== "building" || !this.timeline) return;
    if (this.timeline.time() < SENT_AT) this.timeline.seek(SENT_AT, false);
    else this.skip();
  }

  again() {
    if (this.state !== "done") return;
    if (!motionAllowed()) acceptMotion();
    scrollTo({ top: 0, behavior: "instant" });
    restartCrews();
    void this.build();
    this.stage.elements.button.focus({ preventScroll: true });
  }

  restyle(theme: Theme) {
    if (this.state !== "done" || theme === getTheme()) return;
    if (!motionAllowed()) {
      setTheme(theme);
      setBackground(readSilk(theme));
      return;
    }
    this.state = "restyling";
    this.onBusy(true);
    restyle(this.stage, theme, () => setTheme(theme), this.finish);
  }

  destroy() {
    const interrupted = this.state === "loading" || this.state === "building";
    this.stage.elements.hero.removeEventListener("focusin", this.handleFocus);
    removeEventListener("resize", this.handleResize);
    this.finish();
    // React can mount the page twice in development. The second one starts over.
    if (interrupted) this.root.dataset.build = "pending";
  }

  private async build() {
    this.state = "loading";
    this.root.dataset.build = "running";
    // The browser would restore the last position and hide the construction.
    history.scrollRestoration = "manual";
    scrollTo({ top: 0, behavior: "instant" });
    await loadFonts();
    if (this.state !== "loading") return;
    this.state = "building";
    this.timeline = build(this.stage, getTheme(), this.finish);
  }

  private skip() {
    const { button, orders } = this.stage.elements;
    const hadFocus = document.activeElement === button;
    this.finish();
    if (hadFocus) orders.querySelector("button")?.focus({ preventScroll: true });
  }

  private finish = () => {
    this.state = "done";
    this.timeline = undefined;
    this.stage.clear();
    clearBlend();
    setBackground(readSilk(getTheme()));
    delete this.root.dataset.build;
    this.onBusy(false);
  };

  /** Someone who moves with the keyboard into a part that is not built yet needs it now. */
  private handleFocus = (event: FocusEvent) => {
    const unfinished = this.state === "loading" || this.state === "building";
    if (unfinished && !this.stage.elements.ask.contains(event.target as Node)) this.finish();
  };

  /** On phones the height changes as the address bar hides, and that is not a new layout. */
  private handleResize = () => {
    if (innerWidth === this.width) return;
    this.width = innerWidth;
    if (this.state !== "done") this.finish();
  };
}
