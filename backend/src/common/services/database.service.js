import { PrismaClient } from '@prisma/client';

class DatabaseService {
  constructor() {
    this.prisma = new PrismaClient({
      log: ['query', 'info', 'warn', 'error'],
    });
  }

  async connect() {
    try {
      await this.prisma.$connect();
      console.log('✅ Database connected successfully');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    await this.prisma.$disconnect();
    console.log('🔌 Database disconnected');
  }

  getClient() {
    return this.prisma;
  }

  async healthCheck() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'healthy', message: 'Database is responsive' };
    } catch (error) {
      return { status: 'unhealthy', message: error.message };
    }
  }
}

// Singleton instance
const databaseService = new DatabaseService();

export default databaseService;
