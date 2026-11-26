import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create Admin User
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@shivshakti.in" },
    update: {},
    create: {
      email: "admin@shivshakti.in",
      name: "Vikram Sir",
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  // Create Test Client
  const clientPassword = await bcrypt.hash("client123", 10);
  const client = await prisma.client.upsert({
    where: { email: "testclient@example.com" },
    update: {},
    create: {
      companyName: "Test Business Pvt Ltd",
      contactPerson: "Rahul Sharma",
      email: "testclient@example.com",
      phone: "9876543210",
      city: "Ambikapur",
      state: "Chhattisgarh",
    },
  });

  await prisma.user.upsert({
    where: { email: "testclient@example.com" },
    update: {},
    create: {
      email: "testclient@example.com",
      name: "Rahul Sharma",
      passwordHash: clientPassword,
      role: UserRole.CLIENT,
      clientId: client.id,
      isActive: true,
    },
  });

  // Create Master Services
  const services = [
    {
      name: ".com Domain Renewal",
      category: "ThirdParty",
      basePrice: 900,
      internalCost: 700,
      billingCycle: "ANNUALLY" as const,
    },
    {
      name: "Hostinger VPS Premium",
      category: "Hosting",
      basePrice: 1500,
      internalCost: 1000,
      billingCycle: "MONTHLY" as const,
    },
    {
      name: "Basic AMC - Website Maintenance",
      category: "AMC",
      basePrice: 2000,
      internalCost: 500,
      billingCycle: "MONTHLY" as const,
    },
    {
      name: "TextLocal SMS Pack (1000 SMS)",
      category: "ThirdParty",
      basePrice: 1000,
      internalCost: 750,
      billingCycle: "ONE_TIME" as const,
    },
  ];

  for (const service of services) {
    await prisma.masterService.upsert({
      where: { id: service.name.toLowerCase().replace(/\s+/g, "-") },
      update: {},
      create: {
        id: service.name.toLowerCase().replace(/\s+/g, "-"),
        ...service,
        description: `${service.name} service`,
      },
    });
  }

  console.log("✅ Seed completed successfully");
  console.log("📧 Admin Login: admin@shivshakti.in / admin123");
  console.log("📧 Client Login: testclient@example.com / client123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });