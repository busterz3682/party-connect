import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const partyId = 'default-party-id';
  
  const party = await prisma.party.upsert({
    where: { id: partyId },
    update: {},
    create: {
      id: partyId,
      name: 'MVP 테스트 파티',
      status: 'ACTIVE',
    },
  });

  console.log({ party });
  console.log('테스트용 파티 생성이 완료되었습니다!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
