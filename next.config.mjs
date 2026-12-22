import { randomUUID } from "node:crypto";

export default {
  devIndicators: false,
  output: "export",
  // Cada build registra uma versão própria, inclusive ao trocar só a configuração.
  env: { ORBITA_CACHE_VERSION: randomUUID() },
};
