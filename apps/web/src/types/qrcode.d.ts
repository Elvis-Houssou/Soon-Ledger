// Seule fonction utilisée de « qrcode » (pas de @types installé).
declare module "qrcode" {
  export function toString(text: string, options?: { type?: "svg"; margin?: number; errorCorrectionLevel?: "L" | "M" | "Q" | "H"; color?: { dark?: string; light?: string } }): Promise<string>;
}
