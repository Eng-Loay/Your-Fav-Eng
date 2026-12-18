import 'dotenv/config';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { put } from '@vercel/blob';
import { randomUUID as uid } from 'crypto';

// Usage: tsx scripts/seed-iterative-improvement.ts <path-to-lesson-14.pdf>
const prisma = new PrismaClient();
const COURSE_ID = 'e8c75b96-e97b-41d6-821b-8cf0f1b6be51'; // Programming & AI (Languages Track)
const SECTION_ID = '2cd951a7-8eb4-4c9b-803f-22354e6228e2'; // Web and Media Design (Unit 4)
const TEMPLATE_ASSIGNMENT_ID = '3877bbcb-396e-45cf-87aa-606e1a7c31dd'; // HomeWork 12, used only for instructorId
const SUBSECTION_TITLE = 'The Iterative Improvement Process for Websites';
const DESCRIPTION = 'Homework based on Lesson 4-4: The Iterative Improvement Process for Websites. Answer all questions.';

const mc = (question: string, correct: number, texts: string[]) => ({
  id: uid(), type: 'multiple_choice', question,
  options: texts.map((text, i) => ({ id: uid(), text, isCorrect: i === correct })),
});
const tf = (question: string, answer: boolean) => ({
  id: uid(), type: 'true_false', question,
  options: [{ id: uid(), text: 'True', isCorrect: answer }, { id: uid(), text: 'False', isCorrect: !answer }],
});

// Question 3: what happens in each design thinking step, in worksheet order (A–E).
const STEP_DESCRIPTIONS = [
  'Have users try the prototype and collect their feedback.',
  'Quickly build a draft version based on the ideas.',
  "Put yourself in the user's position to understand their challenges and needs.",
  'Generate many ideas to solve the problem.',
  'Clarify the problem to be solved.',
];
const step = (name: string, correct: number) =>
  mc(`What happens in this design thinking step? ${name}`, correct, STEP_DESCRIPTIONS);

const PDCA = ['Plan', 'Do', 'Check', 'Act'];
const pdca = (action: string, correct: 'Plan' | 'Do' | 'Check' | 'Act') =>
  mc(`Which PDCA step is this? ${action}`, PDCA.indexOf(correct), PDCA);

const WORD_BANK = ['PDCA', 'design thinking', 'A/B testing', 'prototype', 'iterate'];
const blank = (sentence: string, answer: string) => mc(sentence, WORD_BANK.indexOf(answer), WORD_BANK);

const questions = [
  // Question 1 — True or false
  tf('The PDCA cycle repeats four steps: Plan, Do, Check, Act.', true),
  tf('The PDCA cycle is finished after one round.', false),
  tf("Design thinking solves problems from the developer's perspective.", false),
  tf('In design thinking, a team may go back to the Empathize or Define step after testing.', true),
  tf('In A/B testing, it is important to change only one element at a time.', true),
  tf('In A/B testing, you should decide as soon as the first few users click.', false),

  // Question 2 — Choose the correct answer
  mc('"Measure the bounce rate after the change" belongs to which PDCA step?', 2, PDCA),
  mc('Which design thinking step means "quickly create a prototype based on the ideas"?', 2, ['Define', 'Ideate', 'Prototype', 'Test']),
  mc("A team changed a page's button color, headline, and photo at the same time, and sales rose. What is the problem?", 1, [
    'Nothing — sales rose, so the test worked.',
    'They cannot tell which change caused the effect.',
    'They should have changed even more elements.',
    'An A/B test may only change photos.',
  ]),
  mc('Why do teams improve a website in repeated cycles?', 0, [
    'A first version is only a best guess; teams learn what works after real people use it.',
    'Websites must be rebuilt from scratch every month.',
    'The PDCA cycle does not allow measuring results.',
    'Design thinking has only one step.',
  ]),

  // Question 3 — Design thinking steps
  step('Empathize', 2),
  step('Define', 4),
  step('Ideate', 3),
  step('Prototype', 1),
  step('Test', 0),

  // Question 4 — Which PDCA step?
  pdca('Set the goal "increase sign-ups by 20%" and plan a new sign-up form.', 'Plan'),
  pdca('Publish the new sign-up form on the website.', 'Do'),
  pdca("Compare this month's sign-ups with last month's.", 'Check'),
  pdca('Sign-ups rose only 5%, so decide to test a shorter form next.', 'Act'),

  // Question 5 — Fill in the blanks
  blank('A quick, testable draft of an idea is called a ____.', 'prototype'),
  blank('____ prepares two patterns, shows each to real users, and compares the data.', 'A/B testing'),
  blank('To ____ means to repeat the loop to improve.', 'iterate'),

  // Question 6 — Plan one PDCA loop, as choices (school club event page with few sign-ups)
  mc("A school club's event page gets few sign-ups. Which is the best PLAN step for one PDCA round?", 1, [
    'Redesign the whole website at once without a goal.',
    'Set a measurable goal, e.g. "raise sign-ups from 10 to 20 a week", and plan one change, such as moving the sign-up button to the top of the page.',
    'Wait and see whether sign-ups rise by themselves.',
    'Change the colors, the photos, and the text all at the same time.',
  ]),
  mc('After making the change on the event page (Do), what should the CHECK step be?', 3, [
    'Ask the club leader whether the page looks nice.',
    'Make another change immediately without measuring anything.',
    'Delete the event page and start again.',
    'Count the sign-ups for a week after the change and compare them with the goal.',
  ]),
  mc('Which is a correct ACT step for the event page?', 0, [
    'If the goal was met, keep the change and choose the next thing to improve; if not, try another change (such as a shorter form) in the next loop.',
    'Redesign everything, whatever the result was.',
    'Stop improving the page after this first round.',
    'Undo every change, even if sign-ups went up.',
  ]),
];

async function main() {
  const file = process.argv[2];
  if (!file || !fs.existsSync(file)) throw new Error('Pass the path to the Lesson 4-4 PDF as the first argument');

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
    data: { chapterId: sub.id, title: 'Lesson 14', titleAr: 'Lesson 14', type: 'PDF', order: 0, pdfUrl: blob.url, allowDownload: true },
  });
  // The content editor reads/writes Lesson.content; keep it in sync so the preview works and "Save All" can't wipe the homework.
  const lesson = await prisma.lesson.create({
    data: {
      chapterId: sub.id, title: 'HomeWork 14', titleAr: 'HomeWork 14', type: 'ASSIGNMENT', order: 1, allowDownload: false,
      content: JSON.stringify({ description: DESCRIPTION, dueDate: '', totalPoints: 100, gradingType: 'AUTO', questions }),
    },
  });
  await prisma.courseAssignment.create({
    data: {
      title: 'HomeWork 14', titleAr: 'HomeWork 14', description: DESCRIPTION, gradingType: 'AUTO',
      content: JSON.stringify({ questions }), courseId: COURSE_ID, instructorId: tpl.instructorId,
      lessonId: lesson.id, totalPoints: 100, status: 'active',
    },
  });
  console.log('Created subsection', sub.id, 'PDF', blob.url, 'HomeWork 14 with', questions.length, 'questions');
}
main().finally(() => prisma.$disconnect());
