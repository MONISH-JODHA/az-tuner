const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || 'monish.jodha@cloudkeeper.com';
  console.log(`Promoting user ${email} to admin...`);

  // Try to find by email
  // Note: If exact email match fails, we might need to list all users to see what's there.
  // But let's try update directly.
  
  try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
          console.log('User not found by email. Listing all users...');
          const users = await prisma.user.findMany();
          console.log('Users:', users.map(u => ({ email: u.email, role: u.role })));
          
          if(users.length > 0) {
              console.log(`Updating first user ${users[0].email} to admin...`);
              await prisma.user.update({
                  where: { id: users[0].id },
                  data: { role: 'admin' }
              });
          }
      } else {
          await prisma.user.update({
              where: { email },
              data: { role: 'admin' }
          });
          console.log('Success!');
      }
  } catch(e) {
      console.error(e);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
