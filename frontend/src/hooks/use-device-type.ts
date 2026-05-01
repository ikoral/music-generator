import { useMemo } from "react";

export type DeviceType = "ios" | "android" | "desktop";

export function useDeviceType(): DeviceType {
  return useMemo(() => {
    if (typeof window === "undefined") {
      return "desktop";
    }

    const userAgent = navigator.userAgent;

    if (
      userAgent.includes("iPad") ||
      userAgent.includes("iPhone") ||
      userAgent.includes("iPod")
    ) {
      return "ios";
    }

    if (userAgent.includes("Android")) {
      return "android";
    }

    return "desktop";
  }, []);
}
