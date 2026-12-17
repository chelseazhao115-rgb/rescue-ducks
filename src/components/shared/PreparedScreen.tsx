"use client";

import { useContext } from "react";
import { PreparedScreensContext } from "./AppBootstrap";

export function PreparedScreen({ screen }: { screen: "home" | "game" }) {
  const screens = useContext(PreparedScreensContext);
  if (!screens) return null;
  const Screen = screens[screen];
  return <Screen />;
}
