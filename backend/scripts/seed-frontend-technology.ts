import 'dotenv/config';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { put } from '@vercel/blob';
import { randomUUID as uid } from 'crypto';

// Usage: tsx scripts/seed-frontend-technology.ts <path-to-lesson-10.pdf>
const prisma = new PrismaClient();
const COURSE_ID = 'e8c75b96-e97b-41d6-821b-8cf0f1b6be51'; // Programming & AI (Languages Track)
const SECTION_ID = 'd3195289-61f1-46fa-9612-86ba4592766a'; // Web Application (Unit 3)
const TEMPLATE_ASSIGNMENT_ID = 'cea2f71e-9c83-468e-98a4-12494cf548d6'; // HomeWork 6, used only for instructorId
const SUBSECTION_TITLE = 'Fundamentals of Frontend Technology';
const DESCRIPTION = 'Homework based on Lesson 3-3: Fundamentals of Frontend Technology. Answer all questions.';

const mc = (question: string, correct: number, texts: string[]) => ({
  id: uid(), type: 'multiple_choice', question,
  options: texts.map((text, i) => ({ id: uid(), text, isCorrect: i === correct })),
});
const tf = (question: string, answer: boolean) => ({
  id: uid(), type: 'true_false', question,
  options: [{ id: uid(), text: 'True', isCorrect: answer }, { id: uid(), text: 'False', isCorrect: !answer }],
});

const TECHS = ['HTML', 'CSS', 'JavaScript'];
const tech = (question: string, correct: 'HTML' | 'CSS' | 'JavaScript') => mc(question, TECHS.indexOf(correct), TECHS);

const questions = [
  // 1. Key terms
  mc('What is the four-letter abbreviation for the technology that defines the structure (skeleton) of a web page?', 2, ['CSS', 'Java', 'HTML', 'HTTP']),
  mc('What is the three-letter abbreviation for the technology that specifies the appearance of a web page (colors, layout, size, etc.)?', 0, ['CSS', 'HTML', 'API', 'SQL']),
  mc('What is the term for the technology that adds behavior and interactivity to a web page?', 1, ['HTML', 'JavaScript', 'CSS', 'HTTPS']),
  mc('What is the term for the design concept in which the layout is automatically adjusted according to different screen sizes?', 3, ['Semantic HTML', 'Framework', 'Accessibility', 'Responsive design']),

  // 2. True or false
  tf('HTML is a technology that defines the structure (skeleton) of a web page.', true),
  tf('CSS is a technology that adds behavior to a web page.', false),
  tf('Responsive design is a concept in which the layout is automatically adjusted according to different screen sizes.', true),
  tf('Using a framework eliminates the need to write all code from scratch and allows efficient development.', true),

  // 3. Matching (one question per role)
  tech('Which technology matches this role? Defines the structure of a web page.', 'HTML'),
  tech('Which technology matches this role? Specifies the appearance of a web page.', 'CSS'),
  tech('Which technology matches this role? Adds behavior and interactivity to a web page.', 'JavaScript'),

  // 4. Fill in the blanks
  mc('Web pages are mainly composed of three technologies: (a) ____, which defines the structure of the page.', 0, ['HTML', 'CSS', 'JavaScript', 'HTTP']),
  mc('Web pages are mainly composed of three technologies: (b) ____, which specifies the appearance.', 2, ['HTML', 'JavaScript', 'CSS', 'API']),
  mc('Web pages are mainly composed of three technologies: (c) ____, which adds behavior and interactivity.', 1, ['CSS', 'JavaScript', 'HTML', 'JSON']),
  mc('The concept of adjusting the layout according to different screen sizes such as PCs, smartphones, and tablets is called (d) ____.', 3, ['semantic HTML', 'a framework', 'accessibility', 'responsive design']),

  // 5. Which technology?
  tech('Which technology is used for describing the structure of headings and paragraphs?', 'HTML'),
  tech('Which technology is used for changing the color and size of text?', 'CSS'),
  tech('Which technology is used for updating part of the screen when a button is pressed?', 'JavaScript'),
  tech('Which technology is used for placing images and links?', 'HTML'),
  tech('Which technology is used for setting the background color of the entire page?', 'CSS'),
  tech('Which technology is used for validating the contents entered into a form?', 'JavaScript'),

  // 6. Multiple choice
  mc('Choose the one that is NOT an appropriate benefit of using semantic HTML.', 2, [
    'Screen reader software can correctly understand the structure of the page.',
    'Search engines can more easily understand the content of a web page.',
    'The display speed of a web page necessarily becomes faster.',
    'Information becomes easier to convey to users with visual impairments.',
  ]),
  mc('Choose the one that most appropriately describes a framework.', 1, [
    'A language for defining the structure of a web page',
    'A structure for making web application development more efficient',
    'A technology for encrypting data and sending it safely',
    'A design concept for supporting different screen sizes',
  ]),
  mc('Choose the one that most appropriately describes the reason responsive design is needed.', 1, [
    'To improve the display speed of websites',
    'Because websites are accessed from various devices such as PCs, smartphones, and tablets',
    'To raise rankings in search engines',
    'To add behavior to web pages',
  ]),

  // 7. Think and explain
  mc('Why does a screen reader understand a page better when it uses <header>, <nav>, and <main> instead of plain boxes?', 2, [
    'Because these tags make the page load faster.',
    'Because these tags change the colors of the page.',
    'Because these tags show the meaning of each part of the page (top area, navigation, main content), so the screen reader can convey the structure to users with visual impairments.',
    'Because plain boxes cannot be displayed in a browser.',
  ]),

  // 8. In a new context (news site)
  mc('A news site must look good on phones. Which responsive-design choice should it make, and what does it improve?', 0, [
    'Use a mobile-first layout that changes to one column on phones; this makes the site easy to view on any device.',
    'Use a fixed wide layout for every device; this keeps the design identical everywhere.',
    'Use only images with no text; this makes the site load faster.',
    'Use JavaScript to hide the site on phones; this saves data.',
  ]),
  mc('A news site must be found easily by search engines. Which semantic-HTML choice should it make, and what does it improve?', 3, [
    'Put everything in plain boxes; this makes the code shorter.',
    'Use CSS colors for every article; this improves loading speed.',
    'Remove the headings from the page; this improves privacy.',
    'Mark the articles with tags such as <header>, <nav>, and <main>; this improves SEO so search engines understand the content, and also accessibility.',
  ]),

  // 9. Exam-style question (library page)
  mc('A library page lists books, is styled, and filters the results as the user types. Which answer assigns the roles correctly?', 1, [
    'CSS defines the list of books; HTML sets the colors; JavaScript stores the books.',
    'HTML defines the structure (heading, search box, list); CSS specifies the appearance (colors, fonts, layout); JavaScript adds behavior (filtering as the user types).',
    'JavaScript defines the structure; HTML sets the appearance; CSS filters the list.',
    'HTML does everything; CSS and JavaScript are not needed.',
  ]),
  tech('On the library page, which technology filters the list as the user types and updates only that part of the screen?', 'JavaScript'),
  tech('On the library page, which technology sets the colors, fonts, and layout of the list of books?', 'CSS'),
];

