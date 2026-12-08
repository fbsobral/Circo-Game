// Itens do feed que não são posts (sem dependências do servidor, usado também no navegador).

export interface FeedAuthor { id: string; name: string | null; image: string | null }
export interface FeedClassRef { id: string; title: string | null; date: string }

// Comentário feito na página de uma aula.
export interface ClassCommentItem {
  kind: "class_comment"
  id: string
  createdAt: string
  author: FeedAuthor
  content: string
  imageUrl: string | null
  class: FeedClassRef
  mentionMap: Record<string, string>
}

// Avaliação de uma aula feita por um aluno (só entra no feed se ele marcou para aparecer).
export interface ClassReviewItem {
  kind: "class_review"
  id: string
  createdAt: string
  author: FeedAuthor
  stars: number
  diamond: boolean
  comment: string | null
  class: FeedClassRef
  mentionMap: Record<string, string>
}

// O professor registrou as estrelas de uma aula.
export interface ClassStarsItem {
  kind: "class_stars"
  id: string
  createdAt: string
  registeredBy: FeedAuthor
  class: FeedClassRef
  presentCount: number
  absentCount: number
  average: number | null
  diamonds: { id: string; name: string | null }[]
  birthdays: { id: string; name: string | null }[]
  // Resultado de quem está vendo o feed nessa aula (só aparece para a própria pessoa).
  mine: { stars: number; absent: boolean; diamond: boolean; cake: boolean } | null
}
