/**
 * عقل الأكاديمية 🧠 — الذكاء الاصطناعي بيتعلم من شرح المستر.
 * المستر بيرفع صور/PDF/نص/ترانسكريبت فيديو، والنص بيتخزن في academy_knowledge،
 * وبعدها بنختار أقرب الأجزاء لسؤال الطالب ونحطها كـ«مرجع المستر» في الطلب.
 */

export type KnowledgeRow = {
  id?: string;
  title: string;
  kind?: string | null;
  content: string;
  course_id?: string | null;
  created_at?: string | null;
};

export type KnowledgeChunk = {
  title: string;
  sourceId?: string;
  text: string;
  score: number;
};

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'you', 'are', 'was', 'with', 'this', 'that', 'from', 'have', 'has', 'not', 'but', 'all',
  'في', 'من', 'على', 'عن', 'إلى', 'الى', 'هو', 'هي', 'اللي', 'التي', 'الذي', 'مع', 'كان', 'كانت', 'دي', 'ده',
  'أن', 'ان', 'أو', 'او', 'كل', 'بعد', 'قبل', 'بس', 'لو', 'ما', 'لا', 'هذا', 'هذه', 'عشان', 'علشان',
]);

export function tokenize(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

/** تقطيع النص لأجزاء صغيرة عشان البحث يبقى دقيق وسريع. */
export function chunkText(content: string, size = 700, overlap = 80): string[] {
  const text = String(content || '').replace(/\r/g, '').trim();
  if (!text) return [];
  if (text.length <= size) return [text];
  const paragraphs = text.split(/\n{2,}/).flatMap((block) => (block.length <= size ? [block] : splitBySentence(block, size, overlap)));
  const chunks: string[] = [];
  let buffer = '';
  for (const block of paragraphs) {
    if (!block.trim()) continue;
    if ((buffer + '\n\n' + block).length > size && buffer) {
      chunks.push(buffer.trim());
      buffer = block;
    } else {
      buffer = buffer ? `${buffer}\n\n${block}` : block;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());
  return chunks.filter((chunk) => chunk.length > 12).slice(0, 400);
}

function splitBySentence(block: string, size: number, overlap: number): string[] {
  const sentences = block.split(/(?<=[.!?؟。])\s+|\n/);
  const out: string[] = [];
  let current = '';
  for (const sentence of sentences) {
    if ((current + ' ' + sentence).length > size && current) {
      out.push(current.trim());
      current = current.slice(Math.max(0, current.length - overlap)) + ' ' + sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

/** ترتيب الأجزاء حسب قربها من سؤال الطالب (كلمات مشتركة + تطابق العنوان). */
export function retrieveKnowledge(rows: KnowledgeRow[], query: string, limit = 4): KnowledgeChunk[] {
  const words = new Set(tokenize(query));
  if (!rows.length) return [];
  const scored: KnowledgeChunk[] = [];
  for (const row of rows) {
    const titleWords = new Set(tokenize(row.title || ''));
    chunkText(row.content).forEach((chunk) => {
      const chunkWords = tokenize(chunk);
      if (!chunkWords.length) return;
      let score = 0;
      for (const word of chunkWords) {
        if (words.has(word)) score += 2;
        else if ([...words].some((needle) => needle.length > 3 && word.startsWith(needle.slice(0, 4)))) score += 0.6;
      }
      for (const word of titleWords) if (words.has(word)) score += 1.5;
      score = score / Math.sqrt(chunk.length / 220 + 1);
      if (score > 0) scored.push({ title: row.title, sourceId: row.id, text: chunk, score });
    });
  }
  scored.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  return scored
    .filter((chunk) => {
      const key = chunk.text.slice(0, 90);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}

/** بلوك «مرجع المستر» اللي بيتحط قبل سؤال الطالب — مصدر الإجابات الرسمي. */
export function buildKnowledgePrompt(chunks: KnowledgeChunk[], maxChars = 5200): string {
  if (!chunks.length) return '';
  let budget = maxChars;
  const parts: string[] = [];
  for (const chunk of chunks) {
    const slice = chunk.text.slice(0, Math.min(1400, budget));
    if (slice.length < 20) break;
    parts.push(`• (${chunk.title})\n${slice}`);
    budget -= slice.length;
    if (budget <= 0) break;
  }
  return `معلومات من شرح المستر على المنصة — استخدمها كمرجع أساسي وطابِق أسلوبه:\n${parts.join('\n\n')}`;
}

/** الرسالة النهائية اللي بتتبعت للمساعد مع المرجع (من غير ما يتغير شكل المحادثة). */
export function withKnowledge(message: string, chunks: KnowledgeChunk[]): string {
  const block = buildKnowledgePrompt(chunks);
  return block ? `${block}\n\n---\nسؤال الطالب: ${message}` : message;
}
