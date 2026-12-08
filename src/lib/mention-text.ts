// Reconhecimento de @menções no texto, sem dependências do servidor (usado também no navegador).

// Candidato bruto: "@todos" ou "@" seguido de palavras com inicial maiúscula.
// O nome real é decidido depois, comparando com os nomes da turma.
// O "@" precisa começar uma palavra (não pega e-mails como fulano@Site.com).
const CANDIDATE = /(?<![\p{L}\p{N}_.])(@todos|@\p{Lu}\S*(?:\s+\p{Lu}\S*)*)/gu
const TRAILING_PUNCTUATION = /[.,;:!?…)\]}"']+$/u

function normalize(name: string) {
  return name.replace(TRAILING_PUNCTUATION, "").replace(/\s+/g, " ").trim().toLowerCase()
}

export type MentionSegment = { text: string; mention?: { name: string; broadcast: boolean } }

// Divide o texto em trechos comuns e menções. Para cada candidato, vale o maior nome
// conhecido que bate com o começo dele ("@Fe Costa Quero" com "Fe Costa" na turma →
// menção "@Fe Costa" + texto " Quero"). Sem nome conhecido, só a primeira palavra.
export function splitMentions(text: string, knownNames: Iterable<string>): MentionSegment[] {
  const known = new Set([...knownNames].map(normalize))
  const segments: MentionSegment[] = []
  let last = 0
  for (const match of text.matchAll(CANDIDATE)) {
    const start = match.index!
    const candidate = match[0]
    if (start > last) segments.push({ text: text.slice(last, start) })

    if (candidate.toLowerCase() === "@todos") {
      segments.push({ text: candidate, mention: { name: "todos", broadcast: true } })
      last = start + candidate.length
      continue
    }

    // Fim de cada palavra no candidato, para testar do maior prefixo para o menor.
    const ends = [...candidate.matchAll(/\S+/g)].map((w) => w.index! + w[0].length)
    let end = ends[0]
    for (let k = ends.length - 1; k >= 0; k--) {
      if (known.has(normalize(candidate.slice(1, ends[k])))) { end = ends[k]; break }
    }
    // Pontuação no fim do nome fica fora da menção ("@Ana," → "@Ana" + ",").
    const mentionText = candidate.slice(0, end).replace(TRAILING_PUNCTUATION, "")
    segments.push({ text: mentionText, mention: { name: normalize(mentionText.slice(1)), broadcast: false } })
    last = start + mentionText.length
  }
  if (last < text.length) segments.push({ text: text.slice(last) })
  return segments
}

// Todos os começos possíveis dos candidatos, para buscar no banco quem foi mencionado.
export function mentionLookupNames(text: string): string[] {
  const names = new Set<string>()
  for (const match of text.matchAll(CANDIDATE)) {
    const words = match[0].slice(1).split(/\s+/)
    for (let k = 1; k <= words.length; k++) {
      const name = words.slice(0, k).join(" ").replace(TRAILING_PUNCTUATION, "")
      if (name && name.toLowerCase() !== "todos") names.add(name)
    }
  }
  return [...names]
}
