
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.interes.count();
    console.log(`Total interests: ${count}`);

    const interests = await prisma.interes.findMany({
      take: 5,
      orderBy: { id_interes_pk: 'desc' }
    });

    console.log('Last 5 interests:');
    console.log(JSON.stringify(interests, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
