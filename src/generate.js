// ---------- توليد التدريبات ----------
// generate({ rules, type, count, level, seed })
//   type: choose | sign | judge | correct | full | mixed
//   choose: ما موقع الكلمة المحددة؟  sign: ما علامة إعرابها؟
//   judge: إعراب مدّعى صواب أم خطأ  correct: جملة معها إعراب خاطئ لكلمة
//   full: أعرب الجملة كاملة (المفتاح يسرد كل كلمة بإعرابها وسببها)

import { SENTENCES, sentenceText } from './bank.js';
import { RULE_BY_ID, ROLE_FAMILY, CONFUSION, SIGN_NAME } from './grammar.js';
import { verifySentence, reasonFor, SIGN_CASE } from './engine.js';
import { makeRng } from './rng.js';

const DRILLABLE = ['فاعل', 'مفعول به', 'مبتدأ', 'خبر', 'اسم مجرور', 'مضاف إليه', 'نعت', 'حال', 'تمييز', 'ظرف زمان'];

// كل المواضع القابلة للتدريب: (جملة، موضع كلمة)
const pool = (rules, level) => {
  const out = [];
  for (const s of SENTENCES) {
    if (s.level > level) continue;
    s.words.forEach((x, i) => {
      if (!DRILLABLE.includes(x.role)) return;
      if (!rules.includes(ROLE_FAMILY[x.role])) return;
      out.push({ s, x, i });
    });
  }
  return out;
};

const T = (s) => sentenceText(s);

const makeChoose = (rng, { s, x, i }) => {
  const distract = rng.shuffle(CONFUSION[x.role] || []).slice(0, 3);
  const choices = rng.shuffle([x.role, ...distract]);
  return {
    type: 'choose', fam: ROLE_FAMILY[x.role], famName: RULE_BY_ID[ROLE_FAMILY[x.role]].name,
    prompt: `مَا مَوْقِعُ كَلِمَةِ «${x.w}» مِنَ الإِعْرَابِ فِي هَذِهِ الجُمْلَةِ؟`,
    text: T(s), choices, answer: choices.indexOf(x.role),
    answerWord: x.role, reason: reasonFor(x), level: s.level,
  };
};

const SIGN_POOL = ['d', 'f', 'k', 'w', 'a', 'y'];
const makeSign = (rng, { s, x }) => {
  if (x.sign === 'b' || !SIGN_NAME[x.sign]) return null;
  const distract = rng.shuffle(SIGN_POOL.filter((g) => g !== x.sign)).slice(0, 3).map((g) => SIGN_NAME[g]);
  const choices = rng.shuffle([SIGN_NAME[x.sign], ...distract]);
  return {
    type: 'sign', fam: ROLE_FAMILY[x.role], famName: RULE_BY_ID[ROLE_FAMILY[x.role]].name,
    prompt: `كَلِمَةُ «${x.w}» ${x.role} — فَبِمَ أُعْرِبَتْ؟`,
    text: T(s), choices, answer: choices.indexOf(SIGN_NAME[x.sign]),
    answerWord: SIGN_NAME[x.sign], reason: reasonFor(x), level: s.level,
  };
};

const makeJudge = (rng, { s, x }) => {
  const showCorrect = rng.next() < 0.5;
  const claimed = showCorrect ? x.role : (rng.pick(CONFUSION[x.role] || ['فاعل']));
  return {
    type: 'judge', fam: ROLE_FAMILY[x.role], famName: RULE_BY_ID[ROLE_FAMILY[x.role]].name,
    prompt: `هَلْ هَذَا الإِعْرَابُ صَحِيحٌ: «${x.w}» ${claimed}؟`,
    text: T(s), answer: showCorrect ? 'صواب' : 'خطأ',
    answerWord: x.role, reason: reasonFor(x), level: s.level,
  };
};

const makeCorrect = (rng, { s, x }) => {
  const wrong = rng.pick(CONFUSION[x.role] || ['فاعل']);
  if (wrong === x.role) return null;
  return {
    type: 'correct', fam: ROLE_FAMILY[x.role], famName: RULE_BY_ID[ROLE_FAMILY[x.role]].name,
    prompt: 'فِي هَذِهِ الجُمْلَةِ كَلِمَةٌ أُعْرِبَتْ خَطَأً، أَصْلِحِ الإِعْرَابَ',
    text: T(s), claim: `«${x.w}» ${wrong}`,
    answer: `«${x.w}» ${x.role}`, answerWord: x.role,
    reason: reasonFor(x), level: s.level,
  };
};

const makeFull = (rng, s) => ({
  type: 'full', fam: 'signs', famName: 'إعراب كامل',
  prompt: 'أَعْرِبِ الجُمْلَةَ التَّالِيَةَ إِعْرَابًا كَامِلًا',
  text: T(s),
  key: s.words.map((x) => ({ word: x.w, role: x.role, reason: reasonFor(x) })),
  level: s.level,
});

export const generate = (opts = {}) => {
  const rules = opts.rules && opts.rules.length ? opts.rules : Object.keys(RULE_BY_ID);
  const type = opts.type || 'mixed';
  const count = opts.count || 10;
  const level = opts.level || 3;
  const seed = opts.seed ?? 1;
  const rng = makeRng(seed);
  for (const r of rules) if (!RULE_BY_ID[r]) throw new Error('أسرة غير معروفة: ' + r);

  if (type === 'full') {
    const candidates = SENTENCES.filter((s) => s.level <= level &&
      s.words.some((x) => rules.includes(ROLE_FAMILY[x.role])));
    const items = rng.shuffle(candidates).slice(0, count).map((s) => makeFull(rng, s));
    return { type, items, meta: { rules, type, level, seed } };
  }

  const p = pool(rules, level);
  if (!p.length) throw new Error('لا مواضع تطابق هذا الاختيار (rules/level)');
  const makers = { choose: makeChoose, sign: makeSign, judge: makeJudge, correct: makeCorrect }[type];
  const mixed = [makeChoose, makeSign, makeJudge];
  if (!makers && type !== 'mixed') throw new Error('نوع غير معروف: ' + type);

  const items = [];
  const used = new Set();
  let guard = 0;
  while (items.length < count && guard++ < count * 40) {
    const cand = rng.pick(p);
    const maker = type === 'mixed' ? rng.pick(mixed) : makers;
    const it = maker(rng, cand);
    if (!it) continue;
    const key = it.type + '|' + it.text + '|' + (it.claim || it.answerWord);
    if (used.has(key)) continue;
    used.add(key);
    items.push(it);
  }
  return { type, items, meta: { rules, type, level, seed } };
};

export const listBank = () => SENTENCES;
export { verifySentence, reasonFor };
