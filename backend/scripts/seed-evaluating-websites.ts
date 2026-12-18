import 'dotenv/config';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { put } from '@vercel/blob';
import { randomUUID as uid } from 'crypto';

// Usage: tsx scripts/seed-evaluating-websites.ts <path-to-lesson-13.pdf>
const prisma = new PrismaClient();
const COURSE_ID = 'e8c75b96-e97b-41d6-821b-8cf0f1b6be51'; // Programming & AI (Languages Track)
const SECTION_ID = '2cd951a7-8eb4-4c9b-803f-22354e6228e2'; // Web and Media Design (Unit 4)
const TEMPLATE_ASSIGNMENT_ID = '3877bbcb-396e-45cf-87aa-606e1a7c31dd'; // HomeWork 12, used only for instructorId
const SUBSECTION_TITLE = 'Methods for Evaluating Websites';
const DESCRIPTION = 'Homework based on Lesson 4-3: Methods for Evaluating Websites. Answer all questions.';

const mc = (question: string, correct: number, texts: string[]) => ({
  id: uid(), type: 'multiple_choice', question,
  options: texts.map((text, i) => ({ id: uid(), text, isCorrect: i === correct })),
});
const tf = (question: string, answer: boolean) => ({
  id: uid(), type: 'true_false', question,
  options: [{ id: uid(), text: 'True', isCorrect: answer }, { id: uid(), text: 'False', isCorrect: !answer }],
});

// Question 3: the five descriptions, in the order they appear on the worksheet (A–E).
const DESCRIPTIONS = [
  'Analyze metrics such as PV count and time spent.',
  'Experts check the UI against rules of thumb.',
  "Observe users' actual operations to find points that are hard to use.",
  'Compare two options to see which leads to better results.',
  "Hear users' direct voices about their needs and dissatisfactions.",
];
const match = (technique: string, correct: number) =>
  mc(`Match the technique with its description: ${technique}`, correct, DESCRIPTIONS);

const KINDS = ['Qualitative evaluation', 'Quantitative evaluation'];
const kind = (activity: string, correct: 'Qualitative' | 'Quantitative') =>
  mc(`Is this qualitative or quantitative evaluation? ${activity}`, correct === 'Qualitative' ? 0 : 1, KINDS);

const WORD_BANK = ['PV', 'bounce rate', 'conversion rate', 'heuristic', 'usability'];
const blank = (sentence: string, answer: string) => mc(sentence, WORD_BANK.indexOf(answer), WORD_BANK);

const questions = [
  // Question 1 — True or false
  tf('Qualitative evaluation explores the reasons ("why") behind users\' behavior.', true),
  tf('Web analytics is a qualitative evaluation method.', false),
  tf('PV is the total number of times a page has been viewed.', true),
  tf('A high bounce rate means most visitors viewed many pages.', false),
  tf('Heuristic evaluation is carried out by experts using rules of thumb.', true),
  tf('Quantitative evaluation can tell you exactly why users find a page hard to use.', false),

  // Question 2 — Choose the correct answer
  mc('Which technique observes users actually operating the site to find points that are hard to use?', 1, [
    'Web analytics', 'Usability testing', 'A/B testing', 'PV',
  ]),
  mc('Which indicator measures how much a website contributes to business results such as sales?', 2, [
    'PV', 'Bounce rate', 'Conversion rate', 'Access count',
  ]),
  mc('Which heuristic evaluation perspective checks whether the design makes it hard for users to make mistakes?', 1, [
    'Consistency', 'Error prevention', 'Visibility of system status', 'Bounce rate',
  ]),
  mc('Why do teams combine qualitative and quantitative evaluation?', 1, [
    'Numbers alone show both how much and why.',
    "Numbers show how much is happening, and users' voices show why.",
    'Qualitative evaluation never needs real users.',
    'Quantitative evaluation needs no data.',
  ]),

  // Question 3 — Matching
  match('Usability testing', 2),
  match('Interviews', 4),
  match('Web analytics', 0),
  match('A/B testing', 3),
  match('Heuristic evaluation', 1),

  // Question 4 — Qualitative or quantitative?
  kind('Count how many people opened the sign-up page this week.', 'Quantitative'),
  kind('Ask five students what confused them on the school website.', 'Qualitative'),
  kind('Watch a user try to find the contact form and note where they get stuck.', 'Qualitative'),
  kind('Compare the click rate of two different "Join" buttons.', 'Quantitative'),

  // Question 5 — Fill in the blanks
  blank('The ____ is the share of visits that end after viewing only the first page.', 'bounce rate'),
  blank('The ____ is the share of visits that reach a target action, such as a purchase.', 'conversion rate'),
  blank('In ____ evaluation, experts find UI problems using rules of thumb.', 'heuristic'),

  // Question 6 — Short answer, as choices (online clothes shop: high PV, very low conversion rate)
  mc('An online clothes shop has a high PV but a very low conversion rate. What do these two numbers tell the shop?', 0, [
    'Many people visit the shop and view its pages, but very few of them buy (complete the target action).',
    'Very few people visit the shop, but almost all of them buy something.',
    'Most visitors leave after viewing only the first page.',
    'The shop\'s pages load too slowly on phones.',
  ]),
  mc('The shop wants to find out WHY so few visitors buy. Which choice names a qualitative method and explains correctly how it helps?', 2, [
    'Web analytics: count the page views again to see the exact number of visitors.',
    'A/B testing: compare the click rate of two buttons to see which number is higher.',
    'Usability testing: watch a few customers try to buy an item and note where they get stuck, such as a confusing checkout or a hidden "Buy" button.',
    'PV: measure how many times each page has been viewed.',
  ]),
  mc('Which method would NOT tell the shop the reason ("why") behind the low conversion rate?', 3, [
    'Interviews: ask customers why they left without buying.',
    'Heuristic evaluation: experts check the pages against rules of thumb such as consistency and error prevention.',
    'Usability testing: observe customers while they try to buy.',
    'Web analytics: it only shows numbers, so it is quantitative.',
  ]),
];

