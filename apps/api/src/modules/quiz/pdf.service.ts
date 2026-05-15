import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

type PdfAttempt = {
  user: { name: string; email: string };
  quiz: { title: string; description?: string };
  score: number;
  maxScore: number;
  percentage: number;
  tier: string;
  createdAt: string | Date;
  categories: { category: string; score: number; maxScore: number; percentage: number }[];
  insights: { strongestArea: string; focusArea: string; summary: string };
  answers: {
    text: string;
    category: string;
    selectedOption: string;
    correctOption: string;
    isCorrect: boolean;
    pointsAwarded: number;
    maxPoints: number;
  }[];
};

const COLORS = {
  ink: '#111111',
  paper: '#FAF9F6',
  white: '#FFFFFF',
  sun: '#FFDE59',
  pop: '#FF5C8A',
  mint: '#59F0C4',
  sky: '#7DD3FC',
  lavender: '#C4B5FD',
  muted: '#64748B',
  grid: '#E2E8F0'
};

@Injectable()
export class PdfService {
  private currentY = 0;
  private readonly margin = 45;
  private readonly contentWidth = 505;

  async generate(attempt: PdfAttempt): Promise<Buffer> {
    // Inisialisasi dokumen tanpa margin otomatis untuk kontrol penuh
    const doc = new PDFDocument({ 
      size: 'A4', 
      margin: 0, 
      bufferPages: true 
    });
    
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    const done = new Promise<Buffer>((resolve) => doc.on('end', () => resolve(Buffer.concat(chunks))));

    // --- HALAMAN 1: DASHBOARD ---
    // Jangan panggil doc.addPage() di sini karena PDFKit otomatis membuat hal. 1
    this.drawBackground(doc);
    this.drawHero(doc, attempt);
    
    this.currentY = 210;
    this.drawSummaryCards(doc, attempt);
    
    this.currentY = 290;
    this.drawCategorySection(doc, attempt.categories);
    
    this.currentY = 470;
    this.drawInsightsSection(doc, attempt.insights);

    // --- HALAMAN 2+: QUESTIONS ---
    this.drawQuestionBreakdown(doc, attempt);

    // --- FOOTER GLOBAL ---
    this.drawFooter(doc);

    doc.end();
    return done;
  }

