import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("admin123456", 12);

  const admin = await prisma.user.upsert({
    where: { phone: "01000000000" },
    update: {},
    create: {
      name: "Admin Al-Hennawy",
      phone: "01000000000",
      parentPhone: "01000000000",
      email: "admin@alhennawy.com",
      passwordHash: adminPassword,
      role: "ADMIN",
      grade: "GRADE_3_SECONDARY",
      courseType: "ARABIC",
    },
  });

  console.log("Admin created:", admin.id);

  const courses: {
    title: string;
    titleAr: string;
    description: string;
    descriptionAr: string;
    grade: string;
    courseType: string;
    price: number;
    order: number;
  }[] = [
    {
      title: "Chemistry - 3rd Preparatory (Arabic)",
      titleAr: "الكيمياء - الصف الثالث الإعدادي (عربي)",
      description: "Complete chemistry course for 3rd preparatory year - Arabic section",
      descriptionAr: "كورس كيمياء شامل للصف الثالث الإعدادي - عربي",
      grade: "GRADE_3_PREPARATORY",
      courseType: "ARABIC",
      price: 200,
      order: 1,
    },
    {
      title: "Science - 3rd Preparatory (Arabic)",
      titleAr: "العلوم - الصف الثالث الإعدادي (عربي)",
      description: "Complete science course for 3rd preparatory year - Arabic section",
      descriptionAr: "كورس علوم شامل للصف الثالث الإعدادي - عربي",
      grade: "GRADE_3_PREPARATORY",
      courseType: "ARABIC",
      price: 200,
      order: 2,
    },
    {
      title: "Science - 3rd Preparatory (Languages)",
      titleAr: "العلوم - الصف الثالث الإعدادي (لغات)",
      description: "Complete science course for 3rd preparatory year - Languages section",
      descriptionAr: "كورس علوم شامل للصف الثالث الإعدادي - لغات",
      grade: "GRADE_3_PREPARATORY",
      courseType: "LANGUAGES",
      price: 250,
      order: 3,
    },
    {
      title: "Integrated Science - 1st Secondary (Arabic)",
      titleAr: "العلوم المتكاملة - الصف الأول الثانوي (عربي)",
      description: "Complete integrated science course for 1st secondary year - Arabic section",
      descriptionAr: "كورس علوم متكاملة شامل للصف الأول الثانوي - عربي",
      grade: "GRADE_1_SECONDARY",
      courseType: "ARABIC",
      price: 250,
      order: 4,
    },
    {
      title: "Integrated Science - 1st Secondary (Languages)",
      titleAr: "العلوم المتكاملة - الصف الأول الثانوي (لغات)",
      description: "Complete integrated science course for 1st secondary year - Languages section",
      descriptionAr: "كورس علوم متكاملة شامل للصف الأول الثانوي - لغات",
      grade: "GRADE_1_SECONDARY",
      courseType: "LANGUAGES",
      price: 300,
      order: 5,
    },
    {
      title: "Chemistry - 2nd Secondary (Arabic)",
      titleAr: "الكيمياء - الصف الثاني الثانوي (عربي)",
      description: "Complete chemistry course for 2nd secondary year - Arabic section",
      descriptionAr: "كورس كيمياء شامل للصف الثاني الثانوي - عربي",
      grade: "GRADE_2_SECONDARY",
      courseType: "ARABIC",
      price: 300,
      order: 6,
    },
    {
      title: "Chemistry - 2nd Secondary (Languages)",
      titleAr: "الكيمياء - الصف الثاني الثانوي (لغات)",
      description: "Complete chemistry course for 2nd secondary year - Languages section",
      descriptionAr: "كورس كيمياء شامل للصف الثاني الثانوي - لغات",
      grade: "GRADE_2_SECONDARY",
      courseType: "LANGUAGES",
      price: 350,
      order: 7,
    },
    {
      title: "Chemistry - 3rd Secondary (Arabic)",
      titleAr: "الكيمياء - الصف الثالث الثانوي (عربي)",
      description: "Complete chemistry course for 3rd secondary year - Arabic section",
      descriptionAr: "كورس كيمياء شامل للصف الثالث الثانوي - عربي",
      grade: "GRADE_3_SECONDARY",
      courseType: "ARABIC",
      price: 400,
      order: 8,
    },
    {
      title: "Chemistry - 3rd Secondary (Languages)",
      titleAr: "الكيمياء - الصف الثالث الثانوي (لغات)",
      description: "Complete chemistry course for 3rd secondary year - Languages section",
      descriptionAr: "كورس كيمياء شامل للصف الثالث الثانوي - لغات",
      grade: "GRADE_3_SECONDARY",
      courseType: "LANGUAGES",
      price: 450,
      order: 9,
    },
  ];

  for (const course of courses) {
    await prisma.course.create({ data: course });
  }

  console.log(`Created ${courses.length} courses`);
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
