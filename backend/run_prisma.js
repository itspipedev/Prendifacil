import 'dotenv/config';
import { execSync } from 'child_process';

console.log('Running prisma db push with dotenv...');
try {
  // execSync('npx prisma generate', { stdio: 'inherit' });
  // console.log('Prisma generate completed.');
  execSync('npx prisma db push --accept-data-loss --skip-generate', { stdio: 'inherit' });
  console.log('Prisma db push completed successfully.');
} catch (error) {
  console.error('Error running prisma:', error);
  process.exit(1);
}
