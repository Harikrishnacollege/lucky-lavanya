'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {ArrowLeft,CheckCircle2,PenLine,ShieldAlert} from 'lucide-react';
import type {BankQuestion} from '@/lib/question-bank';

function getCorrectIndex(question:BankQuestion){
  if(typeof question.correctAnswer==='string'&&/^[A-Z]$/.test(question.correctAnswer))return question.correctAnswer.charCodeAt(0)-65;
  if(typeof question.correctAnswer==='string')return question.options?.findIndex(option=>option===question.correctAnswer)??-1;
  return -1;
}

export default function ViewQuestion({params}:{params:Promise<{id:string}>}){
  const [question,setQuestion]=useState<BankQuestion|null>(null);const [error,setError]=useState('');
  useEffect(()=>{params.then(({id})=>fetch(`/api/questions/${id}`).then(async r=>{const data=await r.json();if(!r.ok){setError(data.error);return}setQuestion(data)}).catch(()=>setError('Could not load question.')))},[params]);
  const correctIndex=question?getCorrectIndex(question):-1;
  return <main className="flex-1 p-6 md:p-10 max-w-5xl"><Link href="/teacher/questions" className="text-sm muted flex items-center gap-2 mb-8"><ArrowLeft size={15}/> Back to question bank</Link>{error?<div className="text-rose-300">{error}</div>:question&&<>
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4"><div><div className="text-xs uppercase tracking-[.25em] text-cyan">Question preview</div><h1 className="text-4xl font-bold mt-2">View question</h1></div><Link href={`/teacher/questions/${question.id}/edit`} className="btn btn-primary w-fit"><PenLine size={16}/> Edit question</Link></div>
    <div className="glass rounded-3xl p-6 md:p-8 mt-8"><div className="flex flex-wrap gap-3 text-xs text-cyan mb-6"><span>{question.subject}</span><span>·</span><span>{question.chapter||'No chapter'}</span><span>·</span><span>{question.difficulty}</span><span className="pill bg-white/5 text-slate-300">{question.type}</span></div>
      <h2 className="text-2xl font-semibold leading-9">{question.statement}</h2>
      {question.images?.length?<div className="grid gap-4 mt-8">{question.images.map((image,index)=><img key={image.url||index} src={image.url} alt={image.alt||'Question diagram'} className="max-h-[420px] w-auto max-w-full rounded-2xl border border-line object-contain bg-white p-2"/>)}</div>:null}
      {question.options?.length?<div className="space-y-3 mt-8"><div className="text-xs uppercase tracking-[.18em] muted mb-3">Answer options</div>{question.options.map((option,index)=>{const correct=index===correctIndex;return <div className={`rounded-xl border p-4 flex items-start gap-3 ${correct?'border-emerald-400/60 bg-emerald-400/10':'border-line bg-white/[.03]'}`} key={index}><span className={`h-7 w-7 shrink-0 rounded-full grid place-items-center text-sm font-semibold ${correct?'bg-emerald-400 text-slate-950':'border border-line'}`}>{String.fromCharCode(65+index)}</span><span className="flex-1">{option}</span>{correct&&<span className="text-emerald-300 text-sm font-medium flex items-center gap-1"><CheckCircle2 size={16}/> Correct</span>}</div>})}</div>:<div className="muted mt-8">No answer options saved for this question.</div>}
      <div className={`mt-8 rounded-xl border p-4 flex items-center gap-3 ${correctIndex>=0?'border-emerald-400/30 bg-emerald-400/5':'border-amber-400/30 bg-amber-400/5'}`}>{correctIndex>=0?<><CheckCircle2 size={18} className="text-emerald-300"/><span><span className="font-medium">Correct answer:</span> {String.fromCharCode(65+correctIndex)}{question.correctAnswerText?` · ${question.correctAnswerText}`:''}</span></>:<><ShieldAlert size={18} className="text-amber-300"/><span>Answer key needs review before publishing.</span></>}</div>
      <div className="border-t border-line mt-8 pt-6 text-sm muted">Marks: +{question.marks} · Negative marks: -{question.negative??1}{question.answerStatus&&<span className="ml-4">Status: {question.answerStatus}</span>}</div>
    </div></>}</main>
}
