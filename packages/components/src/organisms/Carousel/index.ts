export { Carousel } from "./Carousel";
// Each part by its own name too, for a Next.js server file, where `Carousel.AutoPlayToggle` can't be read (ADR-0292).
export { CarouselAutoPlayToggle, CarouselIndicators, CarouselNext, CarouselPrevious } from "./CarouselParts";
export { CarouselSlide } from "./CarouselSlide";
export type {
  CarouselAlign,
  CarouselAutoPlay,
  CarouselAutoPlayOptions,
  CarouselAutoPlayToggleProps,
  CarouselController,
  CarouselControls,
  CarouselEffect,
  CarouselIndicatorsPlacement,
  CarouselIndicatorsProps,
  CarouselLabels,
  CarouselNextProps,
  CarouselPartProps,
  CarouselOrientation,
  CarouselPreviousProps,
  CarouselProps,
  CarouselSize,
  CarouselSlideProps,
} from "./Carousel.types";
