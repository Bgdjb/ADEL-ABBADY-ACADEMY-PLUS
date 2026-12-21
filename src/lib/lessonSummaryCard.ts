/**
 * كارت ملخص الدرس 🖼️ — بيرسم ملخص الدرس كصورة منسّقة على هوية الأكاديمية
 * (كحلي + تركواز + ذهبي) جوه الـcanvas، وبيرجّع PNG جاهز للتحميل أو الطباعة.
 *
 * كل حاجة محلية: مفيش سيرفر ولا مكتبة خارجية، والعربي بيترسم بالـRTL.
 */
import type { LessonSummary } from './curriculum';

const W = 1080;
const PAD = 56;
const INNER = W - PAD * 2;

const COLORS = {
  bg: '#f4faf9',
  card: '#ffffff',
  ink: '#0b2a3a',
  muted: '#5b7a78',
  teal: '#0f7d74',
  tealSoft: '#e8f7f4',
  gold: '#d4a017',
  navy: '#0b2a3a',
  red: '#b42318',
  redSoft: '#fdecea',
  line: '#dcebe8',
};

type Drawer = {
  ctx: CanvasRenderingContext2D;
  y: number;
};

function font(ctx: CanvasRenderingContext2D, size: number, weight = 400) {
  ctx.font = `${weight} ${size}px "Tajawal", "Cairo", "Segoe UI", Tahoma, sans-serif`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = words[i];
    } else {
      line = candidate;
    }
  }
  lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 18) {
  const radius = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** بيرسم المحتوى ويرجّع الطول النهائي — نفس الدالة بتتقاس وبترسم. */
function paint(ctx: CanvasRenderingContext2D, summary: LessonSummary, paintMode: boolean): number {
  let y = PAD;

  const heading = (title: string, emoji: string) => {
    if (paintMode) {
      font(ctx, 26, 800);
      ctx.fillStyle = COLORS.teal;
      ctx.textAlign = 'right';
      ctx.fillText(`${emoji} ${title}`, W - PAD, y + 26);
    }
    y += 40;
  };

  const paragraph = (text: string, options: { size?: number; color?: string; weight?: number; gap?: number } = {}) => {
    const size = options.size || 25;
    font(ctx, size, options.weight || 500);
    const lines = wrap(ctx, text, INNER - 36);
    const lineHeight = Math.round(size * 1.75);
    if (paintMode) {
      ctx.fillStyle = options.color || COLORS.ink;
      ctx.textAlign = 'right';
      lines.forEach((line, index) => ctx.fillText(line, W - PAD - 18, y + 18 + index * lineHeight));
    }
    y += lines.length * lineHeight + (options.gap ?? 18);
  };

  const card = (render: () => void, gap = 26) => {
    // بنقيس الأول بالمحتوى اللي جوه، بعدين بنرسم الكارت وراه ونرسم المحتوى فوقه
    const startY = y;
    render();
    const height = y - startY;
    if (paintMode) {
      ctx.save();
      ctx.fillStyle = COLORS.card;
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 2;
      roundRect(ctx, PAD, startY - 8, INNER, height + 22, 22);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      y = startY;
      render();
    }
    y = startY + height + gap;
  };

  // ─── الهيدر ───
  const headerHeight = 250;
  if (paintMode) {
    const gradient = ctx.createLinearGradient(0, 0, W, headerHeight);
    gradient.addColorStop(0, '#0b2a3a');
    gradient.addColorStop(0.62, '#0f5f6b');
    gradient.addColorStop(1, '#0f7d74');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, headerHeight);
    ctx.fillStyle = COLORS.gold;
    font(ctx, 22, 800);
    ctx.textAlign = 'left';
    ctx.fillText('ADEL ABBADY ACADEMY', PAD, 52);
    font(ctx, 20, 700);
    ctx.fillStyle = '#cfeae6';
    ctx.textAlign = 'right';
    ctx.fillText(`ملخص درس · ${summary.gradeLabel || 'منهج الأكاديمية'}`, W - PAD, 52);
    font(ctx, 62, 900);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(summary.title, W - PAD, 140);
    font(ctx, 30, 700);
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'left';
    ctx.fillText(summary.subtitle, PAD, 190);
    ctx.fillStyle = '#b9ded9';
    font(ctx, 21, 600);
    ctx.fillText('قوانين + صيغ + كلمات دالة + أمثلة + أخطاء شائعة', PAD, 228);
  }
  y = headerHeight + 42;

  heading('القاعدة في سطرين', '📌');
  card(() => paragraph(summary.rule, { size: 27, weight: 600 }));

  heading('قوانين الجرامر', '⚖️');
  card(() => {
    summary.laws.forEach((law) => paragraph(`✓ ${law}`, { size: 24, weight: 600, gap: 7 }));
  });

  heading('الصيغة', '🧩');
  summary.forms.forEach((line) => {
    font(ctx, 24, 600);
    const lines = wrap(ctx, line, INNER - 70);
    const lineHeight = 42;
    if (paintMode) {
      ctx.fillStyle = COLORS.teal;
      ctx.textAlign = 'right';
      ctx.fillText('◂', W - PAD - 8, y + 26);
      ctx.fillStyle = COLORS.ink;
      lines.forEach((row, index) => ctx.fillText(row, W - PAD - 40, y + 26 + index * lineHeight));
    }
    y += lines.length * lineHeight + 6;
  });
  y += 22;

  heading('الكلمات الدالّة', '🧭');
  // شرائح الكلمات الدالة — دهبي مميز عشان عين الطالب تروحلها على طول في الامتحان
  if (paintMode) {
    ctx.textAlign = 'right';
    let chipX = W - PAD;
    let chipY = y;
    summary.signalWords.forEach((word) => {
      font(ctx, 21, 800);
      const width = ctx.measureText(word).width + 36;
      if (chipX - width < PAD) {
        chipX = W - PAD;
        chipY += 48;
      }
      ctx.fillStyle = '#fff8e6';
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 2;
      roundRect(ctx, chipX - width, chipY, width, 40, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7a5800';
      ctx.fillText(word, chipX - 18, chipY + 27);
      chipX -= width + 10;
    });
    y = chipY + 40;
  } else {
    font(ctx, 21, 800);
    let chipWidth = 0;
    let rows = 1;
    summary.signalWords.forEach((word) => {
      const width = ctx.measureText(word).width + 46;
      if (chipWidth + width > INNER) {
        rows += 1;
        chipWidth = 0;
      }
      chipWidth += width;
    });
    y += rows * 48;
  }
  y += 24;

  heading('أمثلة', '💡');
  summary.examples.forEach((example) => {
    const startY = y;
    font(ctx, 26, 800);
    const enLines = wrap(ctx, example.en, INNER - 60);
    y += enLines.length * 40;
    font(ctx, 22, 500);
    const arLines = wrap(ctx, example.ar, INNER - 60);
    y += arLines.length * 34;
    if (paintMode) {
      ctx.save();
      ctx.fillStyle = COLORS.tealSoft;
      roundRect(ctx, PAD + 12, startY, INNER - 24, y - startY, 16);
      ctx.fill();
      ctx.restore();
      ctx.textAlign = 'right';
      font(ctx, 26, 800);
      ctx.fillStyle = COLORS.teal;
      let lineY = startY + 34;
      enLines.forEach((row) => {
        ctx.fillText(row, W - PAD - 34, lineY);
        lineY += 40;
      });
      font(ctx, 22, 500);
      ctx.fillStyle = COLORS.muted;
      arLines.forEach((row) => {
        ctx.fillText(row, W - PAD - 34, lineY);
        lineY += 34;
      });
    }
    y += 14;
  });
  y += 12;

  heading('الأخطاء الشائعة', '⚠️');
  summary.mistakes.forEach((mistake) => {
    font(ctx, 23, 600);
    const lines = wrap(ctx, mistake, INNER - 70);
    const lineHeight = 36;
    if (paintMode) {
      ctx.fillStyle = COLORS.red;
      ctx.textAlign = 'right';
      ctx.fillText('✕', W - PAD - 8, y + 24);
      ctx.fillStyle = COLORS.ink;
      lines.forEach((row, index) => ctx.fillText(row, W - PAD - 42, y + 24 + index * lineHeight));
    }
    y += lines.length * lineHeight + 8;
  });
  y += 20;

  heading('كلمات بتتحفظ للذكاء الاصطناعي', '🔑');
  if (paintMode) {
    ctx.textAlign = 'right';
    let chipX = W - PAD;
    let chipY = y;
    summary.keywords.forEach((keyword) => {
      font(ctx, 20, 700);
      const width = ctx.measureText(keyword).width + 34;
      if (chipX - width < PAD) {
        chipX = W - PAD;
        chipY += 46;
      }
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = COLORS.teal;
      ctx.lineWidth = 1.5;
      roundRect(ctx, chipX - width, chipY, width, 38, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = COLORS.teal;
      ctx.fillText(keyword, chipX - 17, chipY + 26);
      chipX -= width + 10;
    });
    y = chipY + 38;
  } else {
    font(ctx, 20, 700);
    let chipWidth = 0;
    let rows = 1;
    summary.keywords.forEach((keyword) => {
      const width = ctx.measureText(keyword).width + 44;
      if (chipWidth + width > INNER) {
        rows += 1;
        chipWidth = 0;
      }
      chipWidth += width;
    });
    y += rows * 46;
  }
  y += 26;

  heading('اسأل نفسك', '🧠');
  summary.askYourself.forEach((question) => {
    font(ctx, 23, 600);
    const lines = wrap(ctx, question, INNER - 70);
    const lineHeight = 36;
    if (paintMode) {
      ctx.fillStyle = COLORS.gold;
      ctx.textAlign = 'right';
      ctx.fillText('?', W - PAD - 8, y + 24);
      ctx.fillStyle = COLORS.ink;
      lines.forEach((row, index) => ctx.fillText(row, W - PAD - 42, y + 24 + index * lineHeight));
    }
    y += lines.length * lineHeight + 8;
  });
  y += 30;

  if (summary.vocab?.length) {
    heading('كلمات الدرس المهمة', '📚');
    card(() => {
      summary.vocab!.forEach((word) => paragraph(`${word.en}  •  ${word.ar}`, { size: 24, gap: 8 }));
    });
  }

  if (summary.phrases?.length) {
    heading('عبارات تنفع في المواقف', '🗨️');
    card(() => {
      summary.phrases!.forEach((phrase) => paragraph(`${phrase.en}  •  ${phrase.ar}`, { size: 24, gap: 8 }));
    });
  }

  // ─── الفوتر ───
  if (paintMode) {
    ctx.fillStyle = COLORS.navy;
    roundRect(ctx, PAD, y, INNER, 78, 20);
    ctx.fill();
    font(ctx, 22, 800);
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'right';
    ctx.fillText('ADEL ABBADY ACADEMY', W - PAD - 22, y + 34);
    font(ctx, 18, 600);
    ctx.fillStyle = '#cfeae6';
    ctx.fillText('ملخص جاهز للمذاكرة — اطبعه أو احفظه على موبايلك', W - PAD - 22, y + 60);
  }
  y += 78 + PAD;

  return y;
}

export type SummaryCardResult = { dataUrl: string; width: number; height: number };

/** بيرجّع صورة PNG (dataURL) للكارت. لو الـcanvas مش متاح بيرجّع null. */
export function summariseToImage(summary: LessonSummary): SummaryCardResult | null {
  if (typeof document === 'undefined') return null;
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) return null;
  const height = Math.ceil(paint(measureCtx, summary, false));

  const SCALE = 2; // جودة عالية: بنرسم على مقاس مضاعف ونرجع صورة حادة للتحميل والطباعة
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = height * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(SCALE, SCALE);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, height);
  ctx.direction = 'rtl';
  ctx.textBaseline = 'alphabetic';
  paint(ctx, summary, true);

  return { dataUrl: canvas.toDataURL('image/png'), width: W * SCALE, height: height * SCALE };
}

/** تحميل الصورة على الجهاز. */
export function downloadSummaryImage(summary: LessonSummary, fileName?: string) {
  const card = summariseToImage(summary);
  if (!card) return false;
  const link = document.createElement('a');
  link.href = card.dataUrl;
  link.download = fileName || `ملخص-${summary.title.replace(/\s+/g, '-')}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}
