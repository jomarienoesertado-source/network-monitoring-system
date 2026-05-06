const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Change these values to whatever you want
  const username = 'isu'; 
  const newPassword = 'isu';

  const hashed = await bcrypt.hash(newPassword, 10);

  const user = await prisma.user.upsert({
    where: { username },
    update: { password: hashed },
    create: {
      username,
      password: hashed,
      role: 'admin',
    },
  });

  console.log(`✅ User "${user.username}" updated successfully!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());