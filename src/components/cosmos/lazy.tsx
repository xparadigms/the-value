"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser: the scene loads client-side, with a quiet dark placeholder while three.js downloads.
export const Cosmos = dynamic(() => import("./scene"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#030409]" />,
});
