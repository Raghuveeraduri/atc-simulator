'use client';
import React from 'react';
import { BookOpen, Radio, Lock, CheckCircle2, ChevronRight, Target, Trophy, Headphones, GraduationCap } from 'lucide-react';
import type { UserProfile } from '@/types';

interface Props {
  userProfile: UserProfile;
  onNavigate: (view: 'dashboard' | 'simulator' | 'lessons') => void;
  onSelectMission: (missionId: string) => void;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
}

const LEVELS = [
  { name: 'Radio Zero', tier: 'Ultra beginner', focus: 'Build confidence with the radio', skills: ['What ATC does and who speaks when', 'Push-to-talk, listening discipline and frequency etiquette', 'Microphone technique and clear speech'], exercise: 'Listen, identify the callsign, and make a simple check-in.' },
  { name: 'Radio Foundations', tier: 'Beginner', focus: 'Speak the language of aviation', skills: ['ICAO phonetic alphabet', 'Numbers, time, headings and frequencies', 'Aircraft callsigns and standard words'], exercise: 'Transmit callsigns, runway numbers and frequencies accurately.' },
  { name: 'First Contact', tier: 'Beginner', focus: 'Make clear initial calls', skills: ['Who you are calling, who you are, where you are, what you want', 'ATIS and information letters', 'Ground and clearance delivery requests'], exercise: 'Make an initial call using a scenario-specific callsign and ATIS.' },
  { name: 'Ground Operations', tier: 'Elementary', focus: 'Taxi safely and read back restrictions', skills: ['Taxi routes and intersections', 'Hold-short instructions and runway crossings', 'Pushback, start-up and progressive taxi requests'], exercise: 'Read back taxi routes and every hold-short instruction.' },
  { name: 'Tower & Departure', tier: 'Intermediate', focus: 'Handle runway and departure communications', skills: ['Line up and wait versus take-off clearance', 'Take-off, wind and traffic information', 'Departure frequency changes and initial climb'], exercise: 'Complete a full departure sequence without missing a clearance item.' },
  { name: 'En-route Operations', tier: 'Intermediate', focus: 'Communicate while airborne', skills: ['Centre / approach handoffs', 'Altitude, heading and speed instructions', 'Position reports, direct-to requests and route changes'], exercise: 'Handle frequency changes and multi-part instructions in flight.' },
  { name: 'Arrival & Approach', tier: 'Advanced', focus: 'Manage arrival, approach and landing calls', skills: ['STAR and approach clearances', 'ILS, RNAV and visual approach phraseology', 'Landing clearance, missed approach and go-around calls'], exercise: 'Fly a complete arrival and approach communication scenario.' },
  { name: 'IFR & Complex Clearances', tier: 'Advanced', focus: 'Handle dense, multi-element clearances', skills: ['IFR clearance and amendments', 'Readback of route, altitude, restrictions and squawk', 'Understand, query and correct amended clearances'], exercise: 'Decode and accurately read back complex clearances under time pressure.' },
  { name: 'Abnormal & Emergency', tier: 'Expert', focus: 'Communicate clearly when workload rises', skills: ['PAN PAN and MAYDAY', 'Declaring an emergency and stating intentions', 'Radio failure, unable, standby and clarification'], exercise: 'Prioritise the message, state the problem and communicate intentions.' },
  { name: 'Professional Line Pilot', tier: 'Professional', focus: 'Integrate all skills in realistic operations', skills: ['Busy frequency and overlapping transmissions', 'Non-routine events and plain-language communication', 'Concise, calm, complete and accurate radio work'], exercise: 'Complete an end-to-end flight with consistent professional-standard communications.' },
];
const XP = [0, 100, 250, 450, 700, 1000, 1400, 1850, 2350, 3000];

