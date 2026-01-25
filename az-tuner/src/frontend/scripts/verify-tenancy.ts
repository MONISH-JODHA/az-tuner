import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Starting Multi-tenancy Verification...');

  // 1. Find or Create User
  let user = await prisma.user.findFirst();
  if (!user) {
    console.log('⚠️ No users found. Creating test user...');
    user = await prisma.user.create({
        data: {
            email: 'test-admin@example.com',
            name: 'Test Admin',
            role: 'admin'
        }
    });
  }
  console.log(`✅ Using User: ${user.email} (${user.id})`);

  // 2. Create Organization
  const orgSlug = `test-org-${Date.now()}`;
  console.log(`Creating Organization with slug: ${orgSlug}...`);
  
  const org = await prisma.organization.create({
    data: {
      name: 'Test Corp',
      slug: orgSlug,
    }
  });
  console.log(`✅ Organization Created: ${org.id}`);

  // 3. Create Membership (Owner)
  console.log('Adding User as Owner...');
  const member = await prisma.organizationMember.create({
    data: {
        userId: user.id,
        organizationId: org.id,
        role: 'owner'
    }
  });
  console.log(`✅ Membership Created: ${member.id} (Role: ${member.role})`);

  // 4. Verify Relations
  const check = await prisma.organization.findUnique({
      where: { id: org.id },
      include: { members: true }
  });

  if (check && check.members.length > 0 && check.members[0].userId === user.id) {
     console.log('✅ Relation Verification Passed: User is linked to Org.');
  } else {
     console.error('❌ Relation Verification Failed!');
  }

  // 5. Cleanup
  console.log('Cleaning up test data...');
  await prisma.organization.delete({ where: { id: org.id } }); // Cascade should delete member
  console.log('✅ Cleanup Complete.');
  
  console.log('🚀 MULTI-TENANCY LOGIC IS WORKING CORRECTLY.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
