// ---------- المجموعة المحجوزة ----------
// عشر جمل جديدة كليًا (ليست من بنك الأداة)، أُعربت يدويًا قبل تشغيل المحرك،
// ويُشغَّل المحرك عليها مرة واحدة ويُذكر الناتج كما هو في README.

import { verifySentence, reasonFor } from '../src/engine.js';
import { ROLES } from '../src/grammar.js';

const W = (w, role, sign, note, of) => ({ w, role: ROLES[role], sign, note, of });

const HELDOUT = [
  { level: 2, words: [W('شَاهَدَ', 'FI3L_MADI', 'b'), W('الأَوْلَادُ', 'FA3IL', 'd'), W('المَبَارَاةَ', 'MAF3UL', 'f')] },
  { level: 2, words: [W('الطَّقْسُ', 'MUBTADA', 'd'), W('جَمِيلٌ', 'KHABAR', 'd')] },
  { level: 2, words: [W('يَشْرَبُ', 'FI3L_MUDARI', 'd'), W('الوَلَدُ', 'FA3IL', 'd'), W('العَصِيرَ', 'MAF3UL', 'f')] },
  { level: 2, words: [W('سَمِعْتُ', 'FI3L_MADI', 'b', 'والتاء ضمير متصل في محل رفع فاعل'), W('الأَذَانَ', 'MAF3UL', 'f'), W('فَجْرًا', 'ZARF', 'f')] },
  { level: 2, words: [W('المُمَرِّضَةُ', 'MUBTADA', 'd'), W('مُخْلِصَةٌ', 'KHABAR', 'd')] },
  { level: 2, words: [W('رَكِبَ', 'FI3L_MADI', 'b'), W('التُّجَّارُ', 'FA3IL', 'd'), W('السَّفِينَةَ', 'MAF3UL', 'f')] },
  { level: 2, words: [W('اِلْتَقَى', 'FI3L_MADI', 'b'), W('الصَّدِيقَانِ', 'FA3IL', 'a'), W('فِي', 'HARF_JAR', 'b'), W('السُّوقِ', 'MAJRUR', 'k')] },
  { level: 2, words: [W('زَارَ', 'FI3L_MADI', 'b'), W('الوَفْدُ', 'FA3IL', 'd'), W('المُدُنِ', 'MAF3UL', 'p', 'جمع مؤنث سالم ينصب بالكسرة')] },
  { level: 2, words: [W('صَلَّى', 'FI3L_MADI', 'b'), W('المُؤْمِنُونَ', 'FA3IL', 'w'), W('الفَجْرَ', 'MAF3UL', 'f')] },
  { level: 2, words: [W('الطَّائِرَانِ', 'MUBTADA', 'a'), W('فَوْقَ', 'HARF_JAR', 'b'), W('الشَّجَرَةِ', 'MAJRUR', 'k', 'شبه الجملة في محل رفع خبر')] },
];

let pass = 0;
for (const s of HELDOUT) {
  const errs = verifySentence(s);
  const t = s.words.map((x) => x.w).join(' ');
  if (errs.length === 0) pass++;
  else console.error('✗', t, '←', errs.join(' | '));
}
console.log(`المحجوزة: ${pass}/${HELDOUT.length}`);
for (const x of HELDOUT[3].words) console.log('  عينة:', reasonFor(x));
process.exit(pass === HELDOUT.length ? 0 : 1);