  private drawBackground(doc: PDFKit.PDFDocument) {
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.paper);
    doc.save().lineWidth(0.5).strokeColor(COLORS.grid);
    for (let x = 0; x <= doc.page.width; x += 30) doc.moveTo(x, 0).lineTo(x, doc.page.height).stroke();
    for (let y = 0; y <= doc.page.height; y += 30) doc.moveTo(0, y).lineTo(doc.page.width, y).stroke();
    doc.restore();
  }

  private drawHero(doc: PDFKit.PDFDocument, attempt: PdfAttempt) {
    const y = 45;
    this.neoBox(doc, this.margin, y, this.contentWidth, 140, COLORS.sun, 8);
    
    doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(26).text('otaQku PERFORMANCE', 70, y + 30, { width: 320 });
    doc.fontSize(12).font('Helvetica').text('Hasil Analisis Penilaian Mandiri', 70, y + 65);

    // Badge Skor Besar
    this.neoBox(doc, 390, y + 20, 125, 100, COLORS.white, 6);
    doc.fillColor(COLORS.pop).font('Helvetica-Bold').fontSize(32).text(`${attempt.percentage}%`, 390, y + 45, { width: 125, align: 'center' });
    doc.fillColor(COLORS.ink).fontSize(10).text(attempt.tier.toUpperCase(), 390, y + 85, { width: 125, align: 'center' });

    // Informasi Meta
    doc.fillColor(COLORS.muted).fontSize(9).font('Helvetica-Bold');
    doc.text(`PESERTA: ${attempt.user.name.toUpperCase()}`, 70, y + 115);
    doc.text(`TANGGAL: ${this.formatDate(attempt.createdAt)}`, 230, y + 115);
  }

  private drawSummaryCards(doc: PDFKit.PDFDocument, attempt: PdfAttempt) {
    const cardW = (this.contentWidth - 20) / 3;
    const stats = [
      { label: 'POIN', val: `${attempt.score}/${attempt.maxScore}`, col: COLORS.white },
      { label: 'AKURASI', val: `${attempt.percentage}%`, col: COLORS.sky },
      { label: 'LEVEL', val: attempt.tier, col: COLORS.mint }
    ];

    stats.forEach((s, i) => {
      const x = this.margin + i * (cardW + 10);
      this.neoBox(doc, x, this.currentY, cardW, 60, s.col, 4);
      doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(8).text(s.label, x + 12, this.currentY + 15);
      doc.fillColor(COLORS.ink).fontSize(16).text(s.val, x + 12, this.currentY + 30, { width: cardW - 20 });
    });
  }

  private drawCategorySection(doc: PDFKit.PDFDocument, categories: PdfAttempt['categories']) {
    this.drawSectionTitle(doc, 'Analisis Per Kategori', this.currentY);
    this.currentY += 40;

    const boxH = Math.max(100, categories.length * 22 + 20);
    this.neoBox(doc, this.margin, this.currentY, this.contentWidth, boxH, COLORS.white, 6);
    
    let chartY = this.currentY + 15;
    categories.forEach((cat, i) => {
      doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(9).text(cat.category, 65, chartY + 5, { width: 100 });
      // Bar Chart
      doc.rect(170, chartY, 280, 16).lineWidth(1.5).stroke(COLORS.ink);
      if (cat.percentage > 0) {
        const colors = [COLORS.pop, COLORS.sun, COLORS.mint, COLORS.sky, COLORS.lavender];
        doc.rect(170, chartY, (cat.percentage / 100) * 280, 16).fill(colors[i % 5]).stroke(COLORS.ink);
      }
      doc.fillColor(COLORS.ink).text(`${cat.percentage}%`, 460, chartY + 5);
      chartY += 22;
    });
  }

  private drawInsightsSection(doc: PDFKit.PDFDocument, insights: PdfAttempt['insights']) {
    this.drawSectionTitle(doc, 'Insight & Rekomendasi', this.currentY + 140);
    this.currentY += 180;

    const boxW = (this.contentWidth - 15) / 2;
    // Box Kelebihan
    this.neoBox(doc, this.margin, this.currentY, boxW, 75, COLORS.mint, 5);
    doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(9).text('KELEBIHAN', 60, this.currentY + 15);
    doc.font('Helvetica').fontSize(10).text(insights.strongestArea, 60, this.currentY + 30, { width: boxW - 30 });

    // Box Perlu Belajar
    this.neoBox(doc, this.margin + boxW + 15, this.currentY, boxW, 75, COLORS.pop, 5);
    doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(9).text('PERLU BELAJAR', this.margin + boxW + 20, this.currentY + 15);
    doc.font('Helvetica').fontSize(10).text(insights.focusArea, this.margin + boxW + 20, this.currentY + 30, { width: boxW - 30 });

    this.currentY += 95;
    const summaryH = doc.heightOfString(insights.summary, { width: 460 }) + 30;
    this.neoBox(doc, this.margin, this.currentY, this.contentWidth, summaryH, COLORS.white, 5);
    doc.fillColor(COLORS.ink).font('Helvetica').fontSize(10).text(insights.summary, 65, this.currentY + 15, { width: 460, lineGap: 2 });
  }

  private drawQuestionBreakdown(doc: PDFKit.PDFDocument, attempt: PdfAttempt) {
    doc.addPage();
    this.drawBackground(doc);
    this.currentY = 45;
    this.drawSectionTitle(doc, 'Detail Jawaban', this.currentY);
    this.currentY += 50;

    attempt.answers.forEach((ans, i) => {
      const textH = doc.heightOfString(ans.text, { width: 440, lineGap: 2 });
      const boxH = textH + 65;

      // Cek sisa halaman
      if (this.currentY + boxH > 750) {
        doc.addPage();
        this.drawBackground(doc);
        this.currentY = 45;
        this.drawSectionTitle(doc, 'Detail Jawaban (Lanjutan)', this.currentY);
        this.currentY += 50;
      }

      this.neoBox(doc, this.margin, this.currentY, this.contentWidth, boxH, ans.isCorrect ? COLORS.white : '#FFF1F2', 4);
      this.pill(doc, 60, this.currentY + 15, 35, 18, `Q${i + 1}`, ans.isCorrect ? COLORS.mint : COLORS.pop);
      
      doc.fillColor(COLORS.muted).font('Helvetica-Bold').fontSize(8).text(ans.category.toUpperCase(), 105, this.currentY + 20);
      doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(10).text(ans.text, 65, this.currentY + 40, { width: 440, lineGap: 2 });
      
      const footerY = this.currentY + boxH - 22;
      doc.fontSize(8).font('Helvetica').fillColor(ans.isCorrect ? '#059669' : '#E11D48').text(ans.isCorrect ? '✓ BENAR' : '✗ PERLU REVIEW', 65, footerY);
      doc.fillColor(COLORS.muted).text(`Jawaban: ${ans.selectedOption}  |  Kunci: ${ans.correctOption}`, 160, footerY, { width: 300 });

      this.currentY += boxH + 15;
    });
  }

  private drawSectionTitle(doc: PDFKit.PDFDocument, title: string, y: number) {
    doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(14).text(title.toUpperCase(), this.margin, y);
    doc.rect(this.margin, y + 18, 40, 4).fill(COLORS.ink);
  }

  private drawFooter(doc: PDFKit.PDFDocument) {
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc.rect(0, 805, doc.page.width, 37).fill(COLORS.ink);
      doc.fillColor(COLORS.white).font('Helvetica-Bold').fontSize(8).text('otaQku OFFICIAL REPORT', 45, 818);
      doc.text(`HALAMAN ${i + 1} / ${range.count}`, 450, 818, { align: 'right', width: 100 });
    }
  }

  private neoBox(doc: PDFKit.PDFDocument, x: number, y: number, w: number, h: number, fill: string, shadow = 6) {
    doc.save();
    doc.rect(x + shadow, y + shadow, w, h).fill(COLORS.ink);
    doc.rect(x, y, w, h).lineWidth(2).fillAndStroke(fill, COLORS.ink);
    doc.restore();
  }

  private pill(doc: PDFKit.PDFDocument, x: number, y: number, w: number, h: number, text: string, fill: string) {
    doc.save();
    doc.rect(x, y, w, h).lineWidth(1.5).fillAndStroke(fill, COLORS.ink);
    doc.fillColor(COLORS.ink).font('Helvetica-Bold').fontSize(8).text(text, x, y + (h/2 - 4), { width: w, align: 'center' });
    doc.restore();
  }

  private formatDate(value: string | Date) {
    return new Date(value).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric'
    }).toUpperCase();
  }
}