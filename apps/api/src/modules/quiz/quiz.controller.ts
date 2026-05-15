import { Body, Controller, Get, Header, Param, Post, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { PdfService } from './pdf.service';
import { QuizService } from './quiz.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class QuizController {
  constructor(private readonly quizService: QuizService, private readonly pdfService: PdfService) {}

  @Get('quizzes')
  quizzes() {
    return this.quizService.listQuizzes();
  }

  @Get('quizzes/:id')
  quiz(@Param('id') id: string) {
    return this.quizService.getQuiz(id);
  }

  @Post('quizzes/:id/submit')
  submit(@CurrentUser() user: { sub: string }, @Param('id') id: string, @Body() dto: SubmitQuizDto) {
    return this.quizService.submit(user.sub, id, dto);
  }

  @Get('attempts')
  attempts(@CurrentUser() user: { sub: string }) {
    return this.quizService.history(user.sub);
  }

  @Get('attempts/:id')
  attempt(@CurrentUser() user: { sub: string }, @Param('id') id: string) {
    return this.quizService.getAttempt(user.sub, id);
  }

  @Get('attempts/:id/pdf')
  @Header('Content-Type', 'application/pdf')
  async pdf(@CurrentUser() user: { sub: string }, @Param('id') id: string, @Res() res: Response) {
    const attempt = await this.quizService.getAttempt(user.sub, id);
    const buffer = await this.pdfService.generate(attempt);
    res.setHeader('Content-Disposition', `attachment; filename="otaqku-report-${id}.pdf"`);
    res.end(buffer);
  }
}
