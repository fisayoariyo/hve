import { notFound } from 'next/navigation'
import { FanSession } from '@/components/hive/FanSession'
import { ALL_EVENTS } from '@/lib/mock-data'

export default async function ListeningPartyPage({ params }: { params: Promise<{ artisteSlug: string; id: string }> }) {
  const { artisteSlug, id } = await params
  const event = ALL_EVENTS.find(item => item.id === id && item.artisteSlug === artisteSlug && item.type === 'listening-party')
  if (!event) notFound()
  return <FanSession key={event.id} event={event} party />
}
