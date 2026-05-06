const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('isu', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'isu',
      password: hashedPassword,
      role: 'admin'
    }
  });

  console.log('✅ Admin account created!');
  console.log('   Username:', admin.username);
  console.log('   Password: isu');
  console.log('   Role:', admin.role);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());