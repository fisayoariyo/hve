'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { BarChart3, Bell, CircleHelp, Coins, Globe2, LogOut, Menu, MessageCircle, Plus, Radio, Settings, Star, UsersRound, X } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { ThemeToggle } from '@/components/theme-toggle'
import { HexAvatar } from './PrototypeSVGs'
import { usePrototype } from '@/lib/prototype-state'
import { useDemoSession } from '@/lib/demo-session'

const fanLinks = [
  { label: 'Messages', href: '/profile?view=messages', icon: MessageCircle },
  { label: 'Notifications', href: '/profile?view=notifications', icon: Bell },
  { label: 'Wallet', href: '/wallet', icon: Coins },
  { label: 'Members', href: '/profile?view=members', icon: UsersRound },
  { label: 'Events', href: '/events', icon: Radio },
  { label: 'Discover communities', href: '/discover', icon: Globe2 },
  { label: 'Community Scouts', href: '/scouts', icon: Star },
  { label: 'Settings', href: '/profile?view=settings', icon: Settings },
]
const creatorLinks = [
  { label: 'Jenny AI', href: '/dashboard/jenny', icon: Star },
  { label: 'Email', href: '/dashboard/marketing', icon: MessageCircle },
  { label: 'Tiers and messaging', href: '/dashboard/memberships', icon: UsersRound },
  { label: 'Analytics', href: '/dashboard/analytics', icon: Radio },
  { label: 'Events', href: '/dashboard/events', icon: Bell },
  { label: 'Polls', href: '/dashboard/community?tab=polls', icon: BarChart3 },
  { label: 'Scouts', href: '/dashboard/scouts', icon: Star },
  { label: 'Creator inbox', href: '/dashboard/inbox', icon: MessageCircle },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function AccountMenu({ creator = false }: { creator?: boolean }) {
  const [open,setOpen] = useState(false)
  const [confirmLogout,setConfirmLogout] = useState(false)
  const { data: session } = useSession()
  const { state, showToast } = usePrototype()
  const demo = useDemoSession()
  const router = useRouter()
  const name = session?.user?.name?.trim().split(/\s+/)[0] || demo.user.name.trim().split(/\s+/)[0] || 'Tobi'
  const closeAndConfirm = () => { setOpen(false); setConfirmLogout(true) }
  const logout = async () => {
    setConfirmLogout(false)
    demo.end()
    if (session?.user) await signOut({ redirectTo: '/' })
    else router.push('/welcome')
  }
  const row = 'flex min-h-[65px] w-full items-center gap-4 text-left text-[17px] text-ink'
  return <>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><button type="button" aria-label="Open menu" className="grid size-10 place-items-center rounded-full border border-line bg-surface"><Menu size={21}/></button></SheetTrigger>
      <SheetContent side="right" className="w-[calc(100vw-76px)] max-w-[400px] overflow-y-auto border-0 bg-page px-4 pb-5 pt-6 text-ink [&>button:last-child]:hidden">
        <div className="mb-4 flex items-start gap-2"><HexAvatar size={46} skin="#FFDBAC" bg="#CDEFE0"/><div className="min-w-0 flex-1"><SheetTitle className="text-[18px] text-ink">{name}</SheetTitle><p className="text-[15px] leading-5 text-muted">Level 3 · {state.coins}<br/>coins</p></div><ThemeToggle/><SheetClose asChild><button type="button" aria-label="Close menu" className="grid size-7 shrink-0 place-items-center text-muted"><X size={21}/></button></SheetClose></div>
        <nav aria-label="Main menu">{(creator?creatorLinks:fanLinks).map(({label,href,icon:Icon})=><SheetClose asChild key={label}><Link href={href} className={row}><Icon size={24} className="shrink-0 text-[#686b68]"/>{label}</Link></SheetClose>)}
          <hr className="my-3 border-line"/>
          <SheetClose asChild><Link href="/onboarding/artiste" className={row}><Plus size={24} className="shrink-0 text-[#686b68]"/>Start your own community</Link></SheetClose>
          <button type="button" onClick={() => { setOpen(false); showToast('Help centre opens here') }} className={row}><CircleHelp size={24} className="shrink-0 text-[#686b68]"/>Help and support</button>
          <button type="button" onClick={closeAndConfirm} className={row}><LogOut size={24} className="shrink-0 text-[#686b68]"/>Log out</button>
          {!session?.user&&!demo.active&&<div className="flex gap-4 border-t border-line pt-3 text-sm"><SheetClose asChild><Link href="/login" className="text-accent-deep">Log in</Link></SheetClose><SheetClose asChild><Link href="/register" className="text-accent-deep">Sign up</Link></SheetClose></div>}
        </nav>
      </SheetContent>
    </Sheet>
    <Sheet open={confirmLogout} onOpenChange={setConfirmLogout}>
      <SheetContent side="bottom" className="mx-auto w-full max-w-[480px] rounded-t-[30px] border-0 bg-page px-[22px] pb-8 pt-6 text-ink [&>button:last-child]:hidden">
        <SheetTitle className="text-[23px] font-bold text-ink">Log out of Nectrr Hive?</SheetTitle>
        <p className="mt-4 text-[17px] leading-7 text-muted">Your communities, library and coins stay safe. Log back in any time.</p>
        <button type="button" onClick={()=>void logout()} className="mt-5 w-full rounded-full bg-[#d93f44] py-4 text-[17px] font-bold text-white shadow-[0_4px_0_#9e2328]">Log out</button>
        <button type="button" onClick={()=>setConfirmLogout(false)} className="mt-4 w-full rounded-full border border-ink bg-surface py-4 text-[17px] font-semibold shadow-[0_4px_0_#111]">Cancel</button>
      </SheetContent>
    </Sheet>
  </>
}
