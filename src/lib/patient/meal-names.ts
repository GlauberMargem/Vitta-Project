import { decryptField, encryptField } from "@/lib/crypto/field-encryption";

/** G2: o nome da refeição é gravado criptografado (AES-256-GCM, mesmo formato
 * das anotações clínicas e mensagens). Como o IV é aleatório, o banco não
 * consegue mais agrupar nomes iguais; a sugestão de nomes já usados passa a
 * ser montada aqui, depois de decifrar. */

export function encryptMealName(name: string | null): string | null {
  return name === null ? null : encryptField(name);
}

export function decryptMealName(name: string | null): string | null {
  return name === null ? null : decryptField(name);
}

export function withPlainMealName<T extends { name: string | null }>(meal: T): T {
  return { ...meal, name: decryptMealName(meal.name) };
}

export function withPlainLinkedMeal<
  T extends { linkedMeal?: { name: string | null } | null },
>(record: T): T {
  if (!record.linkedMeal) return record;
  return { ...record, linkedMeal: withPlainMealName(record.linkedMeal) };
}

/** Nomes distintos (sem diferenciar maiúsculas), na ordem em que chegam —
 * passe as refeições da mais recente para a mais antiga. */
export function uniqueMealNames(
  meals: { name: string | null }[],
  limit = 20
): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const meal of meals) {
    const name = decryptMealName(meal.name);
    if (!name) continue;
    const key = name.toLocaleLowerCase("pt-BR");
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
    if (names.length >= limit) break;
  }
  return names;
}
