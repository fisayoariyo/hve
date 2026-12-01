export const ARTISTES = [
  { id: '1', name: 'Burna Wave', slug: 'burna-wave', genre: 'Afrobeats', image: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200', coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200', bio: 'Afrobeats artiste blending traditional sounds with modern production. Multiple award winner.', verified: true, followers: 24500, members: 3200, monthlyListeners: 185000, totalPlays: 2400000 },
  { id: '2', name: 'Asa Moonlight', slug: 'asa-moonlight', genre: 'Neo-Soul', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200', coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200', bio: 'Neo-soul vocalist with a voice that moves mountains. Lagos to the world.', verified: true, followers: 18200, members: 2100, monthlyListeners: 120000, totalPlays: 1800000 },
  { id: '3', name: 'Kwame Beats', slug: 'kwame-beats', genre: 'Highlife Fusion', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200', coverImage: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=1200', bio: 'Ghanaian producer blending highlife with electronic beats.', verified: true, followers: 15600, members: 1800, monthlyListeners: 95000, totalPlays: 1200000 },
  { id: '4', name: 'Zainab Keys', slug: 'zainab-keys', genre: 'Afro-Jazz', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200', coverImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200', bio: 'Pianist and vocalist exploring the intersection of jazz and African rhythms.', verified: false, followers: 8900, members: 950, monthlyListeners: 45000, totalPlays: 650000 },
  { id: '5', name: 'Chidi Flame', slug: 'chidi-flame', genre: 'Afro-Rap', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200', coverImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200', bio: 'Rap artiste from Enugu bringing Igbo language into global hip-hop.', verified: true, followers: 32100, members: 4500, monthlyListeners: 220000, totalPlays: 3100000 },
  { id: '6', name: 'Amara Gold', slug: 'amara-gold', genre: 'Afropop', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200', coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200', bio: 'Rising Afropop star with infectious melodies and empowering lyrics.', verified: false, followers: 12300, members: 1400, monthlyListeners: 78000, totalPlays: 920000 },
]

export const GENRES = ['Afrobeats', 'Afropop', 'Afro-Rap', 'Highlife Fusion', 'Neo-Soul', 'Afro-Jazz', 'Amapiano', 'Gospel', 'R&B', 'Dancehall']

