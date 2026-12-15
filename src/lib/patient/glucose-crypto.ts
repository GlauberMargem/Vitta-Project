import { decryptField, encryptField } from "@/lib/crypto/field-encryption";

/** G3: cifra o valor da glicose (mg/dL) no mesmo formato enc:v1: das
 * anotações clínicas, mensagens e nomes de refeição. */
export function encryptGlucoseValue(value: string | number): string {
  return encryptField(String(value));
}

/** Aceita o formato cifrado e também linhas antigas em texto puro ("120"),
 * para que o sistema funcione antes de rodar o script de migração. */
export function decryptGlucoseValue(stored: string): number {
  const value = Number(decryptField(stored));
  if (!Number.isFinite(value)) {
    throw new Error("Valor de glicose inválido no banco de dados.");
  }
  return value;
}
