import { DiscoverContent } from './_components/discover-content'

export const metadata = { title: 'Discover Communities — Nectrr Hive' }

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams
  const search = Array.isArray(q) ? q[0] : q

  return <DiscoverContent key={search} initialSearch={search} />
}
