"use client";

import dynamic from "next/dynamic";
import { LoadingBlock } from "@/components/ui/spinner";
import type { RouteMapProps } from "./route-map-inner";

/** OpenLayers touches the DOM at import time, so it only loads in the browser. */
export const RouteMap = dynamic<RouteMapProps>(() => import("./route-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[22rem] items-center justify-center bg-paper-200">
      <LoadingBlock label="Loading map" />
    </div>
  ),
});