export const TRACKS = [
  { id: 't1', title: 'Lagos Nights', artiste: 'Burna Wave', artisteSlug: 'burna-wave', coverArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 234, plays: 450000, accessLevel: 'public', releaseDate: '2026-10-15' },
  { id: 't2', title: 'Moonrise', artiste: 'Asa Moonlight', artisteSlug: 'asa-moonlight', coverArt: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', duration: 198, plays: 320000, accessLevel: 'public', releaseDate: '2026-09-22' },
  { id: 't3', title: 'Golden Highway', artiste: 'Kwame Beats', artisteSlug: 'kwame-beats', coverArt: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300', duration: 267, plays: 180000, accessLevel: 'fan-club', releaseDate: '2026-11-01' },
  { id: 't4', title: 'Fire in the Booth', artiste: 'Chidi Flame', artisteSlug: 'chidi-flame', coverArt: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300', duration: 203, plays: 890000, accessLevel: 'public', releaseDate: '2026-08-10' },
  { id: 't5', title: 'Whispers of Accra', artiste: 'Kwame Beats', artisteSlug: 'kwame-beats', coverArt: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300', duration: 312, plays: 145000, accessLevel: 'inner-circle', releaseDate: '2026-10-28' },
  { id: 't6', title: 'Sovereign', artiste: 'Burna Wave', artisteSlug: 'burna-wave', coverArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300', duration: 245, plays: 670000, accessLevel: 'public', releaseDate: '2026-07-05' },
  { id: 't7', title: 'Neon Dreams', artiste: 'Amara Gold', artisteSlug: 'amara-gold', coverArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300', duration: 189, plays: 95000, accessLevel: 'public', releaseDate: '2026-11-10' },
  { id: 't8', title: 'Piano Blues', artiste: 'Zainab Keys', artisteSlug: 'zainab-keys', coverArt: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300', duration: 278, plays: 67000, accessLevel: 'fan-club', releaseDate: '2026-09-15' },
]

export interface EventTicketOption {
  id: string
  name: string
  price: number
  capacity: number
  sold: number
}

export interface HiveEvent {
  id: string
  title: string
  artiste: string
  artisteSlug: string
  type: 'listening-party' | 'live-session' | 'event'
  date: string
  venue: string
  coverImage: string
  ticketPrice: number
  attendees: number
  maxAttendees: number
  status: 'upcoming' | 'live' | 'ended' | 'cancelled'
  access?: 'Everyone' | 'Inner Circle'
  repeats?: 'Once' | 'Weekly' | 'Monthly'
  ticketOptions?: EventTicketOption[]
  maxTicketsPerBooking?: number
  innerCirclePerk?: 'none' | 'discount' | 'free'
  innerCircleDiscountPercent?: number
  refundPolicy?: '48h' | 'any' | 'none'
  waitlistEnabled?: boolean
  initiallyGoing?: boolean
}

export const EVENTS: HiveEvent[] = [
  { id: 'e1', title: 'Afrobeats All Night', artiste: 'Burna Wave', artisteSlug: 'burna-wave', type: 'listening-party', date: '2026-12-15T20:00:00', venue: 'Virtual', coverImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600', ticketPrice: 0, attendees: 450, maxAttendees: 1000, status: 'upcoming' },
  { id: 'e2', title: 'Soul Sessions Live', artiste: 'Asa Moonlight', artisteSlug: 'asa-moonlight', type: 'live-session', date: '2026-12-20T19:00:00', venue: 'Virtual', coverImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600', ticketPrice: 500, attendees: 200, maxAttendees: 500, status: 'upcoming' },
  { id: 'e3', title: 'Highlife Fusion Night', artiste: 'Kwame Beats', artisteSlug: 'kwame-beats', type: 'listening-party', date: '2026-12-10T21:00:00', venue: 'Virtual', coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600', ticketPrice: 0, attendees: 180, maxAttendees: 500, status: 'live' },
  { id: 'e4', title: 'Rap Cypher 2026', artiste: 'Chidi Flame', artisteSlug: 'chidi-flame', type: 'live-session', date: '2026-12-25T22:00:00', venue: 'The Shrine, Lagos', coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600', ticketPrice: 2000, attendees: 50, maxAttendees: 300, status: 'upcoming' },
]

export const GUIDE_EVENTS: HiveEvent[] = [
  {
    id: 'guide-ev1', title: 'Listening party: Lagos Light', artiste: 'Ayo Halo', artisteSlug: 'halo-house',
    type: 'listening-party', date: '2027-11-08T20:00:00', venue: 'Virtual',
    coverImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600',
    ticketPrice: 0, attendees: 642, maxAttendees: 1000, status: 'upcoming',
    access: 'Everyone', repeats: 'Once', ticketOptions: [], maxTicketsPerBooking: 4,
    innerCircleDiscountPercent: 0, refundPolicy: 'none', waitlistEnabled: false, initiallyGoing: true,
  },
  {
    id: 'guide-ev2', title: 'Beat Feedback Friday', artiste: 'Ayo Halo', artisteSlug: 'halo-house',
    type: 'live-session', date: '2027-11-14T19:00:00', venue: 'Virtual',
    coverImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600',
    ticketPrice: 0, attendees: 210, maxAttendees: 500, status: 'upcoming',
    access: 'Everyone', repeats: 'Weekly', ticketOptions: [], maxTicketsPerBooking: 4,
    innerCircleDiscountPercent: 0, refundPolicy: 'none', waitlistEnabled: false,
  },
  {
    id: 'guide-ev3', title: 'Studio day in Surulere', artiste: 'Ayo Halo', artisteSlug: 'halo-house',
    type: 'live-session', date: '2027-11-22T12:00:00', venue: 'Halo Studios, Surulere',
    coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600',
    ticketPrice: 15000, attendees: 24, maxAttendees: 60, status: 'upcoming',
    access: 'Inner Circle', repeats: 'Once',
    ticketOptions: [
      { id: 'early', name: 'Early bird', price: 10000, capacity: 20, sold: 20 },
      { id: 'regular', name: 'Regular', price: 15000, capacity: 30, sold: 18 },
      { id: 'vip', name: 'VIP · front row + stems', price: 30000, capacity: 10, sold: 4 },
    ],
    maxTicketsPerBooking: 4, innerCirclePerk: 'discount', innerCircleDiscountPercent: 20, refundPolicy: '48h', waitlistEnabled: true,
  },
  {
    id: 'guide-ev4', title: 'Inner Circle Q&A', artiste: 'Ayo Halo', artisteSlug: 'halo-house',
    type: 'live-session', date: '2027-11-28T18:00:00', venue: 'Virtual',
    coverImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600',
    ticketPrice: 0, attendees: 96, maxAttendees: 500, status: 'upcoming',
    access: 'Inner Circle', repeats: 'Monthly', ticketOptions: [], maxTicketsPerBooking: 4,
    innerCircleDiscountPercent: 0, refundPolicy: 'none', waitlistEnabled: false,
  },
  {
    id: 'guide-ev5', title: 'Lagos Light: live show', artiste: 'Ayo Halo', artisteSlug: 'halo-house',
    type: 'live-session', date: '2027-11-29T19:30:00', venue: 'Terra Kulture, Victoria Island',
    coverImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600',
    ticketPrice: 5000, attendees: 212, maxAttendees: 300, status: 'upcoming',
    access: 'Everyone', repeats: 'Once',
    ticketOptions: [
      { id: 'reg', name: 'Regular', price: 5000, capacity: 200, sold: 168 },
      { id: 'tbl', name: 'Table for 4', price: 40000, capacity: 15, sold: 11 },
      { id: 'vip', name: 'VIP · meet Ayo', price: 20000, capacity: 30, sold: 30 },
    ],
    maxTicketsPerBooking: 6, innerCirclePerk: 'discount', innerCircleDiscountPercent: 20, refundPolicy: 'any', waitlistEnabled: true,
  },
]

export const ALL_EVENTS: HiveEvent[] = [...EVENTS, ...GUIDE_EVENTS]

export const COMMUNITY_POSTS = [
  { id: 'p1', author: 'Burna Wave', authorImage: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=50', content: 'New album dropping next month! Who\'s ready? Drop a 🔥 in the comments!', timestamp: '2h ago', likes: 342, comments: 89, type: 'announcement', isPinned: true },
  { id: 'p2', author: 'FanOfBurna', authorImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50', content: 'Just discovered this community and I\'m blown away. The exclusive tracks are incredible!', timestamp: '5h ago', likes: 56, comments: 12, type: 'discussion', isPinned: false },
  { id: 'p3', author: 'Burna Wave', authorImage: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=50', content: 'Listening party this Friday at 8PM WAT. We\'re playing the entire new EP together. RSVP now!', timestamp: '1d ago', likes: 567, comments: 134, type: 'event', isPinned: false },
  { id: 'p4', author: 'MusicLover23', authorImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50', content: 'The production on "Lagos Nights" is next level. Can we get a breakdown of the beat?', timestamp: '2d ago', likes: 128, comments: 45, type: 'feedback', isPinned: false },
]

export const STORE_PRODUCTS = [
  { id: 's1', name: 'Hive Tour T-Shirt', artiste: 'Burna Wave', price: 5500, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300', category: 'Apparel', inStock: true },
  { id: 's2', name: 'Signed Vinyl - Lagos Nights', artiste: 'Burna Wave', price: 15000, image: 'https://images.unsplash.com/photo-1539375665275-f9de415ef9ac?w=300', category: 'Music', inStock: true },
  { id: 's3', name: 'Moonlight Hoodie', artiste: 'Asa Moonlight', price: 8500, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300', category: 'Apparel', inStock: true },
  { id: 's4', name: 'Beat Pack Vol. 1', artiste: 'Kwame Beats', price: 3000, image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300', category: 'Digital', inStock: true },
  { id: 's5', name: 'VIP Meet & Greet Pass', artiste: 'Chidi Flame', price: 25000, image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300', category: 'Experience', inStock: false },
]

export const MEMBERSHIP_TIERS = [
  { id: 'free', name: 'Fan Club', price: 0, period: 'Free forever', benefits: ['Access public releases', 'Join community discussions', 'Follow artiste updates', 'Basic engagement badges'], color: 'text-muted-foreground' },
  { id: 'inner', name: 'Inner Circle', price: 2500, period: '/month', benefits: ['All Fan Club benefits', 'Exclusive releases & early access', 'Private listening parties', 'Direct messages to artiste', 'Inner Circle badge', 'Voting on upcoming releases', 'Behind-the-scenes content'], color: 'text-primary' },
  { id: 'lifetime', name: 'Inner Circle Lifetime', price: 50000, period: 'one-time', benefits: ['All Inner Circle benefits forever', 'Lifetime access guarantee', 'Priority event access', 'Exclusive merchandise drops', 'Legend badge'], color: 'text-primary' },
]

export const ENGAGEMENT_LEVELS = [
  { level: 1, name: 'Listener', minPts: 0, icon: '🎧', color: '#888' },
  { level: 2, name: 'Fan', minPts: 500, icon: '🎵', color: '#60B5FF' },
  { level: 3, name: 'Supporter', minPts: 2000, icon: '⭐', color: '#FF9149' },
  { level: 4, name: 'Superfan', minPts: 5000, icon: '🔥', color: '#FF6363' },
  { level: 5, name: 'Legend', minPts: 15000, icon: '👑', color: '#F5A623' },
]

export const FAN_COIN_BALANCE = 4500

export const VIRTUAL_GIFTS = [
  { id: 'g1', name: 'Clap', emoji: '👏', price: 10 },
  { id: 'g2', name: 'Fire', emoji: '🔥', price: 25 },
  { id: 'g3', name: 'Heart', emoji: '❤️', price: 50 },
  { id: 'g4', name: 'Star', emoji: '⭐', price: 100 },
  { id: 'g5', name: 'Crown', emoji: '👑', price: 500 },
  { id: 'g6', name: 'Diamond', emoji: '💎', price: 1000 },
]

export const DASHBOARD_STATS = {
  followers: 24500,
  followersGrowth: 12.5,
  members: 3200,
  membersGrowth: 8.3,
  revenue: 2850000,
  revenueGrowth: 23.1,
  totalPlays: 2400000,
  playsGrowth: 15.7,
}

export const REVENUE_DATA = [
  { month: 'Jul', memberships: 180000, music: 95000, merch: 42000, tickets: 28000, gifts: 15000 },
  { month: 'Aug', memberships: 195000, music: 110000, merch: 55000, tickets: 35000, gifts: 22000 },
  { month: 'Sep', memberships: 210000, music: 125000, merch: 48000, tickets: 42000, gifts: 28000 },
  { month: 'Oct', memberships: 235000, music: 140000, merch: 62000, tickets: 55000, gifts: 35000 },
  { month: 'Nov', memberships: 260000, music: 155000, merch: 71000, tickets: 48000, gifts: 41000 },
]

export const FAN_GROWTH_DATA = [
  { month: 'Jul', followers: 18500, members: 2100 },
  { month: 'Aug', followers: 19800, members: 2350 },
  { month: 'Sep', followers: 21200, members: 2600 },
  { month: 'Oct', followers: 22800, members: 2850 },
  { month: 'Nov', followers: 24500, members: 3200 },
]

export const WALLET_TRANSACTIONS = [
  { id: 'w1', type: 'earning', source: 'Membership', amount: 125000, date: '2026-11-20', status: 'completed' },
  { id: 'w2', type: 'earning', source: 'Music Sales', amount: 45000, date: '2026-11-18', status: 'completed' },
  { id: 'w3', type: 'earning', source: 'Virtual Gifts', amount: 18500, date: '2026-11-17', status: 'completed' },
  { id: 'w4', type: 'payout', source: 'Bank Transfer', amount: 200000, date: '2026-11-15', status: 'completed' },
  { id: 'w5', type: 'earning', source: 'Merchandise', amount: 32000, date: '2026-11-14', status: 'pending' },
]

export const ADMIN_STATS = {
  totalArtistes: 1247,
  totalFans: 89500,
  totalRevenue: 45200000,
  waf: 78.5,
  pendingVerifications: 23,
  pendingPayouts: 12,
  activeDisputes: 5,
}

export const CHAT_MESSAGES = [
  { id: 'c1', sender: 'fan', senderName: 'Chidi Amara', message: 'Love the new track! When is the album dropping?', timestamp: '2:30 PM' },
  { id: 'c2', sender: 'artiste', senderName: 'Burna Wave', message: 'Thanks fam! Album drops December 20th. Stay tuned!', timestamp: '2:35 PM' },
  { id: 'c3', sender: 'fan', senderName: 'Ada Music', message: 'Can we get a collab with Asa Moonlight?', timestamp: '2:38 PM' },
  { id: 'c4', sender: 'fan', senderName: 'OG Listener', message: '🔥🔥🔥 This beat is insane!', timestamp: '2:40 PM' },
]

export function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num?.toString() ?? '0'
}

export function formatCurrency(amount: number): string {
  return '₦' + (amount ?? 0).toLocaleString('en-NG')
}

export function formatDuration(seconds: number): string {
  const m = Math.floor((seconds ?? 0) / 60)
  const s = (seconds ?? 0) % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function getEngagementLevel(pts: number) {
  const sorted = [...ENGAGEMENT_LEVELS].reverse()
  return sorted.find((l: any) => (pts ?? 0) >= l.minPts) ?? ENGAGEMENT_LEVELS[0]
}
