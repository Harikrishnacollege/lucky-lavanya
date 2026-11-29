export type BankQuestion = { id?: string; _id?: string; statement: string; subject: 'Physics' | 'Chemistry' | 'Mathematics'; chapter: string; difficulty: 'Easy' | 'Medium' | 'Hard'; type: string; marks: number };
export const questionBank: BankQuestion[] = [];
