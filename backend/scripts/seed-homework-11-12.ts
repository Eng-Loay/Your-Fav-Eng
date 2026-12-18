import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { randomUUID as uid } from 'crypto';

// Fills the (empty, manually graded) HomeWork 11 and 12 with auto-graded questions from the
// Lesson 4-1 and 4-2 homework sheets. Usage: tsx scripts/seed-homework-11-12.ts
const prisma = new PrismaClient();

const mc = (question: string, correct: number, texts: string[]) => ({
  id: uid(), type: 'multiple_choice', question,
  options: texts.map((text, i) => ({ id: uid(), text, isCorrect: i === correct })),
});
const tf = (question: string, answer: boolean) => ({
  id: uid(), type: 'true_false', question,
  options: [{ id: uid(), text: 'True', isCorrect: answer }, { id: uid(), text: 'False', isCorrect: !answer }],
});

// ───────────── HomeWork 11 — Lesson 4-1: Types and Characteristics of Media ─────────────
const MEDIA_TRAITS = [
  'Highly effective at spreading information rapidly; users post and share.',
  'Can be read without an Internet connection; remains on paper.',
  'Reaches many people simultaneously and appeals to sight and hearing.',
  'Can be updated at any time; forms and comments allow two-way interaction.',
  'Can be received almost anywhere, even while doing other tasks.',
];
const trait = (medium: string, correct: number) => mc(`Match the medium with its characteristic: ${medium}`, correct, MEDIA_TRAITS);
const MEDIA = ['TV', 'Website', 'SNS', 'Email'];
const medium = (situation: string, correct: 'TV' | 'Website' | 'SNS' | 'Email') =>
  mc(`Choose the most suitable medium: ${situation}`, MEDIA.indexOf(correct), MEDIA);
const BANK_11 = ['one-way', 'two-way', 'cached', 'combined', 'printed'];
const blank11 = (sentence: string, answer: string) => mc(sentence, BANK_11.indexOf(answer), BANK_11);

const homework11 = [
  // Question 1 — True or false
  tf('Radio appeals only to hearing and can be received almost anywhere.', true),
  tf('A newspaper needs an Internet connection to be read.', false),
  tf('On SNS, users can post and share information, so it is a two-way medium.', true),
  tf('A website can show text and images, but it cannot show video.', false),
  tf('TV reaches many people at the same time, but it is one-way.', true),
  tf('Information on a website reaches users even if they never visit it.', false),

  // Question 2 — Choose the correct answer
  mc('Which medium conveys information through audio only?', 1, ['TV', 'Radio', 'Newspaper', 'Website']),
  mc('Which medium remains physically as a printed medium?', 2, ['SNS', 'Website', 'Newspaper', 'Radio']),
  mc('Which of these is a constraint of websites?', 1, [
    'Information can be updated at any time.',
    "Display and loading speed may differ depending on the user's device and network.",
    'Text, images, and video can be combined.',
    'Two-way interaction is possible through forms and comments.',
  ]),
  mc('Which of these is a strength of websites?', 0, [
    'It can be used with just a browser; no app installation is required.',
    'It can always be viewed without an Internet connection.',
    'Its information reaches users without them visiting it.',
    'It appeals only to hearing.',
  ]),

  // Question 3 — Match each medium with its characteristic
  trait('TV', 2),
  trait('Radio', 4),
  trait('Newspaper', 1),
  trait('Website', 3),
  trait('SNS', 0),

  // Question 4 — Choose the most suitable medium
  medium("A school wants each parent to receive their own child's exam timetable privately.", 'Email'),
  medium('A museum wants visitors to read the full story of every exhibit, any time they like.', 'Website'),
  medium('A new juice brand wants millions of people to see its video advert on the same evening.', 'TV'),
  medium('A charity wants supporters to pass its campaign on to their friends.', 'SNS'),

  // Question 5 — Fill in the blanks
  blank11('A medium that sends information from sender to receiver only is called ____.', 'one-way'),
  blank11('A website can normally be viewed without the Internet only if the page is ____.', 'cached'),
  blank11('In practice, several media are often ____; for example, a TV commercial directs viewers to a website.', 'combined'),

  // Question 6 — Short answer, as choices (sports club opening a new swimming pool)
  mc('A sports club is opening a new swimming pool and wants to use two media together to announce it. Which plan is best?', 1, [
    'Radio only, because it reaches people while they do other tasks.',
    'SNS so many people hear about the pool quickly and share it, plus a website for full details (opening hours, prices, a registration form).',
    'A newspaper only, because it remains on paper.',
    'Email to people who have never heard of the club, because email reaches everyone.',
  ]),
  mc('In the swimming pool plan, what job does the WEBSITE do best?', 3, [
    'It spreads the news by word of mouth among friends.',
    'It reaches millions of people on the same evening with a video advert.',
    'It can be read without an Internet connection.',
    'It gives the full details (hours, prices, registration form) that people can check at any time.',
  ]),
  mc('Why do SNS and a website work well together for the swimming pool announcement?', 0, [
    'SNS spreads the news widely and quickly, and the website gives the depth and the registration form that a short post cannot.',
    'Because both are one-way media.',
    'Because using two media is always cheaper than using one.',
    'Because SNS and websites can both be read without the Internet.',
  ]),
];

// ───────────── HomeWork 12 — Lesson 4-2: Information Design and User Experience ─────────────
const CRAP = ['Contrast', 'Repetition', 'Alignment', 'Proximity'];
const crap = (improvement: string, correct: 'Contrast' | 'Repetition' | 'Alignment' | 'Proximity') =>
  mc(`Which CRAP principle is this? ${improvement}`, CRAP.indexOf(correct), CRAP);
