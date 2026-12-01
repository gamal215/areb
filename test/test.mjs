// ---------- الاختبارات ----------
// ١) كل جملة في البنك تجتاز فحص المحرك (رسم ↔ علامة ↔ دور ↔ بنية).
// ٢) قلب أي علامة في أي جملة يجب أن يكشفه المحرك (فحص سالب).
// ٣) سبب غير فارغ لكل كلمة.
// ٤) المولّد: ثبات البذرة، إجابة واحدة صحيحة، تغطية الأسر والمستويات.

import { SENTENCES, sentenceText, BANK_STATS } from '../src/bank.js';
import { RULES, RULE_BY_ID, ROLES, ROLE_FAMILY, CONFUSION, SIGN_NAME } from '../src/grammar.js';
import { verifySentence, reasonFor, signMatches, SIGN_CASE } from '../src/engine.js';
import { generate } from '../src/generate.js';

let pass = 0, fail = 0;
const failures = [];
const ok = (cond, name) => {
  if (cond) pass++;
  else { fail++; failures.push(name); if (failures.length <= 15) console.error('✗', name); }
};

// ---------- ١) البنك كله سليم ----------
for (const s of SENTENCES) {
  const errs = verifySentence(s);
  ok(errs.length === 0, 'جملة سليمة: ' + sentenceText(s) + (errs.length ? ' ← ' + errs.join(' | ') : ''));
  for (const x of s.words) {
    ok(reasonFor(x).length > 8, 'سبب غير فارغ: ' + x.w);
    ok(Object.values(ROLES).includes(x.role), 'دور معروف: ' + x.role);
    ok(!!SIGN_NAME[x.sign], 'علامة معروفة: ' + x.sign + ' (' + x.w + ')');
    ok(!!SIGN_CASE[x.sign], 'حالة معروفة للعلامة: ' + x.sign);
  }
}

// ---------- ٢) فحص سالب: قلب علامة واحدة يكشفه المحرك ----------
for (const s of SENTENCES) {
  s.words.forEach((x, i) => {
    if (!['d', 'f'].includes(x.sign)) return;
    const flipped = { ...s, words: s.words.map((y, j) => j === i ? { ...y, sign: x.sign === 'd' ? 'f' : 'd' } : y) };
    ok(verifySentence(flipped).length >= 1, `قلب العلامة يُكشف: ${x.w} في ${sentenceText(s)}`);
  });
}

// ---------- ٣) CONFUSION نظيف ----------
for (const [role, ds] of Object.entries(CONFUSION)) {
  ok(Object.values(ROLES).includes(role), 'CONFUSION دور معروف: ' + role);
  for (const d of ds) {
    ok(Object.values(ROLES).includes(d), 'CONFUSION مشتت معروف: ' + d);
    ok(d !== role, 'المشتت يخالف الصحيح: ' + role);
  }
}

// ---------- ٤) المولّد ----------
const ALL_RULES = RULES.map((r) => r.id);

{
  const g1 = generate({ type: 'mixed', count: 15, seed: 13 });
  const g2 = generate({ type: 'mixed', count: 15, seed: 13 });
  ok(JSON.stringify(g1.items) === JSON.stringify(g2.items), 'نفس البذرة = نفس الورقة');
}

for (let seed = 1; seed <= 40; seed++) {
  const g = generate({ type: 'choose', count: 10, seed });
  ok(g.items.length === 10, 'choose: العدد (seed ' + seed + ')');
  for (const it of g.items) {
    ok(it.choices[it.answer] === it.answerWord, 'choose: مؤشر الإجابة');
    ok(new Set(it.choices).size === it.choices.length, 'choose: اختيارات فريدة');
    ok(it.text.includes(it.prompt.split('«')[1].split('»')[0]), 'choose: الكلمة في الجملة');
    ok(it.reason.length > 8, 'choose: سبب');
  }
}

for (let seed = 1; seed <= 30; seed++) {
  const g = generate({ type: 'sign', count: 8, seed });
  ok(g.items.length >= 6, 'sign: عدد معقول (seed ' + seed + ': ' + g.items.length + ')');
  for (const it of g.items) {
    ok(it.choices[it.answer] === it.answerWord, 'sign: مؤشر الإجابة');
    ok(new Set(it.choices).size === it.choices.length, 'sign: اختيارات فريدة');
  }
}

for (let seed = 1; seed <= 20; seed++) {
  const g = generate({ type: 'judge', count: 8, seed });
  for (const it of g.items) {
    ok(it.answer === 'صواب' || it.answer === 'خطأ', 'judge: إجابة مشروعة');
    ok(it.claim === undefined, 'judge: بلا claim');
  }
}

{
  const g = generate({ type: 'correct', count: 8, seed: 5 });
  ok(g.items.length >= 6, 'correct: عدد معقول');
  for (const it of g.items) {
    ok(it.claim !== it.answer, 'correct: الادعاء يخالف الصحيح');
    ok(it.claim.includes('»'), 'correct: صيغة الادعاء');
  }
}

{
  const g = generate({ type: 'full', count: 12, level: 3, seed: 2 });
  ok(g.items.length >= 10, 'full: عدد الجمل');
  for (const it of g.items) {
    ok(it.key.length >= 2, 'full: مفتاح كامل');
    const joined = it.key.map((k) => k.word).join(' ');
    ok(joined === it.text, 'full: المفتاح يغطي الجملة كلها');
    for (const k of it.key) ok(k.reason.length > 5, 'full: سبب لكل كلمة');
  }
}

for (const r of ALL_RULES.filter((x) => x !== 'signs')) {
  const g = generate({ rules: [r], type: 'choose', count: 5, seed: 7, level: 3 });
  ok(g.items.length >= 2, 'تغطية الأسرة: ' + r + ' (' + g.items.length + ')');
  ok(g.items.every((it) => it.fam === r), 'الأسرة المولدة هي المطلوبة: ' + r);
}

{
  const g = generate({ type: 'choose', count: 20, level: 1, seed: 3 });
  ok(g.items.every((it) => it.level === 1), 'المستوى 1 مُلزم');
}

{
  let threw = 0;
  try { generate({ rules: ['nonsense'] }); } catch { threw++; }
  try { generate({ type: 'nonsense' }); } catch { threw++; }
  ok(threw === 2, 'مدخلات خاطئة ترفض');
}

console.log(`نجح ${pass}، فشل ${fail}`);
if (fail) { console.error('الفاشل:', failures.slice(0, 30)); process.exit(1); }
