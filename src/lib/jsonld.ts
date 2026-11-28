const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

/** Serialize JSON-LD safely for embedding inside an inline <script> element. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replaceAll("<", "\\u003c")
    .replaceAll(LS, "\\u2028")
    .replaceAll(PS, "\\u2029");
}
