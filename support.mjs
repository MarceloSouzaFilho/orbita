import { supportFor } from "./bitcoin.mjs";

// Somente o resultado validado é serializado na exportação estática.
export function configuredSupport(env) {
  if (env.VERCEL || env.VERCEL_ENV || env.CI) {
    if (
      env.VERCEL_ENV !== "production" ||
      env.BITCOIN_SUPPORT_APPROVED !== "true"
    )
      return null;
  }
  return supportFor(env.NEXT_PUBLIC_BITCOIN_ADDRESS);
}
