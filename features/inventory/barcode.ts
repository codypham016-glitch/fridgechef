/** The kinds of barcode printed on groceries. */
export const PRODUCT_BARCODE_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e'] as const;

/**
 * One form for each product, however it was scanned or typed: EAN-13, or EAN-8 for small packs.
 * Null when the digits are not a product barcode, or the check digit shows a misread or typo.
 */
export function normalizeBarcode(text: string): string | null {
  const digits = text.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  // Eight digits starting with 0 are UPC-E, a shortened UPC-A. EAN-8 reserves 0 for shops' own use.
  const code = digits.length === 8 && digits.startsWith('0') ? expandUpcE(digits) : digits;
  if (![8, 12, 13].includes(code.length) || !hasValidCheckDigit(code)) return null;
  return code.length === 12 ? `0${code}` : code;
}

function hasValidCheckDigit(code: string): boolean {
  // Counting from the right, every second digit weighs three. The check digit makes it a multiple of 10.
  const total = [...code]
    .reverse()
    .reduce((sum, digit, index) => sum + Number(digit) * (index % 2 === 1 ? 3 : 1), 0);
  return total % 10 === 0;
}

/** UPC-E leaves out a run of zeros; its sixth digit says where they go. */
function expandUpcE(code: string): string {
  const system = code[0]!;
  const body = code.slice(1, 7);
  const check = code[7]!;
  const rule = body[5]!;
  const middle =
    rule <= '2'
      ? `${body.slice(0, 2)}${rule}0000${body.slice(2, 5)}`
      : rule === '3'
        ? `${body.slice(0, 3)}00000${body.slice(3, 5)}`
        : rule === '4'
          ? `${body.slice(0, 4)}00000${body[4]}`
          : `${body.slice(0, 5)}0000${rule}`;
  return `${system}${middle}${check}`;
}

/**
 * The short UPC-E form of a normalized barcode, or null when it has none. Product databases
 * sometimes file small packages under the short number only.
 */
export function toUpcE(barcode: string): string | null {
  if (!/^00\d{11}$/.test(barcode)) return null;
  const upcA = barcode.slice(1);
  const maker = upcA.slice(1, 6);
  const item = upcA.slice(6, 11);
  const bodies = [
    `${maker.slice(0, 2)}${item.slice(2)}${maker[2]}`,
    `${maker.slice(0, 3)}${item.slice(3)}3`,
    `${maker.slice(0, 4)}${item[4]}4`,
    `${maker}${item[4]}`,
  ];
  const codes = bodies.map((body) => `0${body}${upcA[11]}`);
  return codes.find((code) => expandUpcE(code) === upcA) ?? null;
}
