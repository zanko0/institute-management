const {PrismaClient} = require('@prisma/client');
const prisma = new PrismaClient();
prisma.user.findMany({select: {email: true, role: true, status: true}}).then(users => {
  console.log(users);
  prisma.$disconnect()
})