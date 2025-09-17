
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME || 'proper';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const email = process.env.ADMIN_EMAIL || 'business@properprompter.com';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, passwordHash, name: 'Proper', email }
  });

  await prisma.video.createMany({
    data: [
      { title: 'The Lost Kingdom - Episode 1', description: 'Pilot of a character driven micro series', category: 'narrative', thumbnail: '', videoUrl: '' },
      { title: 'How I Create Characters', description: 'Behind the scenes of building recurring personas', category: 'tutorial', thumbnail: '', videoUrl: '' }
    ]
  });

  await prisma.character.createMany({
    data: [
      { name: 'Proper', genre: 'comedy', description: 'Refined Victorian gentleman of the internet', appearances: 42, totalViews: 1500000, imageUrl: '' }
    ]
  });

  await prisma.reaction.createMany({
    data: [
      { label: 'chef kiss', emotion: 'delight', imageUrl: '' }
    ]
  });

  await prisma.sponsored.createMany({
    data: [
      { brand: 'Acme Co', title: 'Acme x Proper', description: 'Story driven ad with in world gag', likes: 1200, retweets: 80, replies: 95, imageUrl: '', tweetUrl: '' }
    ]
  });

  console.log('Seed complete');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
