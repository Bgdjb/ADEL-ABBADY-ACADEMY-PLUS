import { generateQuestionDrafts } from './questionGenerator';

export type AutomationResult = { title: string; output: string };

function clean(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function sentences(text: string): string[] {
  return clean(text).split(/(?<=[.!?؟])\s+|\n+/).map((part) => part.trim()).filter((part) => part.length > 20);
}

export function simplifyText(text: string, audience: 'teacher' | 'student'): AutomationResult {
  const parts = sentences(text);
  const first = parts[0] || clean(text) || 'اكتب المعلومة أولًا.';
  const second = parts[1] || '';
  return {
    title: audience === 'teacher' ? 'تبسيط المعلومة للمدرس' : 'تبسيط المعلومة للطالب',
    output: `الفكرة الأساسية: ${first}\n${second ? `مثال أو تفصيل مساعد: ${second}\n` : ''}خلّي الشرح على 3 خطوات: مفهوم → مثال → تطبيق.${audience === 'student' ? ' ابدأ بجملة بسيطة ثم سؤال قصير.' : ' اربطها بهدف الدرس وتقويم الطلاب.'}`,
  };
}

export function generatePractice(text: string, grade?: string, seed = 0): AutomationResult {
  const drafts = generateQuestionDrafts(text, '', 'mixed', grade, seed);
  return {
    title: 'أسئلة مخصصة للمرحلة',
    output: drafts.slice(0, 6).map((draft, index) => `${index + 1}. ${draft.prompt}\nالإجابة: ${draft.answer}${draft.options.length ? `\nالاختيارات: ${draft.options.join(' | ')}` : ''}\nالتعليل: ${draft.explanation}`).join('\n\n') || 'اكتب محتوى الدرس لتوليد الأسئلة.',
  };
}

export function gradeAnswer(answer: string, key: string): AutomationResult {
  const normalize = (value: string) => clean(value).toLowerCase().replace(/[.,!?؟]/g, '');
  const correct = normalize(answer) === normalize(key) && normalize(answer).length > 0;
  return {
    title: 'تصحيح الإجابة',
    output: correct ? 'إجابة صحيحة ✅\nالدرجة: 100%\nراجع التعليل مع الطالب لتثبيت القاعدة.' : `الإجابة تحتاج مراجعة ⚠️\nالإجابة النموذجية: ${key || 'لم تُدخل مفتاح الإجابة.'}\nقارن الكلمات الأساسية والقاعدة، ثم اطلب من الطالب كتابة جملة جديدة.`,
  };
}

export function essayFeedback(text: string): AutomationResult {
  const words = clean(text).split(' ').filter(Boolean);
  const parts = sentences(text);
  const long = parts.filter((part) => part.split(' ').length > 24).length;
  const repeated = [...new Set(words.filter((word) => words.filter((other) => other.toLowerCase() === word.toLowerCase()).length > 2))].slice(0, 5);
  return {
    title: 'ملاحظات المقال',
    output: `عدد الكلمات: ${words.length}\nعدد الجمل: ${parts.length}\n${long ? `يوجد ${long} جملة طويلة؛ قسّمها لتحسين الوضوح.\n` : 'طول الجمل مناسب غالبًا.\n'}${repeated.length ? `كلمات متكررة: ${repeated.join(', ')}. استخدم مرادفات مناسبة.\n` : 'لا يوجد تكرار واضح.\n'}راجع الفكرة الرئيسية ثم المثال ثم الخلاصة.`,
  };
}

export function extractKeyPoints(text: string): AutomationResult {
  const ranked = sentences(text).map((sentence, index) => ({ sentence, score: sentence.length + (index === 0 ? 80 : 0) + (/مهم|أساس|قاعدة|important|key/i.test(sentence) ? 60 : 0) })).sort((a, b) => b.score - a.score).slice(0, 4);
  return { title: 'استخراج النقاط الأساسية', output: ranked.map((item, index) => `${index + 1}. ${item.sentence}`).join('\n') || 'اكتب محتوى لاستخراج النقاط.' };
}

export function prioritizeTasks(text: string): AutomationResult {
  const tasks = text.split(/\n+/).map(clean).filter(Boolean).map((task, index) => ({ task, index, score: /امتحان|اختبار|واجب|تسليم|exam|assignment/i.test(task) ? 0 : /مراجعة|تدريب|كلمات|قراءة/i.test(task) ? 1 : 2 }));
  const sorted = [...tasks].sort((a, b) => a.score - b.score || a.index - b.index);
  return { title: 'أولويات الطالب', output: sorted.map((item, index) => `${index + 1}. ${item.task}`).join('\n') || 'اكتب المهام كل مهمة في سطر لترتيبها.' };
}

export function cumulativePlan(grade?: string): AutomationResult {
  const profile = grade === 'first_prep' ? 'مفردات وقواعد بسيطة' : grade === 'second_prep' ? 'ماضي بسيط ومقارنات' : grade === 'third_prep' ? 'قراءة وقواعد متوسطة' : grade === 'first_secondary' ? 'قواعد وقراءة ثانوية' : grade === 'second_secondary' ? 'شرط وروابط وقراءة متقدمة' : 'مراجعة شاملة واستعداد للامتحان';
  return {
    title: 'خطة لمّ التراكم لمدة 7 أيام',
    output: `المحتوى المناسب: ${profile}\nاليوم 1: مراجعة سريعة وتحديد المستوى.\nاليوم 2: درس جديد + 5 كلمات.\nاليوم 3: تدريب اختيار من متعدد.\nاليوم 4: قراءة قصيرة واستخراج الفكرة.\nاليوم 5: كتابة جمل ومحادثة صغيرة.\nاليوم 6: اختبار أخطاء ومراجعة متباعدة.\nاليوم 7: مشروع صغير وتقييم ذاتي وخطة الأسبوع التالي.`,
  };
}

export function dailyImprovement(date = new Date()): AutomationResult {
  const day = date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  return {
    title: `خمسة وكلاء لتحسين المنصة يوميًا — ${day}`,
    output: '1. وكيل الجودة: اختبار التسجيل والدروس والامتحانات وإصلاح أي رحلة متعطلة.\n2. وكيل الأداء: مراجعة حجم الحزمة والصور والكاش وسرعة الهاتف.\n3. وكيل الأمان: مراجعة RLS والمفاتيح وروابط المشاركة وصلاحيات الأدوار.\n4. وكيل التجربة: تبسيط القوائم والتباين والحركة والوصول على الموبايل.\n5. وكيل المحتوى: إضافة سؤال أو كلمة أو مثال مناسب للمرحلة ومراجعة تفسيره.',
  };
}
