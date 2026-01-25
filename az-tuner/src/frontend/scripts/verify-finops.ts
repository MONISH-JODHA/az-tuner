
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.dailySpend.count();
    console.log(`DailySpend Count: ${count}`);
    
    if (count > 0) {
        const first = await prisma.dailySpend.findFirst({ orderBy: { date: 'asc' } });
        const last = await prisma.dailySpend.findFirst({ orderBy: { date: 'desc' } });
        console.log(`Date Range: ${first?.date} to ${last?.date}`);
    } else {
        console.log("No data found. Seeding now...");
        const today = new Date();
  
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            const baseSpend = 5000 + (Math.random() * 1000);
            const potentialSavings = baseSpend * (0.15 + (Math.random() * 0.1));
            const realizedSavings = potentialSavings * (0.3 + (Math.random() * 0.2));
            
            await prisma.dailySpend.create({
            data: {
                date: date,
                spend: Math.round(baseSpend),
                potentialSavings: Math.round(potentialSavings),
                realizedSavings: Math.round(realizedSavings),
                riCoverage: 60 + (Math.random() * 10) - (Math.random() * 5),
                categories: {
                create: [
                    { category: 'Compute', amount: baseSpend * 0.45 },
                    { category: 'Storage', amount: baseSpend * 0.25 },
                    { category: 'Network', amount: baseSpend * 0.15 },
                    { category: 'Database', amount: baseSpend * 0.10 },
                    { category: 'Other', amount: baseSpend * 0.05 },
                ]
                }
            }
            });
        }
        console.log("Seeding complete.");
    }
  } catch (e) {
    console.error("Error:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
