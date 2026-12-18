import { type LineList, type TextDisplaySettings } from "@typeblind/textinput";
import {
  type IInputEvent,
  type IKeyboardEvent,
  ModifierState,
  TextEvents,
} from "@typeblind/textinput-events";
import {
  type Focusable,
  useDocumentEvent,
  useHotkeys,
  useWindowEvent,
  type ZoomableProps,
} from "@typeblind/widget";
import {
  type BaseSyntheticEvent,
  type ComponentType,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { FormattedMessage } from "react-intl";
import * as styles from "./TextArea.module.less";
import { TextLines, type TextLineSize } from "./TextLines.tsx";

export function TextArea({
  settings,
  lines,
  wrap,
  size,
  lineTemplate,
  demo,
  moving,
  focusRef,
  onFocus,
  onBlur,
  onKeyDown,
  onKeyUp,
  onInput,
}: {
  readonly settings: TextDisplaySettings;
  readonly lines: LineList;
  readonly wrap?: boolean;
  readonly size?: TextLineSize;
  readonly lineTemplate?: ComponentType<any>;
  readonly demo?: boolean;
  readonly moving?: boolean;
  readonly focusRef?: RefObject<Focusable | null>;
  readonly onFocus?: () => void;
  readonly onBlur?: () => void;
  readonly onKeyDown?: (event: IKeyboardEvent) => void;
  readonly onKeyUp?: (event: IKeyboardEvent) => void;
  readonly onInput?: (event: IInputEvent) => void;
} & ZoomableProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<Focusable>(null);
  useImperativeHandle(focusRef, () => ({
    focus() {
      innerRef.current?.focus();
    },
    blur() {
      innerRef.current?.blur();
    },
  }));
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    // Auto-focus on mount so typing works immediately, without requiring
    // the user to click first.
    innerRef.current?.focus();
  }, []);
  useEffect(() => {
    const element = ref.current;
    if (element != null) {
      setElementCursor(element, !moving && focus ? "none" : "default");
    }
  });
  useWindowEvent("mousemove", () => {
    const element = ref.current;
    if (element != null) {
      setElementCursor(element, "default");
    }
  });
  useHotkeys({
    ["Enter"]: () => {
      innerRef.current?.focus();
    },
  });
  // Typing needs the hidden input to hold the DOM focus — that is what gives us
  // real input events, dead keys, IME composition and the on-screen keyboard on
  // a phone, none of which a document-level key listener can reproduce. The
  // side effect was that a click on any ordinary part of the page moved the
  // focus away and typing silently stopped, with nothing on screen to say that
  // clicking the text or the keyboard was the way back.
  //
  // Cancelling the pointer press is what fixes it: the browser then never moves
  // the focus at all. That matters beyond convenience — the practice screen
  // resets the lesson on blur, so an accidental click used to throw away the
  // line in progress. Now nothing happens.
  //
  // Presses on something genuinely interactive are left alone, so buttons,
  // links and menus keep working and keyboard users can still tab to them.
  //
  // Listening on the bubble phase, not capture: `useDocumentEvent` removes its
  // listener without repeating the options, and a capturing listener can only
  // be removed by a matching capturing removal — it would have outlived the
  // component. Nothing in the app stops a `mousedown` from reaching the
  // document, and the default action is cancellable from either phase.
  useDocumentEvent("mousedown", (event) => {
    if (demo || isInteractive(event.target)) {
      return;
    }
    event.preventDefault();
    innerRef.current?.focus();
  });
  // Coming back to the tab should be enough to carry on typing. Only claimed
  // when nothing else holds the focus, so returning to a page where a button
  // was focused does not yank it away.
  useWindowEvent("focus", () => {
    const active = document.activeElement;
    if (!demo && (active == null || active === document.body)) {
      innerRef.current?.focus();
    }
  });
  const handleFocus = useCallback(() => {
    setFocus(true);
    onFocus?.();
  }, [onFocus]);
  const handleBlur = useCallback(() => {
    setFocus(false);
    onBlur?.();
  }, [onBlur]);
  const handleClick = (event: BaseSyntheticEvent): void => {
    innerRef.current?.focus();
    event.preventDefault();
  };
  return (
    <div ref={ref} className={styles.root} onClick={handleClick}>
      <TextEvents
        focusRef={innerRef}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onInput={onInput}
      />
      <TextLines
        settings={settings}
        lines={lines}
        wrap={wrap}
        size={size}
        lineTemplate={lineTemplate}
        cursor={!demo && focus}
        focus={true}
      />
      {!demo && focus && ModifierState.capsLock && (
        <div className={styles.messageArea}>
          <div className={styles.messageText}>
            <FormattedMessage
              id="t_Caps_Lock_is_on"
              defaultMessage="Caps Lock is turned on"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function setElementCursor(element: HTMLDivElement, cursor: string): void {
  const { style } = element;
  style.cursor = cursor;
}

/**
 * Anything a press is expected to do something with — and therefore anything
 * whose focus we must not take. `closest` walks up from the exact node pressed,
 * so a press on the label or the icon inside a button counts as the button.
 */
const interactiveSelector = [
  "a[href]",
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "summary",
  "details",
  "[contenteditable]",
  "[tabindex]",
  "[role=button]",
  "[role=link]",
  "[role=checkbox]",
  "[role=menuitem]",
  "[role=tab]",
  "[role=textbox]",
].join(",");

function isInteractive(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest(interactiveSelector) != null
  );
}
