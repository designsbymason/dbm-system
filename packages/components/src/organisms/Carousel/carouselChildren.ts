import { Children, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";
import { CarouselAutoPlayToggle, CarouselIndicators, CarouselNext, CarouselPrevious } from "./CarouselParts";
import type { CarouselSlideProps } from "./Carousel.types";
import { isElementOf } from "../../internal/partType";

interface SplitChildren {
  slides: Array<ReactElement<CarouselSlideProps>>;
  previousPart: ReactElement | undefined;
  nextPart: ReactElement | undefined;
  indicatorsPart: ReactElement<{ placement?: string }> | undefined;
  togglePart: ReactElement | undefined;
}

/**
 * Sorts a carousel's children into its slides and the four parts that replace a default control. Every element that is not one of
 * the parts is a slide, so a component of your own that renders a `Carousel.Slide` can be mapped over data; text and other
 * non-elements are not slides.
 */
export function splitChildren(children: ReactNode): SplitChildren {
  const all = Children.toArray(children);
  const isPart = (child: ReactNode) => [CarouselPrevious, CarouselNext, CarouselIndicators, CarouselAutoPlayToggle].some((type) => isElementOf(child, type));
  return {
    slides: all.filter((child): child is ReactElement<CarouselSlideProps> => isValidElement(child) && !isPart(child)),
    previousPart: all.find((child) => isElementOf(child, CarouselPrevious)) as ReactElement | undefined,
    nextPart: all.find((child) => isElementOf(child, CarouselNext)) as ReactElement | undefined,
    indicatorsPart: all.find((child): child is ReactElement<{ placement?: string }> => isElementOf(child, CarouselIndicators)),
    togglePart: all.find((child) => isElementOf(child, CarouselAutoPlayToggle)) as ReactElement | undefined,
  };
}
