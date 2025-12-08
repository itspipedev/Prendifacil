import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'prisma.config.ts');

try {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    console.log('Successfully deleted prisma.config.ts');
  } else {
    console.log('prisma.config.ts does not exist');
  }
} catch (error) {
  console.error('Error deleting file:', error);
}