import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

async function main() {
  const course = await db.course.upsert({
    where: { slug: "aljabar-kelas-10" },
    update: {},
    create: { slug: "aljabar-kelas-10", title: "Aljabar Kelas X", grade: 10,
      description: "Dari variabel sampai persamaan garis, dalam video 5-10 menit." },
  });
  const lessons = [
    ["Pengantar variabel dan persamaan", 370],
    ["Persamaan linear satu variabel", 500],
    ["Menyederhanakan bentuk aljabar", 465],
    ["Gradien dan persamaan garis", 545],
  ] as const;
  for (const [i, [title, durationSec]] of lessons.entries()) {
    await db.lesson.upsert({
      where: { courseId_order: { courseId: course.id, order: i + 1 } },
      update: { title, durationSec },
      create: { courseId: course.id, order: i + 1, title, durationSec,
        summary: "Ringkasan topik ini: rumus inti, contoh soal, dan kesalahan umum." },
    });
  }
  await db.question.deleteMany({ where: { courseId: course.id } });
  await db.question.createMany({ data: [
    { courseId: course.id, text: "Selesaikan 2x + 6 = 14. Nilai x adalah ...", options: ["3","4","5","10"], answerIdx: 1, explanation: "2x = 8, sehingga x = 4." },
    { courseId: course.id, text: "Bentuk sederhana 3(x + 2) - x adalah ...", options: ["2x + 6","4x + 6","2x + 2","3x + 6"], answerIdx: 0, explanation: "3x + 6 - x = 2x + 6." },
    { courseId: course.id, text: "Jika x^2 = 49 dan x > 0, maka x = ...", options: ["-7","7","24,5","49"], answerIdx: 1, explanation: "Akar 49 adalah 7, dan x harus positif." },
    { courseId: course.id, text: "Gradien garis y = 3x - 5 adalah ...", options: ["-5","5","3","-3"], answerIdx: 2, explanation: "Pada y = mx + c, gradien adalah m = 3." },
  ]});
}
main().finally(() => db.$disconnect());
