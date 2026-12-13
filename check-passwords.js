const {PrismaClient} = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany({select: {email: true, passwordHash: true, role: true}});
  for (const user of users) {
    const isValid = await bcrypt.compare('Admin@123', user.passwordHash);
    console.log(`${user.email}: ${isValid ? 'PASSWORD MATCHES' : 'PASSWORD MISMATCH'}`);
  }
  await prisma.$disconnect();
}

check();