async function main() {
  const file = process.argv[2];
  if (!file || !fs.existsSync(file)) throw new Error('Pass the path to the Lesson 4-3 PDF as the first argument');

  const tpl = await prisma.courseAssignment.findUnique({ where: { id: TEMPLATE_ASSIGNMENT_ID } });
  const section = await prisma.chapter.findUnique({ where: { id: SECTION_ID } });
  if (!tpl || !section) throw new Error('Template assignment or "Web and Media Design" section not found');
  if (await prisma.chapter.findFirst({ where: { parentId: SECTION_ID, title: SUBSECTION_TITLE } })) {
    console.log(`"${SUBSECTION_TITLE}" already exists, aborting`);
    return;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error('BLOB_READ_WRITE_TOKEN is not configured');
  const blob = await put(`uploads/${uid()}.pdf`, fs.readFileSync(file), {
    access: 'public', token, contentType: 'application/pdf', addRandomSuffix: false,
  });

  const lastSub = await prisma.chapter.findFirst({ where: { parentId: SECTION_ID }, orderBy: { order: 'desc' } });
  const sub = await prisma.chapter.create({
    data: { courseId: COURSE_ID, parentId: SECTION_ID, order: (lastSub?.order ?? -1) + 1, title: SUBSECTION_TITLE, titleAr: SUBSECTION_TITLE },
  });
  await prisma.lesson.create({
    data: { chapterId: sub.id, title: 'Lesson 13', titleAr: 'Lesson 13', type: 'PDF', order: 0, pdfUrl: blob.url, allowDownload: true },
  });
  // The content editor reads/writes Lesson.content; keep it in sync so the preview works and "Save All" can't wipe the homework.
  const lesson = await prisma.lesson.create({
    data: {
      chapterId: sub.id, title: 'HomeWork 13', titleAr: 'HomeWork 13', type: 'ASSIGNMENT', order: 1, allowDownload: false,
      content: JSON.stringify({ description: DESCRIPTION, dueDate: '', totalPoints: 100, gradingType: 'AUTO', questions }),
    },
  });
  await prisma.courseAssignment.create({
    data: {
      title: 'HomeWork 13', titleAr: 'HomeWork 13', description: DESCRIPTION, gradingType: 'AUTO',
      content: JSON.stringify({ questions }), courseId: COURSE_ID, instructorId: tpl.instructorId,
      lessonId: lesson.id, totalPoints: 100, status: 'active',
    },
  });
  console.log('Created subsection', sub.id, 'PDF', blob.url, 'HomeWork 13 with', questions.length, 'questions');
}
main().finally(() => prisma.$disconnect());
