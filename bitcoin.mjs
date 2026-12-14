import { createHash } from "node:crypto";
import { createBase58check, bech32, bech32m } from "@scure/base";
import QRCode from "qrcode";

const base58check = createBase58check((data) =>
  createHash("sha256").update(data).digest(),
);

function isMainnet(address) {
  if (
    typeof address !== "string" ||
    address.length > 62 ||
    /[^a-z0-9]/i.test(address)
  ) {
    return false;
  }

  try {
    if (/^[13]/.test(address)) {
      const payload = base58check.decode(address);
      return payload.length === 21 && (payload[0] === 0 || payload[0] === 5);
    }

    // A versão define o checksum. Aceitamos apenas v0 e Taproot (v1).
    const codec = /^bc1q/i.test(address) ? bech32 : bech32m;
    const { prefix, words } = codec.decode(address);
    if (prefix !== "bc") return false;
    const length = codec.fromWords(words.slice(1)).length;
    if (words[0] === 0) return length === 20 || length === 32;
    return words[0] === 1 && length === 32;
  } catch {
    return false;
  }
}

function qrImage(uri) {
  // O renderizador SVG do qrcode 1.5.4 executa o callback de forma síncrona.
  const options = { type: "svg", margin: 4, errorCorrectionLevel: "M" };
  let image = null;
  QRCode.toString(uri, options, (error, svg) => {
    if (!error)
      image = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  });
  return image;
}

export function supportFor(address) {
  if (!isMainnet(address)) return null;
  const uri = `bitcoin:${address}`;
  const qr = qrImage(uri);
  return qr ? { address, uri, qr } : null;
}
