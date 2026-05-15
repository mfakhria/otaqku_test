import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const quizzes = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    title: 'General Knowledge Challenge',
    description: 'Five-category benchmark quiz for otaQku technical test.',
    questions: [
      {
        text: 'Which planet is known as the Red Planet?',
        category: 'Science',
        points: 20,
        correctOption: 'B',
        order: 1,
        options: [{ label: 'A', text: 'Venus' }, { label: 'B', text: 'Mars' }, { label: 'C', text: 'Jupiter' }, { label: 'D', text: 'Mercury' }]
      },
      {
        text: 'Who painted the Mona Lisa?',
        category: 'Arts',
        points: 20,
        correctOption: 'A',
        order: 2,
        options: [{ label: 'A', text: 'Leonardo da Vinci' }, { label: 'B', text: 'Pablo Picasso' }, { label: 'C', text: 'Vincent van Gogh' }, { label: 'D', text: 'Claude Monet' }]
      },
      {
        text: 'What is the capital city of Japan?',
        category: 'Geography',
        points: 20,
        correctOption: 'C',
        order: 3,
        options: [{ label: 'A', text: 'Seoul' }, { label: 'B', text: 'Kyoto' }, { label: 'C', text: 'Tokyo' }, { label: 'D', text: 'Osaka' }]
      },
      {
        text: 'In which year did the first moon landing happen?',
        category: 'History',
        points: 20,
        correctOption: 'D',
        order: 4,
        options: [{ label: 'A', text: '1959' }, { label: 'B', text: '1965' }, { label: 'C', text: '1972' }, { label: 'D', text: '1969' }]
      },
      {
        text: 'Which data structure uses FIFO ordering?',
        category: 'Technology',
        points: 20,
        correctOption: 'B',
        order: 5,
        options: [{ label: 'A', text: 'Stack' }, { label: 'B', text: 'Queue' }, { label: 'C', text: 'Tree' }, { label: 'D', text: 'Graph' }]
      }
    ]
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    title: 'Frontend Fundamentals Sprint',
    description: 'Test your HTML, CSS, React, accessibility, and web performance basics.',
    questions: [
      {
        text: 'Which HTML element is best for primary page navigation?',
        category: 'HTML',
        points: 20,
        correctOption: 'C',
        order: 1,
        options: [{ label: 'A', text: '<section>' }, { label: 'B', text: '<aside>' }, { label: 'C', text: '<nav>' }, { label: 'D', text: '<article>' }]
      },
      {
        text: 'Which CSS property controls spacing inside an element border?',
        category: 'CSS',
        points: 20,
        correctOption: 'A',
        order: 2,
        options: [{ label: 'A', text: 'padding' }, { label: 'B', text: 'margin' }, { label: 'C', text: 'outline' }, { label: 'D', text: 'gap' }]
      },
      {
        text: 'In React, which hook is commonly used for component state?',
        category: 'React',
        points: 20,
        correctOption: 'B',
        order: 3,
        options: [{ label: 'A', text: 'useMemo' }, { label: 'B', text: 'useState' }, { label: 'C', text: 'useRef' }, { label: 'D', text: 'useCallback' }]
      },
      {
        text: 'Which attribute improves accessibility for images?',
        category: 'Accessibility',
        points: 20,
        correctOption: 'D',
        order: 4,
        options: [{ label: 'A', text: 'src' }, { label: 'B', text: 'href' }, { label: 'C', text: 'target' }, { label: 'D', text: 'alt' }]
      },
      {
        text: 'Which metric focuses on visual loading performance?',
        category: 'Performance',
        points: 20,
        correctOption: 'C',
        order: 5,
        options: [{ label: 'A', text: 'CLS' }, { label: 'B', text: 'INP' }, { label: 'C', text: 'LCP' }, { label: 'D', text: 'TTFB only' }]
      }
    ]
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    title: 'Backend & Database Mastery',
    description: 'Assess REST APIs, authentication, SQL, transactions, and server reliability.',
    questions: [
      {
        text: 'Which HTTP method is typically used to create a new resource?',
        category: 'API Design',
        points: 20,
        correctOption: 'A',
        order: 1,
        options: [{ label: 'A', text: 'POST' }, { label: 'B', text: 'GET' }, { label: 'C', text: 'HEAD' }, { label: 'D', text: 'OPTIONS' }]
      },
      {
        text: 'What is the main purpose of hashing a password?',
        category: 'Security',
        points: 20,
        correctOption: 'D',
        order: 2,
        options: [{ label: 'A', text: 'Make it shorter' }, { label: 'B', text: 'Speed up login' }, { label: 'C', text: 'Make it public' }, { label: 'D', text: 'Avoid storing the raw password' }]
      },
      {
        text: 'Which SQL clause filters grouped aggregate results?',
        category: 'SQL',
        points: 20,
        correctOption: 'B',
        order: 3,
        options: [{ label: 'A', text: 'WHERE' }, { label: 'B', text: 'HAVING' }, { label: 'C', text: 'ORDER BY' }, { label: 'D', text: 'LIMIT' }]
      },
      {
        text: 'Which ACID property ensures all operations in a transaction succeed or fail together?',
        category: 'Transactions',
        points: 20,
        correctOption: 'A',
        order: 4,
        options: [{ label: 'A', text: 'Atomicity' }, { label: 'B', text: 'Consistency' }, { label: 'C', text: 'Isolation' }, { label: 'D', text: 'Durability' }]
      },
      {
        text: 'Which practice helps monitor production server health?',
        category: 'Reliability',
        points: 20,
        correctOption: 'C',
        order: 5,
        options: [{ label: 'A', text: 'Disable logs' }, { label: 'B', text: 'Ignore errors' }, { label: 'C', text: 'Use health checks and metrics' }, { label: 'D', text: 'Store secrets in code' }]
      }
    ]
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    title: 'Product Thinking & Analytics',
    description: 'Evaluate product metrics, experiments, user research, prioritization, and retention.',
    questions: [
      {
        text: 'Which metric best measures how many users keep coming back over time?',
        category: 'Retention',
        points: 20,
        correctOption: 'B',
        order: 1,
        options: [{ label: 'A', text: 'Page size' }, { label: 'B', text: 'Retention rate' }, { label: 'C', text: 'Color contrast' }, { label: 'D', text: 'Server CPU model' }]
      },
      {
        text: 'What is the goal of an A/B test?',
        category: 'Experimentation',
        points: 20,
        correctOption: 'D',
        order: 2,
        options: [{ label: 'A', text: 'Ship two bugs' }, { label: 'B', text: 'Avoid measurement' }, { label: 'C', text: 'Remove all users' }, { label: 'D', text: 'Compare variants with data' }]
      },
      {
        text: 'Which method is best for discovering user pain points directly?',
        category: 'Research',
        points: 20,
        correctOption: 'A',
        order: 3,
        options: [{ label: 'A', text: 'User interviews' }, { label: 'B', text: 'Minifying CSS' }, { label: 'C', text: 'Changing database indexes' }, { label: 'D', text: 'Restarting servers' }]
      },
      {
        text: 'In prioritization, what does ICE usually stand for?',
        category: 'Prioritization',
        points: 20,
        correctOption: 'C',
        order: 4,
        options: [{ label: 'A', text: 'Input, Code, Export' }, { label: 'B', text: 'Issue, Cost, Error' }, { label: 'C', text: 'Impact, Confidence, Ease' }, { label: 'D', text: 'Index, Cache, Execute' }]
      },
      {
        text: 'Which event is most useful for analyzing a checkout funnel?',
        category: 'Analytics',
        points: 20,
        correctOption: 'B',
        order: 5,
        options: [{ label: 'A', text: 'Random mouse movement only' }, { label: 'B', text: 'Completed purchase' }, { label: 'C', text: 'Operating system logo' }, { label: 'D', text: 'Editor font size' }]
      }
    ]
  }
];

async function main() {
  for (const quiz of quizzes) {
    const seededQuiz = await prisma.quiz.upsert({
      where: { id: quiz.id },
      update: {
        title: quiz.title,
        description: quiz.description
      },
      create: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description
      }
    });

    await prisma.question.deleteMany({ where: { quizId: quiz.id } });

    for (const question of quiz.questions) {
      await prisma.question.create({
        data: {
          quizId: seededQuiz.id,
          text: question.text,
          category: question.category,
          points: question.points,
          correctOption: question.correctOption,
          order: question.order,
          options: { create: question.options }
        }
      });
    }

    console.log(`Seeded quiz ${seededQuiz.title}`);
  }

  await prisma.user.upsert({
    where: { email: 'demo@otaqku.test' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@otaqku.test',
      passwordHash: await hash('password123', 10)
    }
  });

  console.log(`Seed complete: ${quizzes.length} quizzes available.`);
}

main().finally(async () => prisma.$disconnect());