export default function AcademyPathView({ userProfile, onNavigate }: Props) {
  const totalXp = userProfile.totalXp || 0;
  const unlocked = Math.max(1, LEVELS.reduce((n, _level, i) => totalXp >= XP[i] ? n + 1 : n, 0));
  const currentIndex = Math.min(unlocked - 1, LEVELS.length - 1);
  const current = LEVELS[currentIndex];
  const nextXp = XP[Math.min(unlocked, XP.length - 1)];
  const progress = unlocked === 10 ? 100 : Math.max(0, Math.min(100, ((totalXp - XP[currentIndex]) / Math.max(1, nextXp - XP[currentIndex])) * 100));

  return <main className="flex-1 overflow-y-auto bg-[#080d15] text-white">
    <div className="mx-auto max-w-7xl space-y-9 px-5 py-8 md:px-10 md:py-12">
      <section className="relative overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-br from-[#19324b] via-[#101c2b] to-[#090e16] p-6 md:p-10">
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-sky-200"><GraduationCap size={14}/> Pilot Radiotelephony Academy</div>
            <p className="text-sm text-slate-300">Welcome back, {userProfile.displayName}</p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">From first transmission to professional radio work.</h1>
            <p className="max-w-xl text-sm leading-6 text-slate-300">Learn a skill, practise it over the radio, receive a precise correction, and demonstrate that you can do it consistently.</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button onClick={() => onNavigate('lessons')} className="inline-flex items-center gap-2 rounded-lg bg-sky-300 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-200"><BookOpen size={16}/> Continue learning <ChevronRight size={16}/></button>
              <button onClick={() => onNavigate('simulator')} className="inline-flex items-center gap-2 rounded-lg border border-slate-500 px-5 py-3 text-sm font-semibold hover:bg-white/10"><Radio size={16}/> Enter radio simulator</button>
            </div>
          </div>
          <div className="grid min-w-[230px] grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="text-xs text-slate-400">Current stage</p><p className="mt-1 text-3xl font-semibold">{String(currentIndex + 1).padStart(2,'0')}<span className="text-base text-slate-400">/10</span></p><p className="mt-1 text-xs text-sky-200">{current.tier}</p></div>
            <div className="rounded-xl border border-white/10 bg-black/20 p-4"><p className="text-xs text-slate-400">Training XP</p><p className="mt-1 text-3xl font-semibold">{totalXp.toLocaleString()}</p><p className="mt-1 text-xs text-slate-400">{userProfile.streakDays} day streak</p></div>
            <div className="col-span-2 rounded-xl border border-white/10 bg-black/20 p-4"><div className="mb-2 flex justify-between text-xs"><span className="text-slate-300">Progress to next stage</span><span className="text-sky-200">{Math.round(progress)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-sky-300" style={{width: progress + '%'}}/></div><p className="mt-2 text-[11px] text-slate-400">{unlocked === 10 ? 'Final stage unlocked' : Math.max(0, nextXp - totalXp) + ' XP to next stage'}</p></div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#101722] p-5"><Target className="text-sky-300" size={20}/><h3 className="mt-3 font-semibold">Learn</h3><p className="mt-1 text-sm leading-5 text-slate-400">Short lessons explain the phraseology, meaning and when to use it.</p></div>
        <div className="rounded-xl border border-slate-800 bg-[#101722] p-5"><Headphones className="text-sky-300" size={20}/><h3 className="mt-3 font-semibold">Transmit</h3><p className="mt-1 text-sm leading-5 text-slate-400">Speak using local Whisper recognition, or type your transmission.</p></div>
        <div className="rounded-xl border border-slate-800 bg-[#101722] p-5"><Trophy className="text-sky-300" size={20}/><h3 className="mt-3 font-semibold">Improve</h3><p className="mt-1 text-sm leading-5 text-slate-400">Review missed items, understand the correction and repeat the exercise.</p></div>
      </section>

      <section className="space-y-5">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-sky-300">Your training roadmap</p><h2 className="mt-1 text-2xl font-semibold">10 stages to professional proficiency</h2><p className="mt-1 text-xs text-slate-400">Stages currently unlock by XP. Skill-based assessment gates are the next step in the training engine.</p></div>
        <div className="grid gap-4 lg:grid-cols-2">
          {LEVELS.map((level, index) => {
            const available = index < unlocked;
            const currentStage = index === currentIndex;
            return <article key={level.name} className={'rounded-xl border p-5 ' + (currentStage ? 'border-sky-300/70 bg-sky-300/[.07]' : available ? 'border-slate-700 bg-[#101722]' : 'border-slate-800 bg-[#0b1018] opacity-65')}>
              <div className="flex gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-sky-200">{available ? <span className="text-lg font-semibold">{String(index + 1).padStart(2,'0')}</span> : <Lock size={18}/>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-[10px] font-semibold uppercase tracking-widest text-sky-300">Stage {String(index + 1).padStart(2,'0')}</span><span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] text-slate-400">{level.tier}</span>{currentStage && <span className="rounded-full bg-sky-300 px-2 py-0.5 text-[10px] font-bold text-slate-950">CURRENT</span>}</div><h3 className="mt-1 text-lg font-semibold">{level.name}</h3><p className="mt-1 text-sm text-slate-400">{level.focus}</p></div></div>
              <ul className="mt-4 space-y-2">{level.skills.map(skill => <li key={skill} className="flex gap-2 text-xs leading-5 text-slate-300"><span className="text-sky-300">•</span>{skill}</li>)}</ul>
              <div className="mt-4 rounded-lg bg-black/20 p-3"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Practical assessment</p><p className="mt-1 text-xs text-slate-300">{level.exercise}</p></div>
              <div className="mt-4 flex items-center justify-between gap-3"><span className="text-[11px] text-slate-500">{available ? 'Training available' : 'Unlock at ' + XP[index] + ' XP'}</span><button disabled={!available} onClick={() => onNavigate(index < 3 ? 'lessons' : 'simulator')} className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs font-semibold hover:border-sky-300 hover:text-sky-200 disabled:cursor-not-allowed disabled:opacity-40">{index < 3 ? 'Study stage' : 'Practise stage'} <ChevronRight size={14}/></button></div>
            </article>;
          })}
        </div>
      </section>
      <section className="rounded-xl border border-amber-400/20 bg-amber-300/[.04] p-5"><p className="text-xs font-semibold uppercase tracking-widest text-amber-200">Training standard</p><p className="mt-2 text-sm leading-6 text-slate-300">This is a simulator-based learning pathway, not an aviation licence or official competency endorsement. Real-world radiotelephony proficiency requires training and assessment with a qualified flight instructor and applicable national procedures.</p></section>
    </div>
  </main>;
}