const AREA_CONTENTS = [
  'Copyright, contact information, related links',
  'The menu',
  'The logo or site name',
  'Related information, ads',
  'Articles, products, main information',
];
const area = (name: string, correct: number) => mc(`What does this wireframe area contain? ${name}`, correct, AREA_CONTENTS);
const BANK_12 = ['persona', 'wireframe', 'usability', 'accessibility', 'CRAP'];
const blank12 = (sentence: string, answer: string) => mc(sentence, BANK_12.indexOf(answer), BANK_12);

const homework12 = [
  // Question 1 — True or false
  tf('A persona includes details such as age, occupation, purpose, and challenges.', true),
  tf('Designers should choose colors and fonts before making the wireframe.', false),
  tf('A wireframe decides the placement and priority of information on a page.', true),
  tf('"Repetition" means placing related information close together.', false),
  tf('User-centered design begins from what the user needs and the situation the site will be used in.', true),
  tf('Accessibility means a website can be used by a wide range of people.', true),

  // Question 2 — Choose the correct answer
  mc('In a typical wireframe, where do the copyright and contact information go?', 3, ['Header', 'Navigation', 'Sidebar', 'Footer']),
  mc('Which principle makes the most important information stand out?', 0, ['Contrast', 'Repetition', 'Alignment', 'Proximity']),
  mc('Why do designers fix the wireframe before choosing colors and fonts?', 1, [
    'It makes the website load faster.',
    'It keeps discussion on structure, so stakeholders reach agreement more easily.',
    'A wireframe already contains the final colors.',
    'It protects the website from hackers.',
  ]),
  mc('Setting up a persona is one specific way of practicing:', 1, ['encryption', 'user-centered design', 'caching', 'SNS advertising']),

  // Question 3 — Which CRAP principle?
  crap('Every page uses the same color, size, and font for its headings.', 'Repetition'),
  crap('The "Buy now" button uses a bright accent color.', 'Contrast'),
  crap('All text blocks and photos on the page start from the same left edge.', 'Alignment'),
  crap("Each product's photo, name, and price sit together, with space between products.", 'Proximity'),

  // Question 4 — Wireframe areas
  area('Header', 2),
  area('Navigation', 1),
  area('Main content', 4),
  area('Sidebar', 3),
  area('Footer', 0),

  // Question 5 — Fill in the blanks
  blank12('____ is how easily users can use the site.', 'usability'),
  blank12('A ____ is a layout blueprint made before any color or decoration.', 'wireframe'),
  blank12('Contrast, repetition, alignment, and proximity are known by their initials as the ____ principles.', 'CRAP'),

  // Question 6 — Plan for a real user, as choices (bakery: order cakes from a phone)
  mc('A bakery wants a website where customers can order cakes from their phones. Which is a good PERSONA for one typical customer?', 2, [
    'All customers of all ages who like cake.',
    'People who live in the city.',
    'Mona, 34, a nurse who works long shifts. Purpose: order a birthday cake for her son during a short break. Challenge: she has only a few minutes and uses a small phone screen.',
    'A customer who wants a website with nice colors.',
  ]),
  tf('A persona should describe all customers in general, not one concrete person.', false),
  mc('Which choice names a CRAP principle AND applies it correctly on the bakery\'s order page?', 0, [
    'Contrast: make the "Order now" button large and in a bright accent color so customers find it at once.',
    'Proximity: put each cake\'s price at the bottom of the page, far from its photo.',
    'Repetition: use a different button style on every step of the order.',
    'Alignment: place the cake photos and text at random positions so the page looks lively.',
  ]),
];

const TARGETS = [
  {
    lessonId: 'dd7477b0-0554-4bd0-a7a2-2addb830fd78', // HomeWork 11
    description: 'Homework based on Lesson 4-1: Types and Characteristics of Media. Answer all questions.',
    questions: homework11,
  },
  {
    lessonId: 'e3fcba16-e4fb-44eb-880f-5bebd5b92d40', // HomeWork 12
    description: 'Homework based on Lesson 4-2: Information Design and User Experience for Websites. Answer all questions.',
    questions: homework12,
  },
];

async function main() {
  for (const t of TARGETS) {
    const lesson = await prisma.lesson.findUnique({ where: { id: t.lessonId } });
    const assignment = await prisma.courseAssignment.findFirst({ where: { lessonId: t.lessonId } });
    if (!lesson || !assignment) throw new Error(`Homework lesson ${t.lessonId} or its assignment not found`);
    const existing = lesson.content ? JSON.parse(lesson.content as string) : {};
    if (existing.questions?.length) {
      console.log(`${lesson.title} already has ${existing.questions.length} questions, skipping`);
      continue;
    }
    // Keep Lesson.content and the assignment in sync: the editor reads one, grading reads the other.
    await prisma.lesson.update({
      where: { id: lesson.id },
      data: {
        content: JSON.stringify({
          description: t.description, dueDate: existing.dueDate ?? '', totalPoints: 100, gradingType: 'AUTO', questions: t.questions,
        }),
      },
    });
    await prisma.courseAssignment.update({
      where: { id: assignment.id },
      data: { description: t.description, gradingType: 'AUTO', content: JSON.stringify({ questions: t.questions }), totalPoints: 100 },
    });
    console.log(`${lesson.title}: now AUTO with ${t.questions.length} questions`);
  }
}
main().finally(() => prisma.$disconnect());
