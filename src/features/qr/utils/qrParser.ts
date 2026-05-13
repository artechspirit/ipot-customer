/**
 * Regex pattern untuk format: ipot://table/{tableId}
 * - Table ID hanya menerima: alphanumeric, underscore, hyphen
 * - Optional: query params (?...) atau hash (#...) di akhir
 */
const QR_CODE_PATTERN = /^ipot:\/\/table\/([a-zA-Z0-9_-]+)(?:[?#].*)?$/;

/**
 * Parses IPOT QR code format: ipot://table/{tableId}
 * Returns tableId if valid, null otherwise
 */
export const parseQRCode = (data: string): string | null => {
  if (!data || typeof data !== "string") {
    return null;
  }

  const match = data.trim().match(QR_CODE_PATTERN);

  if (!match?.[1]) {
    return null;
  }

  // Decode jika ada URL-encoded characters (misal: %20)
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
};

/**
 * Type guard for QR scan result
 * Memberikan type narrowing ke template literal string
 */
export const isValidTableQR = (
  data: string,
): data is `ipot://table/${string}` => {
  return QR_CODE_PATTERN.test(data.trim());
};

/**
 * Optional: Helper untuk generate QR code string dari tableId
 */
export const generateTableQR = (tableId: string): string => {
  // Encode untuk handle special characters jika perlu
  const encodedId = encodeURIComponent(tableId);
  return `ipot://table/${encodedId}`;
};
