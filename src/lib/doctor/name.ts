/** "Dr(a). Ana" — sem repetir o título quando o nome cadastrado já começa
 * com Dr., Dra. ou Dr(a). (rodada 3 da avaliação: "Dr(a). Dra. Teste"). */
export function doctorLabel(name: string): string {
  return /^dr(a|\(a\))?\.?\s/i.test(name.trim()) ? name.trim() : `Dr(a). ${name}`;
}
