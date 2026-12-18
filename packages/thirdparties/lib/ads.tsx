import { memo, type ReactNode, useEffect, useRef } from "react";
import {
  adsEnabled,
  adsenseClientId,
  adsenseSlotLeft,
  adsenseSlotTop,
} from "./config.ts";

export type AdDetails = {
  /** The AdSense ad unit id, or "0" when it is not configured yet. */
  readonly slot: string;
  /** Maximum width of the slot in pixels. */
  readonly width: number;
  /** Height of the slot in pixels. */
  readonly height: number;
  /** Whether the ad may shrink to the width of a narrow screen. */
  readonly fluidWidth: boolean;
};

export const inventory: Record<string, AdDetails> = {
  BANNER_970X90_1: {
    slot: adsenseSlotTop,
    width: 970,
    height: 90,
    fluidWidth: true,
  },
  BANNER_160X600_1: {
    slot: adsenseSlotLeft,
    width: 160,
    height: 600,
    fluidWidth: false,
  },
};

const adsenseScriptUrl =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
  adsenseClientId;

/**
 * The `google-adsense-account` meta tag AdSense uses to verify that the site
 * belongs to the account. Rendered on every page as soon as the publisher id is
 * configured, even before ads are turned on, because verification has to pass
 * before AdSense approves the site.
 */
export function AdsenseAccountMeta(): ReactNode {
  if (adsenseClientId === "0") {
    return null;
  }
  return <meta name="google-adsense-account" content={adsenseClientId} />;
}

/**
 * Head content for pages that show ads: the AdSense script, then `children`
 * (the "ads" entry bundle, which applies the analytics part of the cookie
 * decision and must load whether or not ads are on).
 *
 * The AdSense script is not gated by our own cookie banner: ad consent is
 * collected by Google's certified CMP, which this very script shows to visitors
 * in regions that require it.
 */
export function SetupAds({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  if (process.env.NODE_ENV === "development" || !adsEnabled) {
    return children;
  }
  return (
    <>
      <script async={true} src={adsenseScriptUrl} crossOrigin="anonymous" />
      {children}
    </>
  );
}

type AdsByGoogleWindow = Window & { adsbygoogle?: object[] };

export const AdBanner = memo(function AdBanner({
  name,
}: {
  readonly name: "BANNER_160X600_1" | "BANNER_970X90_1";
}): ReactNode {
  const { slot, width, height, fluidWidth } = inventory[name];
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    if (!adsEnabled || slot === "0") {
      return;
    }
    if (process.env.NODE_ENV === "development") {
      return;
    }
    const element = ref.current;
    // A slot hidden by CSS on this screen size has no width; asking AdSense
    // to fill it only produces an error in the console.
    if (element == null || element.offsetWidth === 0) {
      return;
    }
    try {
      const w = window as AdsByGoogleWindow;
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      // The script was blocked (ad blocker) or failed to load. Nothing to do.
    }
  }, [slot]);

  if (!adsEnabled) {
    return null;
  }
  if (process.env.NODE_ENV === "development") {
    return (
      <div
        style={{
          width: fluidWidth ? "100%" : `${width}px`,
          maxWidth: `${width}px`,
          height: `${height}px`,
          background: "#999",
        }}
      />
    );
  }
  if (slot === "0") {
    return null;
  }
  return (
    <div
      style={{
        width: fluidWidth ? "100%" : `${width}px`,
        maxWidth: `${width}px`,
        height: `${height}px`,
        overflow: "hidden",
      }}
    >
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block", width: "100%", height: `${height}px` }}
        data-ad-client={adsenseClientId}
        data-ad-slot={slot}
      />
    </div>
  );
});
