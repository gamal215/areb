// ---------- المجموعة المحجوزة الثانية (0.2.0) ----------
// اثنتا عشرة جملة جديدة كليًا، ليست من بنك الأداة ولا من المجموعة الأولى،
// أُعربت يدويًا قبل تشغيل المحرك، ويُشغَّل عليها مرة واحدة ويُذكر الناتج كما هو.

import { verifySentence, reasonFor } from '../src/engine.js';
import { ROLES } from '../src/grammar.js';
import { SENTENCES, sentenceText } from '../src/bank.js';

const W = (w, role, sign, note, of) => ({ w, role: ROLES[role], sign, note, of });

const HELDOUT = [
  { level: 2, words: [W('رَكَضَ', 'FI3L_MADI', 'b'), W('اللَّاعِبُونَ', 'FA3IL', 'w'), W('فِي', 'HARF_JAR', 'b'), W('المَلْعَبِ', 'MAJRUR', 'k')] },
  { level: 1, words: [W('الشَّمْسُ', 'MUBTADA', 'd'), W('مُشْرِقَةٌ', 'KHABAR', 'd')] },
  { level: 2, words: [W('يَحْفَظُ', 'FI3L_MUDARI', 'd'), W('التِّلْمِيذُ', 'FA3IL', 'd'), W('القَصِيدَةَ', 'MAF3UL', 'f')] },
  { level: 3, words: [W('اِسْتَعْمَلَ', 'FI3L_MADI', 'b'), W('النَّجَّارُ', 'FA3IL', 'd'), W('المِطْرَقَةَ', 'MAF3UL', 'f')] },
  { level: 2, words: [W('فِي', 'HARF_JAR', 'b'), W('السَّمَاءِ', 'MAJRUR', 'k', 'شبه الجملة في محل رفع خبر مقدم'), W('نُجُومٌ', 'MUBTADA', 'd', 'مبتدأ مؤخر')] },
  { level: 2, words: [W('البَابُ', 'MUBTADA', 'd'), W('الكَبِيرُ', 'NA3T', 'd', 'يتبع الباب المرفوع', 0), W('مَفْتُوحٌ', 'KHABAR', 'd')] },
  { level: 3, words: [W('أَكْرَمَ', 'FI3L_MADI', 'b'), W('المُدِيرُ', 'FA3IL', 'd'), W('المُعَلِّمِينَ', 'MAF3UL', 'y', 'جمع مذكر سالم ينصب بالياء')] },
  { level: 2, words: [W('وَقَفَ', 'FI3L_MADI', 'b'), W('الجُنُودُ', 'FA3IL', 'd'), W('صَامِتِينَ', 'HAL', 'y')] },
  { level: 3, words: [W('شَكَرَ', 'FI3L_MADI', 'b'), W('المُعَلِّمُ', 'FA3IL', 'd'), W('الطَّالِبَاتِ', 'MAF3UL', 'p', 'جمع مؤنث سالم ينصب بالكسرة')] },
  { level: 2, words: [W('فَازَ', 'FI3L_MADI', 'b'), W('الفَرِيقَانِ', 'FA3IL', 'a'), W('بِ', 'HARF_JAR', 'b'), W('الجَائِزَةِ', 'MAJRUR', 'k')] },
  { level: 1, words: [W('الطَّعَامُ', 'MUBTADA', 'd'), W('لَذِيذٌ', 'KHABAR', 'd')] },
  { level: 3, words: [W('سَافَرَتِ', 'FI3L_MADI', 'b'), W('الأُسْرَةُ', 'FA3IL', 'd'), W('صَيْفًا', 'ZARF', 'f')] },
];

const bankTexts = new Set(SENTENCES.map(sentenceText));
let pass = 0, dup = 0;
for (const s of HELDOUT) {
  if (bankTexts.has(sentenceText(s))) { dup++; console.error('! جملة موجودة في البنك:', sentenceText(s)); }
  const errs = verifySentence(s);
  if (errs.length === 0) pass++;
  else console.error('✗', sentenceText(s), '←', errs.join(' | '));
}
console.log(`المحجوزة ٢: ${pass}/${HELDOUT.length}${dup ? ` (مكررة ${dup})` : ''}`);
for (const x of HELDOUT[6].words) console.log('  عينة:', reasonFor(x));
process.exit(pass === HELDOUT.length && !dup ? 0 : 1);
