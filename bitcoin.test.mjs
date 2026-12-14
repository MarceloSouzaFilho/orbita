import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { base58, bech32, bech32m } from "@scure/base";
import { supportFor } from "./bitcoin.mjs";

// Dados sintéticos sem carteira. Montamos o checksum legado separadamente.
const sha256 = (bytes) => createHash("sha256").update(bytes).digest();
function legacy(version, length = 20) {
  const data = Buffer.concat([
    Buffer.from([version]),
    Buffer.alloc(length, 42),
  ]);
  const checksum = sha256(sha256(data)).subarray(0, 4);
  return base58.encode(Buffer.concat([data, checksum]));
}

function witness(codec, version, length, prefix = "bc") {
  return codec.encode(prefix, [
    version,
    ...codec.toWords(Buffer.alloc(length, 42)),
  ]);
}

const addresses = {
  P2PKH: legacy(0),
  P2SH: legacy(5),
  P2WPKH: witness(bech32, 0, 20),
  P2WSH: witness(bech32, 0, 32),
  P2TR: witness(bech32m, 1, 32),
};

for (const [type, address] of Object.entries(addresses)) {
  test(`${type} preserves the exact destination and rejects a damaged checksum`, () => {
    const support = supportFor(address);
    assert.equal(support.address, address);
    assert.equal(support.uri, `bitcoin:${address}`);
    assert.match(support.qr, /^data:image\/svg\+xml;base64,/);
    const svg = Buffer.from(support.qr.split(",")[1], "base64").toString();
    assert.match(svg.trim(), /^<svg .*<path .*<\/svg>$/);
    assert.equal(
      supportFor(address.slice(0, -1) + (address.endsWith("2") ? "3" : "2")),
      null,
    );
  });
}

test("rejects missing, malformed or decorated configuration", () => {
  const address = addresses.P2TR;
  for (const input of [
    undefined,
    null,
    false,
    123,
    {},
    "",
    " ",
    "a".repeat(10000),
    "invalid",
    " " + address,
    address + "\n",
    "bitcoin:" + address,
    address + "?amount=1",
    "B" + address.slice(1),
  ])
    assert.equal(supportFor(input), null);
});

test("rejects foreign networks, WIF format and unsupported programs", () => {
  for (const input of [
    legacy(111),
    legacy(196),
    legacy(48),
    legacy(128, 32),
    legacy(0, 19),
    witness(bech32, 0, 20, "tb"),
    witness(bech32m, 1, 32, "tb"),
    witness(bech32, 0, 20, "ltc"),
    witness(bech32, 0, 21),
    witness(bech32, 1, 32),
    witness(bech32m, 0, 20),
    witness(bech32m, 1, 20),
    witness(bech32m, 2, 32),
  ])
    assert.equal(supportFor(input), null);
});

test("preserves uppercase and regenerates the QR for a different destination", () => {
  const address = addresses.P2WPKH.toUpperCase();
  const first = supportFor(address);
  assert.equal(first.address, address);
  assert.notEqual(first.qr, supportFor(addresses.P2TR).qr);
  assert.equal(supportFor(""), null);
  assert.deepEqual(supportFor(address), first);
});
