import { CommunityLandingContent } from './_components/community-landing-content'

export default async function CommunityLandingPage({ params }: { params: Promise<{ artisteSlug: string }> }) {
  const { artisteSlug } = await params
  return <CommunityLandingContent slug={artisteSlug} />
}
