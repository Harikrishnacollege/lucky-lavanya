import type {BankQuestion} from './question-bank';
import type {Test} from './types';
export const QUESTION_KEY='jeeverse.questions';
export const TEST_KEY='jeeverse.tests';
export type StoredTest=Test & {questionIds:string[]};
export function readQuestions():BankQuestion[]{if(typeof window==='undefined')return [];try{return JSON.parse(localStorage.getItem(QUESTION_KEY)||'[]')}catch{return []}}
export function readTests():StoredTest[]{if(typeof window==='undefined')return [];try{return JSON.parse(localStorage.getItem(TEST_KEY)||'[]')}catch{return []}}
