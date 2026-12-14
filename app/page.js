import GameClient from "./game-client";
import { configuredSupport } from "../support.mjs";

export default function Page() {
  const support = configuredSupport(process.env);
  if (!support)
    console.warn(
      "Bitcoin support disabled: missing, invalid or restricted configuration.",
    );
  return <GameClient support={support} />;
}
