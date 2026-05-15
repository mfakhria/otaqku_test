import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

type CategoryScore = { category: string; score: number; maxScore: number; percentage: number };

@Injectable()
export class QuizService {
  constructor(private readonly prisma: PrismaService) {}

  listQuizzes() {
    return this.prisma.quiz.findMany({
      select: { id: true, title: true, description: true, _count: { select: { questions: true } } },
      orderBy: { createdAt: 'asc' }
    });
  }

  async getQuiz(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } }
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    return {
      ...quiz,
      questions: quiz.questions.map(({ correctOption, ...question }) => question)
    };
  }

  async submit(userId: string, quizId: string, dto: SubmitQuizDto) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } }
    });
    if (!quiz) throw new NotFoundException('Quiz not found');

    const selected = new Map(dto.answers.map((answer) => [answer.questionId, answer.selectedOption]));
    const answerRows = quiz.questions.map((question) => {
      const selectedOption = selected.get(question.id) ?? '';
      const isCorrect = selectedOption === question.correctOption;
      return {
        questionId: question.id,
        selectedOption,
        correctOption: question.correctOption,
        isCorrect,
        pointsAwarded: isCorrect ? question.points : 0,
        category: question.category
      };
    });

    const score = answerRows.reduce((sum, answer) => sum + answer.pointsAwarded, 0);
    const maxScore = quiz.questions.reduce((sum, question) => sum + question.points, 0);
    const percentage = Math.round((score / maxScore) * 10000) / 100;
    const tier = this.tier(percentage);

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        score,
        maxScore,
        percentage,
        tier,
        answers: { create: answerRows }
      }
    });

    return this.getAttempt(userId, attempt.id);
  }

  history(userId: string) {
    return this.prisma.quizAttempt.findMany({
      where: { userId },
      include: { quiz: { select: { title: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getAttempt(userId: string, id: string) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        quiz: { select: { title: true, description: true } },
        answers: { include: { question: { include: { options: true } } }, orderBy: { question: { order: 'asc' } } }
      }
    });
    if (!attempt) throw new NotFoundException('Attempt not found');
    if (attempt.userId !== userId) throw new ForbiddenException('Cannot access another user report');

    const categories = this.categoryScores(attempt.answers.map((answer) => ({
      category: answer.category,
      score: answer.pointsAwarded,
      maxScore: answer.question.points
    })));

    return {
      ...attempt,
      categories,
      insights: this.insights(categories),
      answers: attempt.answers.map((answer) => ({
        id: answer.id,
        questionId: answer.questionId,
        text: answer.question.text,
        category: answer.category,
        options: answer.question.options,
        selectedOption: answer.selectedOption,
        correctOption: answer.correctOption,
        isCorrect: answer.isCorrect,
        pointsAwarded: answer.pointsAwarded,
        maxPoints: answer.question.points
      }))
    };
  }

  private tier(percentage: number) {
    if (percentage >= 80) return 'Advanced';
    if (percentage >= 60) return 'Intermediate';
    return 'Beginner';
  }

  private categoryScores(rows: { category: string; score: number; maxScore: number }[]): CategoryScore[] {
    const grouped = new Map<string, { score: number; maxScore: number }>();
    for (const row of rows) {
      const current = grouped.get(row.category) ?? { score: 0, maxScore: 0 };
      current.score += row.score;
      current.maxScore += row.maxScore;
      grouped.set(row.category, current);
    }
    return [...grouped.entries()].map(([category, value]) => ({
      category,
      score: value.score,
      maxScore: value.maxScore,
      percentage: Math.round((value.score / value.maxScore) * 10000) / 100
    }));
  }

  private insights(categories: CategoryScore[]) {
    const sorted = [...categories].sort((a, b) => b.percentage - a.percentage);
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];
    return {
      strongestArea: strongest ? `Strongest area: ${strongest.category}` : 'No strongest area yet',
      focusArea: weakest ? `Focus area: ${weakest.category}` : 'No focus area yet',
      summary: strongest && weakest
        ? `Keep leveraging ${strongest.category}; review ${weakest.category} to lift your next attempt.`
        : 'Complete more quiz sections to unlock insights.'
    };
  }
}
