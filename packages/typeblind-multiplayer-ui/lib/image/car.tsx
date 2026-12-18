import { type ClassName } from "@typeblind/widget";
import { clsx } from "clsx";
import { memo } from "react";
import blueCar from "../../assets/car-blue.png";
import greenCar from "../../assets/car-green.png";
import redCar from "../../assets/car-red.png";
import violetCar from "../../assets/car-violet.png";
import * as styles from "./car.module.less";

/**
 * The liveries a racer can be given, in the order they are handed out.
 *
 * A room holds five cars, so five liveries would give every racer on a full
 * grid a colour of their own; with four, the fifth car repeats the first.
 * Adding one is a matter of dropping the artwork in and extending this list.
 */
const cars: readonly { readonly src: string; readonly color: string }[] = [
  { src: redCar, color: "red" },
  { src: blueCar, color: "blue" },
  { src: greenCar, color: "green" },
  { src: violetCar, color: "violet" },
];

export type CarImageProps = {
  className?: ClassName;
  width?: number;
  height?: number;
  /** The player id; used to pick a stable per-driver livery. */
  seed: number;
};

/**
 * Picks a livery from the player id.
 *
 * Deliberately keyed on the id rather than on the lane the racer happens to
 * occupy: lanes are re-sorted as players join, finish and leave, and a car that
 * changed colour mid-race would be worse than two cars sharing one.
 */
function livery(seed: number) {
  return cars[Math.abs(Math.trunc(seed)) % cars.length];
}

/** The multiplayer race car, in the driver's livery. */
export const CarImage = memo(function CarImage({
  className,
  seed,
}: CarImageProps) {
  const { src, color } = livery(seed);
  return (
    <img
      className={clsx(styles.car, className)}
      src={src}
      alt=""
      // The lane already names the racer, so the car is decoration rather than
      // information — described on hover, not announced.
      title={`${color} racing car`}
    />
  );
});
