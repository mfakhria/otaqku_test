import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsString, ValidateNested } from 'class-validator';

export class AnswerDto {
  @IsString()
  questionId!: string;

  @IsString()
  selectedOption!: string;
}

export class SubmitQuizDto {
  @IsArray()
  @ArrayMinSize(5)
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers!: AnswerDto[];
}
