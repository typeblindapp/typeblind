import { useIntlNumbers } from "@typeblind/intl";
import { type Player, positionName } from "@typeblind/multiplayer-shared";
import { Avatar } from "@typeblind/pages-shared";
import { NameValue, Value } from "@typeblind/widget";
import { clsx } from "clsx";
import { memo, useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { CarImage } from "./image/car.tsx";
import * as styles from "./Lane.module.less";

export const Lane = memo(function Lane({
  player,
  me,
}: {
  player: Player;
  me: Player;
}) {
  const { speed, errors, position, progress } = player;
  const { formatMessage } = useIntl();
  const { formatNumber, formatPercents } = useIntlNumbers();
  const refLane = useRef<HTMLDivElement>(null);
  const refCar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lane = refLane.current;
    const car = refCar.current;
    if (lane != null && car != null) {
      const laneWidth = lane.offsetWidth;
      const carWidth = car.offsetWidth;
      car.style.insetInlineStart = `${(laneWidth - carWidth) * progress}px`;
    }
  }, [progress]);
  return (
    <div
      className={clsx(
        styles.player,
        player.finished && styles.isFinished,
        player.spectator && styles.isSpectator,
        player === me && styles.isMe,
      )}
    >
      {/* Avatar, then the car with the driver's name riding just ahead of it.
          The avatar and the name are placed separately rather than through
          `UserName`, which keeps them glued together. */}
      <Avatar user={player.user} size="medium" className={styles.avatar} />
      {/* Reserves exactly as much room before the track as the name needs, so
          the name of a car still on the starting line is never clipped. The
          name is drawn as generated content from `data-name`, which keeps the
          document holding one copy of it rather than two. */}
      <span
        aria-hidden="true"
        data-name={player.user.name}
        className={clsx(styles.name, styles.nameSpacer)}
      />
      <div ref={refLane} className={styles.lane}>
        <div ref={refCar} className={styles.car}>
          <CarImage className={styles.carImage} seed={player.id} />
          <span
            className={clsx(
              styles.name,
              player.user.id == null && styles.anonymous,
            )}
          >
            {player.user.name}
          </span>
        </div>
        <div className={styles.details}>
          <NameValue
            name={formatMessage({
              id: "multiplayer.track.position.label",
              defaultMessage: "Position",
            })}
            value={
              <Value //
                className={styles.wideValue}
                value={positionName(position)}
              />
            }
          />
          <NameValue
            name={formatMessage({
              id: "multiplayer.track.distance.label",
              defaultMessage: "Progress",
            })}
            value={
              <Value //
                className={styles.wideValue}
                value={formatPercents(progress, 1)}
              />
            }
          />
          <NameValue
            name={formatMessage({
              id: "multiplayer.track.speed.label",
              defaultMessage: "Speed",
            })}
            value={
              <Value //
                className={styles.wideValue}
                value={formatNumber(speed)}
              />
            }
          />
          <NameValue
            name={formatMessage({
              id: "multiplayer.track.errors.label",
              defaultMessage: "Errors",
            })}
            value={
              <Value //
                className={styles.wideValue}
                value={formatNumber(errors)}
              />
            }
          />
        </div>
      </div>
    </div>
  );
});

export const FillerLane = memo(function FillerLane() {
  return <div className={clsx(styles.player, styles.isFiller)} />;
});