async function main() {
  const file = process.argv[2];
  if (!file || !fs.existsSync(file)) throw new Error('Pass the path to the Lesson 10 PDF as the first argument');

  const tpl = await prisma.courseAssignment.findUnique({ where: { id: TEMPLATE_ASSIGNMENT_ID } });
  const section = await prisma.chapter.findUnique({ where: { id: SECTION_ID } });
  if (!tpl || !section) throw new Error('Template assignment or "Web Application" section not found');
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
    data: { chapterId: sub.id, title: 'Lesson 10', titleAr: 'Lesson 10', type: 'PDF', order: 0, pdfUrl: blob.url, allowDownload: true },
  });
  // The content editor reads/writes Lesson.content; keep it in sync so the preview works and "Save All" can't wipe the homework.
  const lesson = await prisma.lesson.create({
    data: {
      chapterId: sub.id, title: 'HomeWork 10', titleAr: 'HomeWork 10', type: 'ASSIGNMENT', order: 1, allowDownload: false,
      content: JSON.stringify({ description: DESCRIPTION, dueDate: '', totalPoints: 100, gradingType: 'AUTO', questions }),
    },
  });
  await prisma.courseAssignment.create({
    data: {
      title: 'HomeWork 10', titleAr: 'HomeWork 10', description: DESCRIPTION, gradingType: 'AUTO',
      content: JSON.stringify({ questions }), courseId: COURSE_ID, instructorId: tpl.instructorId,
      lessonId: lesson.id, totalPoints: 100, status: 'active',
    },
  });
  console.log('Created subsection', sub.id, 'PDF', blob.url, 'HomeWork 10 with', questions.length, 'questions');
}
main().finally(() => prisma.$disconnect());
