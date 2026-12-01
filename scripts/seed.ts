import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const adminHash = await bcrypt.hash('4Wd1q6R*c7', 12)
  await prisma.user.upsert({
    where: { email: 'abacus-82a2632b@example.com' },
    update: {},
    create: {
      email: 'abacus-82a2632b@example.com',
      name: 'Platform Admin',
      passwordHash: adminHash,
      role: 'ADMIN',
      slug: 'platform-admin',
      verified: true,
    },
  })

  // Demo artiste account
  const artisteHash = await bcrypt.hash('artist123', 12)
  await prisma.user.upsert({
    where: { email: 'burna@nectrr.com' },
    update: {},
    create: {
      email: 'burna@nectrr.com',
      name: 'Burna Wave',
      passwordHash: artisteHash,
      role: 'ARTISTE',
      slug: 'burna-wave',
      bio: 'Afrobeats artiste blending traditional sounds with modern production',
      genre: 'Afrobeats',
      verified: true,
      coverImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200',
      image: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200',
      coinBalance: 5000,
      engagementPts: 12500,
    },
  })

  // Demo fan account
  const fanHash = await bcrypt.hash('fan12345', 12)
  await prisma.user.upsert({
    where: { email: 'fan@nectrr.com' },
    update: {},
    create: {
      email: 'fan@nectrr.com',
      name: 'Chidi Amara',
      passwordHash: fanHash,
      role: 'FAN',
      bio: 'Music lover | Afrobeats enthusiast',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
      coinBalance: 250,
      engagementPts: 3200,
    },
  })

  console.log('Seed completed successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
