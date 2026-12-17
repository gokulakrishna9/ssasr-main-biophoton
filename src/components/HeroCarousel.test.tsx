import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../theme/theme";
import type { HeroSlide } from "../data/types";

type Listener = () => void;

const mocks = vi.hoisted(() => {
  const state = {
    index: 0,
    count: 0,
    listeners: {} as Record<string, Set<() => void>>,
  };
  const emit = (evt: string) => state.listeners[evt]?.forEach((l) => l());
  const go = (i: number) => {
    state.index = state.count > 0 ? ((i % state.count) + state.count) % state.count : 0;
    emit("select");
  };
  const api = {
    scrollPrev: vi.fn(() => go(state.index - 1)),
    scrollNext: vi.fn(() => go(state.index + 1)),
    scrollTo: vi.fn((i: number) => go(i)),
    selectedScrollSnap: vi.fn(() => state.index),
    on: vi.fn((evt: string, cb: () => void) => {
      (state.listeners[evt] ??= new Set()).add(cb);
      return api;
    }),
    off: vi.fn((evt: string, cb: () => void) => {
      state.listeners[evt]?.delete(cb);
      return api;
    }),
    destroy: vi.fn(),
  };
  return { state, api, useEmbla: vi.fn(), autoplay: vi.fn(() => ({ name: "autoplay" })) };
});

vi.mock("embla-carousel-react", () => ({
  default: (...args: unknown[]) => {
    mocks.useEmbla(...args);
    return [vi.fn(), mocks.api];
  },
}));
vi.mock("embla-carousel-autoplay", () => ({ default: mocks.autoplay }));

import HeroCarousel, { stepIndex } from "./HeroCarousel";

const slides: HeroSlide[] = [
  { id: "a", imageSrc: "/a.png", alt: "Slide A", headline: "Headline A", caption: "Caption A" },
  { id: "b", imageSrc: "/b.png", alt: "Slide B", headline: "Headline B", caption: "Caption B" },
  { id: "c", imageSrc: "/c.png", alt: "Slide C", headline: "Headline C", caption: "Caption C" },
] as unknown as HeroSlide[];

function renderCarousel(list: HeroSlide[]) {
  mocks.state.count = list.length;
  return render(
    <ThemeProvider theme={theme}>
      <HeroCarousel slides={list} />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  mocks.state.index = 0;
  mocks.state.listeners = {};
  Object.values(mocks.api).forEach((f) => (f as ReturnType<typeof vi.fn>).mockClear());
  mocks.useEmbla.mockClear();
  mocks.autoplay.mockClear();
});

describe("HeroCarousel (Embla)", () => {
  it("renders no image and no controls for an empty slides array", () => {
    const { container } = renderCarousel([]);
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.queryByLabelText("Next slide")).toBeNull();
    expect(screen.queryByLabelText("Previous slide")).toBeNull();
  });

  it("renders a single slide without controls, with drag disabled and no autoplay", () => {
    renderCarousel([slides[0]]);
    expect(screen.getByAltText("Slide A")).toBeTruthy();
    expect(screen.queryByLabelText("Next slide")).toBeNull();
    expect(screen.queryByLabelText("Previous slide")).toBeNull();
    expect(screen.queryByLabelText("Go to slide 1")).toBeNull();
    expect(mocks.useEmbla.mock.calls[0][0]).toMatchObject({ loop: true, watchDrag: false });
    expect(mocks.autoplay).not.toHaveBeenCalled();
  });

  it("renders every slide image with its alt text and configures looping autoplay", () => {
    renderCarousel(slides);
    for (const s of slides) expect(screen.getByAltText(s.alt)).toBeTruthy();
    expect(mocks.useEmbla.mock.calls[0][0]).toMatchObject({ loop: true, watchDrag: true });
    expect(mocks.autoplay).toHaveBeenCalledWith(
      expect.objectContaining({ delay: 5000, stopOnMouseEnter: true, stopOnFocusIn: true }),
    );
  });

  it("renders one bullet per slide and marks the first as current", () => {
    renderCarousel(slides);
    const bullets = slides.map((_, i) => screen.getByLabelText(`Go to slide ${i + 1}`));
    expect(bullets[0].getAttribute("aria-current")).toBe("true");
    expect(bullets[1].getAttribute("aria-current")).toBeNull();
  });

  it("calls scrollNext and wraps to the first slide at the end", () => {
    renderCarousel(slides);
    const next = screen.getByLabelText("Next slide");
    fireEvent.click(next);
    expect(mocks.api.scrollNext).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Go to slide 2").getAttribute("aria-current")).toBe("true");
    fireEvent.click(next);
    fireEvent.click(next);
    expect(mocks.api.scrollNext).toHaveBeenCalledTimes(3);
    expect(screen.getByLabelText("Go to slide 1").getAttribute("aria-current")).toBe("true");
  });

  it("calls scrollPrev and wraps to the last slide from the first", () => {
    renderCarousel(slides);
    fireEvent.click(screen.getByLabelText("Previous slide"));
    expect(mocks.api.scrollPrev).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Go to slide 3").getAttribute("aria-current")).toBe("true");
  });

  it("calls scrollTo with the bullet index and reflects selectedScrollSnap", () => {
    renderCarousel(slides);
    fireEvent.click(screen.getByLabelText("Go to slide 3"));
    expect(mocks.api.scrollTo).toHaveBeenCalledWith(2);
    expect(screen.getByLabelText("Go to slide 3").getAttribute("aria-current")).toBe("true");
    expect(screen.getByLabelText("Go to slide 1").getAttribute("aria-current")).toBeNull();
  });

  it("updates the current bullet when Embla emits select externally (autoplay/drag)", () => {
    renderCarousel(slides);
    act(() => {
      mocks.state.index = 1;
      mocks.state.listeners["select"]?.forEach((l: Listener) => l());
    });
    expect(screen.getByLabelText("Go to slide 2").getAttribute("aria-current")).toBe("true");
  });

  it("destroys the Embla instance and unsubscribes on unmount", () => {
    const { unmount } = renderCarousel(slides);
    unmount();
    expect(mocks.api.destroy).toHaveBeenCalled();
    expect(mocks.api.off).toHaveBeenCalledWith("select", expect.any(Function));
  });

  it("stepIndex wraps and handles empty lists", () => {
    expect(stepIndex(0, -1, 3)).toBe(2);
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});
