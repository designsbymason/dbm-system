export { Card } from "./Card";
// Each part by its own name too, for a Next.js server file, where `Card.Body` can't be read (ADR-0292).
export { CardBody, CardFooter, CardHeader, CardMedia } from "./Card";
export type {
  CardBodyProps,
  CardFooterAlign,
  CardFooterProps,
  CardHeaderProps,
  CardMediaPosition,
  CardMediaProps,
  CardOrientation,
  CardProps,
  CardSize,
  CardTone,
  CardVariant,
} from "./Card.types";
