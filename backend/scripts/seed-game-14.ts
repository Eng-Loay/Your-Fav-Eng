import { PrismaClient } from '@prisma/client';
import { randomUUID as id } from 'crypto';

const prisma = new PrismaClient();
const CHAPTER_ID = '500ec372-de8e-4fba-be0f-ef624693eb05'; // The Iterative Improvement Process for Websites

const tf = (question: string, correct: boolean) => ({ type: 'tf', question, points: 5, correct });
const mc = (question: string, correct: number, texts: string[]) => ({
  type: 'mc', question, points: 10,
  options: texts.map((text, i) => ({ id: id(), text, isCorrect: i === correct })),
});

const STEPS = ['Empathize', 'Define', 'Ideate', 'Prototype', 'Test'];
const dtStep = (question: string, correct: 'Empathize' | 'Define' | 'Ideate' | 'Prototype' | 'Test') =>
  mc(question, STEPS.indexOf(correct), STEPS);

const questions = [
  // Worked example (1): true or false
  tf('The PDCA cycle is a method that repeats the four steps Plan → Do → Check → Act.', true),
  tf("Design thinking is a way of thinking that solves problems from the developer's perspective.", false),
  tf('In A/B testing, it is important to change only one element at a time.', true),
  tf('The PDCA cycle is a method that is complete after one execution.', false),

  // Worked example (2): which design thinking step?
  dtStep("Which design thinking step is this? Understand the user's challenges and needs.", 'Empathize'),
  dtStep('Which design thinking step is this? Clarify the problem to be solved.', 'Define'),
  dtStep('Which design thinking step is this? Generate many ideas.', 'Ideate'),
  dtStep('Which design thinking step is this? Quickly create a prototype.', 'Prototype'),
  dtStep('Which design thinking step is this? Have users try the prototype.', 'Test'),

  // Try 1: key terms
  mc('What is the term for the improvement method that repeats the four steps Plan → Do → Check → Act?', 0, [
    'PDCA cycle', 'Design thinking', 'A/B testing', 'Heuristic evaluation',
  ]),
  mc('What is the term for the way of thinking for discovering problems and generating solutions from the perspective of the user?', 1, [
    'PDCA cycle', 'Design thinking', 'Web analytics', 'A/B testing',
  ]),
  mc('What is the term for the method in which two patterns are prepared and compared with data to see which is more effective?', 2, [
    'Usability testing', 'Wireframe', 'A/B testing', 'Persona',
  ]),
  mc('Which shows the five steps of design thinking in the correct order?', 3, [
    'Define → Empathize → Prototype → Ideate → Test',
    'Ideate → Define → Empathize → Test → Prototype',
    'Test → Prototype → Ideate → Define → Empathize',
    'Empathize → Define → Ideate → Prototype → Test',
  ]),

  // Try 2
  mc('Choose the one that corresponds to "Check" in the PDCA cycle.', 2, [
    'Set the goal of reducing the bounce rate by 10%.',
    'Change the design of the homepage.',
    'Measure the bounce rate after the change.',
    'Consider another improvement measure.',
  ]),
  mc('Choose the one that is NOT an appropriate way of conducting A/B testing.', 1, [
    'Prepare two patterns and compare them.',
    'Change multiple elements at the same time.',
    'Make decisions only after collecting a sufficient amount of data.',
    'Show each pattern to actual users.',
  ]),

  // Pause & think
  mc('In A/B testing, why should you change only one element at a time?', 0, [
    'So you can tell which change caused the difference in the results.',
    'Because changing more elements makes the page load slower.',
    'Because A/B testing only works on button colors.',
    'So the test can be finished after the first few clicks.',
  ]),

  // Exercise 2: fill in the blanks (a)-(f)
  mc('As a method for improving websites, there is the (a) ____ cycle, which repeats four steps.', 0, [
    'PDCA', 'design thinking', 'A/B', 'CRAP',
  ]),
  mc('The PDCA cycle has (b) ____, the step in which goals are set.', 0, ['Plan', 'Do', 'Check', 'Act']),
  mc('The PDCA cycle has (c) ____, the step in which the plan is executed.', 1, ['Plan', 'Do', 'Check', 'Act']),
  mc('The PDCA cycle has (d) ____, the step in which results are measured.', 2, ['Plan', 'Do', 'Check', 'Act']),
  mc('The PDCA cycle has (e) ____, the step in which improvement measures are considered.', 3, ['Plan', 'Do', 'Check', 'Act']),
  mc('(f) ____, in which two patterns are prepared and compared with data to see which is more effective, is a useful method.', 2, [
    'Heuristic evaluation', 'Design thinking', 'A/B testing', 'Web analytics',
  ]),

  // Exercise 3
  mc('Choose the one that most appropriately describes design thinking.', 1, [
    'A method that uses numerical data to analyze website usage.',
    'A way of thinking that leads to discovering problems and generating solutions from the perspective of the user.',
    'A method in which experts identify UI problems based on rules of thumb.',
    'A method of creating a blueprint that roughly shows the layout of a web page.',
  ]),
  mc('Choose the one that most appropriately describes the concept of the website improvement process.', 2, [
    'If a perfect website is built initially, no improvement is needed.',
    'It is enough to improve only the visual design.',
    'It is important to gradually improve by repeating evaluation and improvement.',
    'All improvements should be done with A/B testing alone.',
  ]),
];

async function main() {
  if (await prisma.lesson.findFirst({ where: { chapterId: CHAPTER_ID, type: 'GAME' } })) {
    console.log('Game already exists in this chapter, aborting');
    return;
  }
  const lesson = await prisma.lesson.create({
    data: { chapterId: CHAPTER_ID, title: 'Game 14', titleAr: 'Game 14', type: 'GAME', order: 2 },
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
  console.log('Game 14 created with', questions.length, 'questions, lesson', lesson.id);
}
main().finally(() => prisma.$disconnect());
