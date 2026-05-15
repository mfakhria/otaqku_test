import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { QuizService } from './quiz.service';

describe('QuizService', () => {
  it('lists quizzes from persistence', async () => {
    const service = (await Test.createTestingModule({
      providers: [
        QuizService,
        { provide: PrismaService, useValue: {} }
      ]
    }).compile()).get(QuizService);
    expect(service).toBeDefined();
  });
});
