import { PrismaClient } from '@prisma/client';
import { randomUUID as id } from 'crypto';

const prisma = new PrismaClient();
const CHAPTER_ID = '220208dd-ce99-41a4-a456-90e9e074e2fc'; // Fundamentals of Frontend Technology

const tf = (question: string, correct: boolean) => ({ type: 'tf', question, points: 5, correct });
const mc = (question: string, correct: number, texts: string[]) => ({
  type: 'mc', question, points: 10,
  options: texts.map((text, i) => ({ id: id(), text, isCorrect: i === correct })),
});

const TECHS = ['HTML', 'CSS', 'JavaScript'];
const tech = (question: string, correct: 'HTML' | 'CSS' | 'JavaScript') => mc(question, TECHS.indexOf(correct), TECHS);

const questions = [
  // Worked example: true or false
  tf('HTML is a technology that defines the structure (skeleton) of a web page.', true),
  tf('CSS is a technology that adds behavior to a web page.', false),
  tf('Responsive design is a concept in which the layout is automatically adjusted according to different screen sizes.', true),
  tf('Using a framework eliminates the need to write all code from scratch and allows efficient development.', true),

  // Worked example (2): matching, one question per role
  tech('Which technology matches this role? Defines the structure of a web page.', 'HTML'),
  tech('Which technology matches this role? Specifies the appearance of a web page.', 'CSS'),
  tech('Which technology matches this role? Adds behavior and interactivity to a web page.', 'JavaScript'),

  // Try 1: key terms
  mc('What is the four-letter abbreviation for the technology that defines the structure (skeleton) of a web page?', 2, ['CSS', 'Java', 'HTML', 'HTTP']),
  mc('What is the three-letter abbreviation for the technology that specifies the appearance of a web page (colors, layout, size, etc.)?', 0, ['CSS', 'HTML', 'API', 'SQL']),
  mc('What is the term for the technology that adds behavior and interactivity to a web page?', 1, ['HTML', 'JavaScript', 'CSS', 'HTTPS']),
  mc('What is the term for the design concept in which the layout is automatically adjusted according to different screen sizes?', 3, ['Semantic HTML', 'Framework', 'Accessibility', 'Responsive design']),

  // Try 2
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

  // Pause & think: screen reader
  mc('Why does a screen reader understand a page better when it uses <header>, <nav>, and <main> instead of plain boxes?', 2, [
    'Because these tags make the page load faster.',
    'Because these tags change the colors of the page.',
    'Because these tags show the meaning of each part of the page, so the screen reader can convey the structure to users with visual impairments.',
    'Because plain boxes cannot be displayed in a browser.',
  ]),

  // Think as an engineer: student club page
  tech('A student club wants a page that lists its events, is styled in the club’s colors, and has a sign-up counter. Which technology does the list of events?', 'HTML'),
  tech('On the club page, which technology does the club’s colors and layout?', 'CSS'),
  tech('On the club page, which technology does the live sign-up counter?', 'JavaScript'),
  mc('Which change would make the club page easier to read on a phone (responsive design)?', 0, [
    'Use a layout that re-flows to one column on small screens.',
    'Use a fixed wide layout that must be scrolled sideways.',
    'Remove all colors from the page.',
    'Hide the events list on phones.',
  ]),
  mc('Which semantic-HTML choice would help a screen reader on the club page?', 3, [
    'Put every part of the page in plain boxes.',
    'Make all text the same size.',
    'Remove the headings and links.',
    'Use <header> for the top, <nav> for navigation, and <main> for the body.',
  ]),
  mc('Should the club separate HTML, CSS, and JavaScript into their proper roles?', 1, [
    'No, one technology can do structure, appearance, and behavior equally well.',
    'Yes, each has an independent role, so the page is easier to build, change, and understand.',
    'No, because separating them makes the page impossible to display.',
    'Yes, but only because it makes the page load faster in every case.',
  ]),

  // In a new context: news site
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

  // Exercise 2: fill in the blanks (a)-(d)
  mc('Web pages are mainly composed of three technologies: (a) ____, which defines the structure of the page.', 0, ['HTML', 'CSS', 'JavaScript', 'HTTP']),
  mc('Web pages are mainly composed of three technologies: (b) ____, which specifies the appearance.', 2, ['HTML', 'JavaScript', 'CSS', 'API']),
  mc('Web pages are mainly composed of three technologies: (c) ____, which adds behavior and interactivity.', 1, ['CSS', 'JavaScript', 'HTML', 'JSON']),
  mc('The concept of adjusting the layout according to different screen sizes such as PCs, smartphones, and tablets is called (d) ____.', 3, ['semantic HTML', 'a framework', 'accessibility', 'responsive design']),

  // Exercise 3 (1): which technology?
  tech('Which technology is used for describing the structure of headings and paragraphs?', 'HTML'),
  tech('Which technology is used for changing the color and size of text?', 'CSS'),
  tech('Which technology is used for updating part of the screen when a button is pressed?', 'JavaScript'),
  tech('Which technology is used for placing images and links?', 'HTML'),
  tech('Which technology is used for setting the background color of the entire page?', 'CSS'),
  tech('Which technology is used for validating the contents entered into a form?', 'JavaScript'),

  // Exercise 3 (2)
  mc('Choose the one that most appropriately describes the reason responsive design is needed.', 1, [
    'To improve the display speed of websites',
    'Because websites are accessed from various devices such as PCs, smartphones, and tablets',
    'To raise rankings in search engines',
    'To add behavior to web pages',
  ]),

  // Exam-style question: library page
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
  if (await prisma.lesson.findFirst({ where: { chapterId: CHAPTER_ID, type: 'GAME' } })) {
    console.log('Game already exists in this chapter, aborting');
    return;
  }
  const lesson = await prisma.lesson.create({
    data: { chapterId: CHAPTER_ID, title: 'Game 10', titleAr: 'Game 10', type: 'GAME', order: 2 },
  });
  const game = await prisma.lessonGame.create({ data: { lessonId: lesson.id, defaultTimerSeconds: 25 } });
  const mirrored: Array<Record<string, unknown>> = [];
  for (let i = 0; i < questions.length; i++) {
    const { type, question, points, ...rest } = questions[i] as { type: string; question: string; points: number };
    const row = await prisma.gameQuestion.create({
      data: { gameId: game.id, type, question, points, order: i, options: JSON.stringify(rest) },
    });
    mirrored.push({ id: row.id, type, question, points, ...rest });
  }
  // The content editor reads questions from Lesson.content; without this the preview is empty and "Save All" would wipe the game.
  await prisma.lesson.update({
    where: { id: lesson.id },
    data: { content: JSON.stringify({ settings: { defaultTimerSeconds: 25 }, questions: mirrored }) },
  });
  console.log('Game 10 created with', questions.length, 'questions, lesson', lesson.id);
}
main().finally(() => prisma.$disconnect());
