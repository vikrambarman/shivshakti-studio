import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create a Manager
  const managerHash = await bcrypt.hash("manager123", 10);
  await prisma.user.upsert({
    where: { email: "manager@shivshakti.in" },
    update: {},
    create: {
      email: "manager@shivshakti.in",
      name: "Priya Manager",
      passwordHash: managerHash,
      role: "MANAGER",
      isActive: true,
    },
  });

  // Create a Developer
  const devHash = await bcrypt.hash("dev12345", 10);
  await prisma.user.upsert({
    where: { email: "dev@shivshakti.in" },
    update: {},
    create: {
      email: "dev@shivshakti.in",
      name: "Rohit Developer",
      passwordHash: devHash,
      role: "DEVELOPER",
      isActive: true,
    },
  });

  // Sample settings
  const settings = [
    { key: "businessName", value: "Shivshakti Studio", category: "general" },
    { key: "defaultTaxRate", value: "18", category: "billing" },
    { key: "defaultDueDays", value: "7", category: "billing" },
    { key: "invoicePrefix", value: "SS", category: "billing" },
    { key: "receiptPrefix", value: "RC", category: "billing" },
    { key: "renewalReminderDays", value: "30,15,5,0", category: "notifications" },
    { key: "enableEmailNotifications", value: "true", category: "notifications" },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  console.log("✅ Phase 6 seed done: manager, developer, settings");
  console.log("📧 Manager: manager@shivshakti.in / manager123");
  console.log("📧 Developer: dev@shivshakti.in / dev12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());