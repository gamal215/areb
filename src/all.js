// ---------- الواجهة العامة ----------
export { ROLES, ROLE_SIGNS, ROLE_FAMILY, CONFUSION, SIGN_NAME, CASE_OF, RULES, RULE_BY_ID } from './grammar.js';
export { SENTENCES, sentenceText, BANK_STATS } from './bank.js';
export { signMatches, verifySentence, reasonFor, SIGN_CASE } from './engine.js';
export { generate, listBank } from './generate.js';
export { parse, render, strip } from './letters.js';
export { makeRng } from './rng.js';
