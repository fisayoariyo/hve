import { ArtisteProfileContent } from './_components/artiste-profile-content'
import { notFound } from 'next/navigation'

export default async function ArtisteProfilePage({ params }: { params: Promise<{ artisteSlug: string }> }) {
  const { artisteSlug } = await params
  if (['prototype', 'hive-demo.html'].includes(artisteSlug.toLowerCase())) notFound()
  return <ArtisteProfileContent slug={artisteSlug} />
}
