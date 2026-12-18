import { test } from "node:test";
import { act, render } from "@testing-library/react";
import { equal } from "rich-assert";
import { toast, Toaster } from "./Toaster.tsx";

test("close on timeout", async (ctx) => {
  // Arrange.

  ctx.mock.timers.enable({ apis: ["setTimeout"] });

  const r = render(<Toaster />);
  toast(<div data-toast={1}>Message 1</div>, {
    autoClose: 1000,
    pauseOnHover: false,
    closeOnClick: false,
  });
  toast(<div data-toast={2}>Message 2</div>, {
    autoClose: 1000,
    pauseOnHover: false,
    closeOnClick: false,
  });
  await act(async () => {});

  // Assert.

  equal(r.container.textContent, "Message 2Message 1");

  // Act.

  act(() => {
    ctx.mock.timers.runAll();
  });
  await act(async () => {});

  // Assert.

  equal(document.body.textContent, "");

  // Cleanup.

  r.unmount();
});

test("typing clears the backdrop but keeps the award", async (ctx) => {
  // Arrange.

  ctx.mock.timers.enable({ apis: ["setTimeout", "Date"] });

  const hasBackdrop = (r: { container: HTMLElement }) =>
    r.container.querySelector("[aria-hidden='true']") != null;

  const r = render(<Toaster />);
  toast(<div data-toast={1}>Award</div>, {
    autoClose: 4000,
    pauseOnHover: false,
    closeOnClick: true,
    backdrop: true,
  });
  await act(async () => {});

  // Assert.

  equal(r.container.textContent, "Award");
  equal(hasBackdrop(r), true);

  // Act. A keystroke in the first moments is a leftover from the lesson that
  // just ended, and must not take the blur away before it is even seen.

  act(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
  });
  await act(async () => {});

  // Assert.

  equal(hasBackdrop(r), true);

  // Act.

  act(() => {
    ctx.mock.timers.tick(500);
  });
  act(() => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "a" }));
  });
  await act(async () => {});

  // Assert. The page comes back into focus for the learner who is already
  // typing — but the award they just earned is still there to be seen.

  equal(hasBackdrop(r), false);
  equal(r.container.textContent, "Award");

  // Assert. And it still closes on its own.

  act(() => {
    ctx.mock.timers.runAll();
  });
  await act(async () => {});

  equal(r.container.textContent, "");

  // Cleanup.

  r.unmount();
});

test("close on click", async (ctx) => {
  // Arrange.

  ctx.mock.timers.enable({ apis: ["setTimeout"] });

  const r = render(<Toaster />);
  toast(<div data-toast={1}>Message 1</div>, {
    autoClose: false,
    pauseOnHover: false,
    closeOnClick: true,
  });
  toast(<div data-toast={2}>Message 2</div>, {
    autoClose: false,
    pauseOnHover: false,
    closeOnClick: true,
  });
  await act(async () => {});

  // Assert.

  equal(r.container.textContent, "Message 2Message 1");

  // Act.

  r.container.querySelector<HTMLElement>("[data-toast='1']")!.click();
  await act(async () => {});

  // Assert.

  equal(r.container.textContent, "Message 2");

  // Act.

  r.container.querySelector<HTMLElement>("[data-toast='2']")!.click();
  await act(async () => {});

  // Assert.

  equal(r.container.textContent, "");

  // Cleanup.

  r.unmount();
});
