'use client'

import Link from 'next/link'
import { AppBar } from '@/components/hive/AppBar'
import { AccountMenu } from '@/components/hive/AccountMenu'

export function FanNav() {
  return <AppBar
    left={<Link href="/home" className="whitespace-nowrap text-[21px] font-extrabold tracking-tight"><span className="text-[#367bf5]">Nectrr</span>{' '}<span className="text-[#9448ca]">Hive</span><span className="text-[#f5a524]">.</span></Link>}
    right={<AccountMenu />}
  />
}
