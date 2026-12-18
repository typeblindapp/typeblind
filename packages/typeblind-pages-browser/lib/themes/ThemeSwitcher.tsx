import {
  mdiArrowCollapseAll,
  mdiArrowExpandAll,
  mdiFormatFont,
  mdiThemeLightDark,
} from "@mdi/js";
import { COLORS, FONTS, useTheme } from "@typeblind/themes";
import {
  Dialog,
  ensureVisible,
  Icon,
  IconButton,
  type OptionListOption,
  Popover,
} from "@typeblind/widget";
import { clsx } from "clsx";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { defineMessage, useIntl } from "react-intl";
import * as styles from "./ThemeSwitcher.module.less";

const LazyThemeDesigner = lazy(() => import("./LazyThemeDesigner.tsx"));

export function ThemeSwitcher() {
  const { color, font, switchColor, switchFont } = useTheme();
  const [open, setOpen] = useState(null as "color" | "font" | null);
  const [design, setDesign] = useState(false);
  return (
    <div className={styles.root}>
      {design && (
        <Dialog
          onClose={() => {
            setDesign(false);
          }}
        >
          <Suspense>
            <LazyThemeDesigner />
          </Suspense>
        </Dialog>
      )}
      <Popover
        open={open === "color"}
        anchor={
          <IconButton
            icon={<Icon shape={mdiThemeLightDark} />}
            onClick={() => {
              setOpen(open === "color" ? null : "color");
            }}
          />
        }
        offset={10}
      >
        <ColorMenu
          selectedId={color}
          onSelect={(id) => {
            setOpen(null);
            switchColor(id);
            if (id === "custom") {
              setDesign(true);
            }
          }}
        />
      </Popover>
      <Popover
        open={open === "font"}
        anchor={
          <IconButton
            icon={<Icon shape={mdiFormatFont} />}
            onClick={() => {
              setOpen(open === "font" ? null : "font");
            }}
          />
        }
        offset={10}
      >
        <FontMenu
          selectedId={font}
          onSelect={(id) => {
            setOpen(null);
            switchFont(id);
          }}
        />
      </Popover>
      <FullscreenButton />
    </div>
  );
}

function FullscreenButton() {
  const { formatMessage } = useIntl();
  const theme = useTheme();
  switch (theme.fullscreenState) {
    case true:
      return (
        <IconButton
          icon={<Icon shape={mdiArrowCollapseAll} />}
          title={formatMessage(
            defineMessage({
              id: "t_theme_Exit_fullscreen_",
              defaultMessage: "Leave full screen.",
            }),
          )}
          onClick={() => {
            theme.toggleFullscreen();
          }}
        />
      );
    case false:
      return (
        <IconButton
          icon={<Icon shape={mdiArrowExpandAll} />}
          title={formatMessage(
            defineMessage({
              id: "t_theme_Enter_fullscreen_",
              defaultMessage: "Switch to full screen.",
            }),
          )}
          onClick={() => {
            theme.toggleFullscreen();
          }}
        />
      );
    default:
      return <IconButton icon={<Icon shape={mdiArrowExpandAll} />} />;
  }
}

function ColorMenu({
  selectedId,
  onSelect,
}: {
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
}) {
  const options = [...COLORS].map(({ id, name }) => ({ value: id, name }));
  const selected = options.find(({ value }) => value === selectedId);

  // Color swatch previews for each theme id
  const swatchMap: Record<string, { bg: string; accent: string }> = {
    "apple-light": { bg: "#f4f2ec", accent: "#6b4dff" },
    "apple-dark": { bg: "#12131a", accent: "#a8ff3e" },
    "system": { bg: "#e8e8e8", accent: "#666666" },
    "light": { bg: "#ffffff", accent: "#4169e1" },
    "dark": { bg: "#1e1e1e", accent: "#6090c8" },
    "gray": { bg: "#c8c8c8", accent: "#404040" },
    "yellow": { bg: "#fef9c3", accent: "#b45309" },
    "garden": { bg: "#dcfce7", accent: "#15803d" },
    "coffee": { bg: "#d4a574", accent: "#6b3a2a" },
    "chocolate": { bg: "#3d2b1f", accent: "#c8986c" },
    "honey": { bg: "#fcd34d", accent: "#92400e" },
    "custom": { bg: "linear-gradient(135deg,#f87171,#60a5fa)", accent: "" },
  };

  return (
    <ul role="menu" className={styles.menu}>
      {options.map((option, index) => {
        const swatch = swatchMap[option.value];
        const isTypeblind =
          option.value === "apple-light" || option.value === "apple-dark";
        return (
          <li
            key={index}
            role="menuitem"
            className={clsx(
              styles.item,
              option === (selected ?? options[0]) && styles.item_selected,
              isTypeblind && styles.item_featured,
            )}
            onClick={(event) => {
              event.preventDefault();
              onSelect(option.value);
            }}
          >
            {swatch && (
              <span
                className={styles.swatch}
                style={{
                  background: swatch.bg,
                  boxShadow: swatch.accent
                    ? `inset 0 0 0 2px ${swatch.accent}`
                    : undefined,
                }}
              />
            )}
            <span className={styles.itemLabel}>{option.name}</span>
          </li>
        );
      })}
    </ul>
  );
}

function FontMenu({
  selectedId,
  onSelect,
}: {
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
}) {
  const options = [...FONTS].map(({ id, name }) => ({ value: id, name }));
  const selected = options.find(({ value }) => value === selectedId);
  return (
    <Menu
      options={options}
      selectedOption={selected ?? options[0]}
      onSelect={({ value }) => {
        onSelect(value);
      }}
    />
  );
}

function Menu({
  options,
  selectedOption,
  onSelect,
}: {
  readonly options: readonly OptionListOption[];
  readonly selectedOption: OptionListOption;
  readonly onSelect: (value: OptionListOption) => void;
}) {
  const list = useRef(null);
  const item = useRef(null);
  useEffect(() => {
    ensureVisible(list.current, item.current);
  });
  return (
    <ul ref={list} role="menu" className={styles.menu}>
      {options.map((option, index) => (
        <li
          key={index}
          ref={option === selectedOption ? item : null}
          role="menuitem"
          className={clsx(
            styles.item,
            option === selectedOption && styles.item_selected,
          )}
          onClick={(event) => {
            event.preventDefault();
            onSelect(option);
          }}
        >
          {option.name}
        </li>
      ))}
    </ul>
  );
}
