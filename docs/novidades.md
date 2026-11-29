# Novidades: como criar uma nova

Quem pede uma novidade é o dono do projeto. O conteúdo (título, resumo e slides) é combinado com ele antes. A novidade é criada por **migration**, como **rascunho**, e o admin só clica em **Publicar** na página Novidades do app depois do deploy. Publicar é o que dispara a notificação no app, o e-mail (opcional) e o popup para cada pessoa.

## Passo a passo

1. Combinar com o dono do projeto o título, o resumo e os slides.
2. Criar a pasta `prisma/migrations/AAAAMMDDHHMMSS_novidade_<assunto>/` com um `migration.sql` no modelo abaixo.
3. Aplicar localmente (`npx prisma migrate deploy`) e conferir na página `/novidades`, como admin: o rascunho aparece, e o botão "Ver popup" mostra os slides.
4. Subir para a `main`. O deploy roda a migration, e o admin publica quando quiser.

## Limites (validados pelo app)

- Título: até 80 caracteres. Vai na notificação, no e-mail e no histórico.
- Resumo: até 500 caracteres.
- Slides: até 6. Cada um tem `icon` (um emoji, até 8 caracteres), `title` (até 60) e `body` (até 300).
- Sem slides (`'[]'`), a novidade só aparece nas notificações e no histórico, sem popup.

## Modelo de migration

```sql
-- Novidade (rascunho): <assunto>. O admin publica pela página Novidades.
INSERT INTO "Announcement" ("id", "title", "summary", "slides")
VALUES (
  'novidade-<assunto>',
  'Título curto e animado',
  'Resumo de uma ou duas frases dizendo o que mudou e onde encontrar.',
  '[
    {"icon": "✨", "title": "Título do slide 1", "body": "Explicação curta, dizendo onde tocar no app."},
    {"icon": "📌", "title": "Título do slide 2", "body": "..."}
  ]'::jsonb
)
ON CONFLICT ("id") DO NOTHING;
```

Use um `id` fixo e legível (`novidade-<assunto>`) e `ON CONFLICT DO NOTHING`, para a migration poder rodar mais de uma vez sem duplicar. Apóstrofos no texto precisam ser escritos duplicados (`''`) dentro do SQL.
