import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { NewsPopup } from "@/components/news-popup"
import { pendingAnnouncement } from "@/lib/announcements"

export const dynamic = "force-dynamic"

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect("/login")
  const announcement = await pendingAnnouncement(session.user.id)

  return (
    <div className="min-h-screen">
      <Navbar role={(session.user as { role: string }).role} name={session.user.name} />
      <main className="mx-auto max-w-5xl px-4 py-6 md:py-8 pb-24 md:pb-8">{children}</main>
      {announcement && <NewsPopup key={announcement.id} announcement={announcement} />}
    </div>
  )
}
