CREATE TABLE IF NOT EXISTS "Announcement" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "slides" JSONB NOT NULL DEFAULT '[]',
    "publishedAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Announcement_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Announcement_publishedAt_idx" ON "Announcement"("publishedAt");

ALTER TABLE "Announcement" DROP CONSTRAINT IF EXISTS "Announcement_createdById_fkey";
ALTER TABLE "Announcement" ADD CONSTRAINT "Announcement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "AnnouncementView" (
    "userId" TEXT NOT NULL,
    "announcementId" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnnouncementView_pkey" PRIMARY KEY ("userId", "announcementId")
);

ALTER TABLE "AnnouncementView" DROP CONSTRAINT IF EXISTS "AnnouncementView_userId_fkey";
ALTER TABLE "AnnouncementView" ADD CONSTRAINT "AnnouncementView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AnnouncementView" DROP CONSTRAINT IF EXISTS "AnnouncementView_announcementId_fkey";
ALTER TABLE "AnnouncementView" ADD CONSTRAINT "AnnouncementView_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "Announcement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Primeira novidade (rascunho): vídeos nos posts. O admin publica quando quiser.
INSERT INTO "Announcement" ("id", "title", "summary", "slides")
VALUES (
  'novidade-videos-nos-posts',
  'Vídeos no feed!',
  'Agora dá para postar vídeos dos treinos no feed: direto do celular, com link do YouTube ou com link do Instagram.',
  '[
    {"icon": "🎬", "title": "Poste vídeos do celular", "body": "No feed, toque em Vídeo e escolha da galeria. Ele vai para o canal do Circo no YouTube como não listado: só quem está no app assiste."},
    {"icon": "▶️", "title": "Cole um link do YouTube", "body": "Já tem o vídeo no YouTube? Cole o link no texto do post e o app mostra o player sozinho."},
    {"icon": "📸", "title": "Ou um link do Instagram", "body": "Reels e posts de perfis públicos também funcionam: é só colar o link no texto do post."}
  ]'::jsonb
)
ON CONFLICT ("id") DO NOTHING;
