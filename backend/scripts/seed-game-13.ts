import { PrismaClient } from '@prisma/client';
import { randomUUID as id } from 'crypto';

const prisma = new PrismaClient();
const CHAPTER_ID = '33536e11-d0ea-485d-a07b-3c73d53739e6'; // Methods for Evaluating Websites

const tf = (question: string, correct: boolean) => ({ type: 'tf', question, points: 5, correct });
const mc = (question: string, correct: number, texts: string[]) => ({
  type: 'mc', question, points: 10,
  options: texts.map((text, i) => ({ id: id(), text, isCorrect: i === correct })),
});

const INDICATORS = ['PV (Page View)', 'Bounce rate', 'Conversion rate'];
const indicator = (question: string, correct: 'PV (Page View)' | 'Bounce rate' | 'Conversion rate') =>
  mc(question, INDICATORS.indexOf(correct), INDICATORS);

const KINDS = ['Qualitative evaluation', 'Quantitative evaluation'];
const kind = (question: string, correct: 'Qualitative' | 'Quantitative') =>
  mc(question, correct === 'Qualitative' ? 0 : 1, KINDS);

const questions = [
  // Worked example (1): true or false
  tf('Qualitative evaluation is a method that uses numerical data to evaluate quantitatively.', false),
  tf('PV (Page View) is an indicator showing the number of times a page has been viewed.', true),
  tf('The bounce rate is an indicator showing the proportion of visits that achieved a target action.', false),
  tf('Heuristic evaluation is a method in which experts identify UI problems based on rules of thumb.', true),

  // Worked example (2): match each description with an indicator
  indicator('Which indicator is this? The number of times a page has been viewed.', 'PV (Page View)'),
  indicator('Which indicator is this? The proportion of visits that ended after viewing only the first page.', 'Bounce rate'),
  indicator('Which indicator is this? The proportion of visits that achieved a target action.', 'Conversion rate'),

  // Try 1: key terms
  mc('What is the term for the method that evaluates qualitatively by observing user voices and behavior?', 0, [
    'Qualitative evaluation', 'Quantitative evaluation', 'Web analytics', 'A/B testing',
  ]),
  mc('What is the term for the method that evaluates quantitatively using numerical data?', 1, [
    'Qualitative evaluation', 'Quantitative evaluation', 'Heuristic evaluation', 'Interviews',
  ]),
  mc('What is the two-letter abbreviation for the indicator showing the number of times a page has been viewed?', 2, [
    'UI', 'UX', 'PV', 'CV',
  ]),
  mc('What is the term for the method in which experts identify UI problems based on rules of thumb?', 3, [
    'Usability testing', 'Web analytics', 'A/B testing', 'Heuristic evaluation',
  ]),

  // Try 2 (1): choose all quantitative methods (as a single choice)
  mc('Which terms are BOTH part of quantitative evaluation methods? (Usability testing, Web analytics, Interviews, A/B testing)', 1, [
    'Usability testing and Interviews',
    'Web analytics and A/B testing',
    'Usability testing and Web analytics',
    'Interviews and A/B testing',
  ]),
  // Try 2 (2)
  mc('Choose the one that most appropriately describes the conversion rate.', 2, [
    'The proportion of times a page has been viewed',
    'The proportion of visits that ended after viewing only the first page',
    'The proportion of visits that achieved a target action (product purchase, member registration, etc.)',
    'The proportion of viewed pages relative to the total number of pages on the site',
  ]),

  // Pause & think: numbers vs. people's words
  mc('Of usability testing, web analytics, interviews, and A/B testing, which rely on numbers and which on people\'s words?', 3, [
    'All four rely on numbers.',
    'Usability testing and interviews rely on numbers; web analytics and A/B testing rely on people\'s words.',
    'All four rely on people\'s words.',
    'Web analytics and A/B testing rely on numbers; usability testing and interviews rely on people\'s words and behavior.',
  ]),

  // Exam-style question
  mc('Why should a website team use both qualitative and quantitative evaluation rather than only one?', 0, [
    'Numbers show how much is happening (e.g. a high bounce rate), and users\' voices show why it happens, so together they show the problem and its cause.',
    'Because numbers alone already explain why users behave as they do.',
    'Because qualitative evaluation never needs real users.',
    'Because using two methods always makes the site load faster.',
  ]),

  // Exercise 2: fill in the blanks (a)-(e)
  mc('Methods for evaluating a website include (a) ____ evaluation, which observes user voices and behavior.', 0, [
    'qualitative', 'quantitative', 'heuristic', 'A/B',
  ]),
  mc('Methods for evaluating a website include (b) ____ evaluation, which analyzes using numerical data.', 1, [
    'qualitative', 'quantitative', 'heuristic', 'usability',
  ]),
  mc('A typical indicator used in quantitative evaluation is (c) ____, which shows the number of times a page has been viewed.', 0, [
    'PV', 'bounce rate', 'conversion rate', 'UI',
  ]),
  mc('(d) ____ shows the proportion of visits that ended after viewing only the first page.', 1, [
    'PV', 'bounce rate', 'conversion rate', 'access count',
  ]),
  mc('(e) ____ shows the proportion of visits that achieved a target action.', 2, [
    'PV', 'bounce rate', 'conversion rate', 'time spent',
  ]),

  // Exercise 3 (1): qualitative or quantitative?
  kind('Have users actually explore the website and observe its usability. Which type of evaluation is this?', 'Qualitative'),
  kind('Tally the access counts and page views of the website. Which type of evaluation is this?', 'Quantitative'),
  kind('Interview users to hear their impressions and improvement requests. Which type of evaluation is this?', 'Qualitative'),

  // Exercise 3 (2)
  mc('Choose the one that most appropriately describes heuristic evaluation.', 2, [
    'A method in which users explore the site and usability is observed',
    'A method in which numerical data is tallied and site usage is analyzed',
    'A method in which experts identify UI problems based on rules of thumb',
    'A method in which two patterns are prepared and compared with data to see which is more effective',
  ]),

  // Challenge: high bounce rate
  mc('A page has a high bounce rate. Which short QUALITATIVE test would best reveal the cause?', 1, [
    'Count the page views again for another week.',
    'Watch a few users open the page and say what they think; note where they get confused or leave, then fix that first (e.g. an unclear headline or a hidden next step).',
    'Compare the bounce rate with last month\'s number.',
    'Increase the number of pages on the site.',
  ]),

  // Key takeaway
  tf('Quantitative evaluation (PV, bounce rate, conversion rate) shows how much; qualitative evaluation (usability tests, interviews, heuristic checks) shows why.', true),
  tf('To evaluate a site clearly, it is best to use only quantitative evaluation and ignore users\' voices.', false),
];

async function main() {
  if (await prisma.lesson.findFirst({ where: { chapterId: CHAPTER_ID, type: 'GAME' } })) {
    console.log('Game already exists in this chapter, aborting');
    return;
  }
  const lesson = await prisma.lesson.create({
    data: { chapterId: CHAPTER_ID, title: 'Game 13', titleAr: 'Game 13', type: 'GAME', order: 2 },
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
  console.log('Game 13 created with', questions.length, 'questions, lesson', lesson.id);
}
main().finally(() => prisma.$disconnect());
