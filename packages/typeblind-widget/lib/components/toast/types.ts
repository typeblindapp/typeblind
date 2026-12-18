export type ToastOptions = {
  readonly autoClose: number | false;
  readonly pauseOnHover: boolean;
  readonly closeOnClick: boolean;
  /**
   * Dims and blurs the page behind the toast, so it reads as a moment of its
   * own instead of one more thing drawn over the keyboard.
   *
   * Reserved for celebrations. An error alert must not blur away the screen the
   * reader is trying to make sense of.
   */
  readonly backdrop: boolean;
};
