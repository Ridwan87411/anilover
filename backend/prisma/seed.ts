import { PrismaClient, Role } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password || password === 'change-me-before-running-seed') {
    throw new Error('Set a secure ADMIN_EMAIL and ADMIN_PASSWORD before seeding.')
  }
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash, role: Role.ADMIN },
    create: { email: email.toLowerCase(), passwordHash, name: 'AniLover Admin', role: Role.ADMIN },
  })
}

main().finally(() => prisma.$disconnect())
