import { Module } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { QuizController } from './quiz.controller';
import { QuizService } from './quiz.service';

@Module({ controllers: [QuizController], providers: [QuizService, PdfService] })
export class QuizModule {}
