'use client';

import React, { useState } from 'react';
import { LESSONS } from '@/data/lessons';
import { 
  BookOpen, ChevronRight, CheckCircle2, AlertCircle, 
  HelpCircle, Star, ArrowLeft, Check, Play, Award, Terminal, Activity,
  ShieldAlert
} from 'lucide-react';
import type { Lesson, Quiz, UserProfile } from '@/types';
import SpaceBackground from './SpaceBackground';
import ExamView from './ExamView';

interface LessonsViewProps {
  userProfile: UserProfile;
  onEarnXP: (amount: number) => void;
  onBackToDashboard: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
}

export default function LessonsView({ userProfile, onEarnXP, onBackToDashboard, onUpdateProfile }: LessonsViewProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [isExamOpen, setIsExamOpen] = useState(false);

  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentSectionIndex(0);
    setShowQuiz(false);
    setQuizScore(0);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleNextSection = () => {
    if (!selectedLesson) return;
    if (currentSectionIndex < selectedLesson.content.sections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
    } else if (selectedLesson.content.quizzes && selectedLesson.content.quizzes.length > 0) {
      setShowQuiz(true);
    } else {
      handleCompleteLesson();
    }
  };

  const handleSelectAnswer = (quizIdx: number, optionIdx: number) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [quizIdx]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!selectedLesson || !selectedLesson.content.quizzes) return;
    
    let correctCount = 0;
    selectedLesson.content.quizzes.forEach((quiz, idx) => {
      if (selectedAnswers[idx] === quiz.correctIndex) {
        correctCount++;
      }
    });

    setQuizScore(correctCount);
    setQuizSubmitted(true);
  };

  const handleCompleteLesson = () => {
    if (!selectedLesson) return;
    
    const xpReward = selectedLesson.xpReward;
    onEarnXP(xpReward);
    
    if (!completedLessons.includes(selectedLesson.id)) {
      setCompletedLessons(prev => [...prev, selectedLesson.id]);
    }
    
    setSelectedLesson(null);
  };

  return (
    <div className="flex-1 overflow-y-auto w-full flex flex-col items-center relative min-h-full">
      {/* Moving Telemetry Starfield Background (CORS & Offline Proof) */}
      <SpaceBackground />
      {/* Scrim overlay */}
      <div className="absolute inset-0 bg-black/75 z-0" />
      
      {selectedLesson ? (
        /* Active Lesson Crew Briefing */
        <div className="w-full max-w-3xl px-6 py-12 space-y-8 z-10 animate-slide-up">
          {/* Top navigation actions */}
          <div className="flex items-center justify-between border-b border-[#2a2a2f] pb-4 text-xs font-bold tracking-[1px] uppercase">
            <button 
              onClick={() => setSelectedLesson(null)}
              aria-label="Back to Crew Syllabus"
              className="flex items-center space-x-2 text-[#8a8a8f] hover:text-white transition-all spacex-focus-ring rounded-none"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Crew Syllabus</span>
            </button>
            <div className="text-white">
              Reward: +{selectedLesson.xpReward} XP
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-[#8a8a8f]">Briefing Module // {selectedLesson.category.toUpperCase().replace('_', ' ')}</span>
            <h1 className="text-2xl md:text-4xl font-bold tracking-[1px] uppercase text-white leading-tight">{selectedLesson.title}</h1>
          </div>

          {!showQuiz ? (
            /* Sections content */
            <div className="space-y-8">
              <div className="border border-[#3a3a3f] p-6 md:p-8 bg-black/55 backdrop-blur-sm space-y-6">
                <h2 className="text-xs font-bold text-white tracking-[1.2px] border-b border-[#2a2a2f] pb-3 uppercase flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-[#8a8a8f]" />
                  <span>Section {currentSectionIndex + 1}: {selectedLesson.content.sections[currentSectionIndex].title}</span>
                </h2>
                
                <div className="text-[#f0f0fa] text-sm leading-relaxed space-y-4 whitespace-pre-line font-sans font-normal">
                  {selectedLesson.content.sections[currentSectionIndex].body}
                </div>

                {/* Example Box */}
                {selectedLesson.content.sections[currentSectionIndex].example && (
                  <div className="mt-6 border-t border-[#2a2a2f] pt-6 space-y-4 bg-black/30 p-4 border border-[#2a2a2f]">
                    <h3 className="text-[10px] font-bold text-white tracking-[1px] uppercase">📡 Radio Comm Exchange Example</h3>
                    
                    <div className="space-y-3 font-mono text-xs">
                      <div>
                        <span className="text-[9px] font-bold text-[#8a8a8f] block uppercase mb-1">VHF-1 / ATC:</span>
                        <p className="text-white bg-black/40 p-3 border border-[#2a2a2f]">
                          {selectedLesson.content.sections[currentSectionIndex].example?.atcMessage}
                        </p>
                      </div>

                      <div>
                        <span className="text-[9px] font-bold text-[#8a8a8f] block uppercase mb-1">Decoded Parameters:</span>
                        <p className="text-[#8a8a8f]">
                          {selectedLesson.content.sections[currentSectionIndex].example?.meaning}
                        </p>
                      </div>

                      <div>
                        <span className="text-[9px] font-bold text-[#8a8a8f] block uppercase mb-1">VHF-1 / Pilot (Required Readback):</span>
                        <p 
                          className="text-white bg-black/60 p-3 border border-white/50 select-none"
                          onCopy={(e) => e.preventDefault()}
                        >
                          {selectedLesson.content.sections[currentSectionIndex].example?.readback}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Action controls */}
              <div className="flex items-center justify-between font-bold text-xs tracking-[1px] uppercase">
                <div className="text-[#8a8a8f]">
                  Part {currentSectionIndex + 1} of {selectedLesson.content.sections.length}
                </div>
                <button
                  type="button"
                  onClick={handleNextSection}
                  className="spacex-btn-filled"
                >
                  <span>
                    {currentSectionIndex < selectedLesson.content.sections.length - 1 
                      ? 'Next Section' 
                      : selectedLesson.content.quizzes && selectedLesson.content.quizzes.length > 0 
                      ? 'Begin Checkpoint' 
                      : 'Complete Module'
                    }
                  </span>
                  <ChevronRight className="w-4 h-4 ml-1.5 inline-block" />
                </button>
              </div>
            </div>
          ) : (
            /* Quiz View */
            <div className="space-y-8">
              <div className="border border-[#3a3a3f] p-6 md:p-8 bg-black/55 backdrop-blur-sm space-y-8">
                <div className="flex items-center space-x-2 border-b border-[#2a2a2f] pb-3">
                  <Activity className="w-4 h-4 text-white animate-pulse" />
                  <h2 className="text-xs font-bold text-white tracking-[1.2px] uppercase">Crew Checkpoint Evaluation</h2>
                </div>

                {selectedLesson.content.quizzes?.map((quiz, quizIdx) => (
                  <div key={quizIdx} className="space-y-4">
                    <p className="text-xs font-bold text-white tracking-[0.5px] uppercase">
                      Q-{quizIdx + 1}: {quiz.question}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5">
                      {quiz.options.map((opt, optIdx) => {
                        const isSelected = selectedAnswers[quizIdx] === optIdx;
                        const isCorrect = optIdx === quiz.correctIndex;
                        
                        let btnStyle = 'bg-transparent border border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white';

                        if (quizSubmitted) {
                          if (isCorrect) {
                            btnStyle = 'bg-green-500/10 border-green-500 text-green-400 font-bold';
                          } else if (isSelected) {
                            btnStyle = 'bg-red-500/10 border-red-500 text-red-400 font-bold';
                          } else {
                            btnStyle = 'bg-black/20 border-[#1a1a1f] text-[#4a4a4f]';
                          }
                        } else if (isSelected) {
                          btnStyle = 'bg-white border-white text-black font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectAnswer(quizIdx, optIdx)}
                            aria-label={`Option ${optIdx + 1}: ${opt}`}
                            className={`w-full px-4 py-3 text-left text-xs transition-all flex items-center justify-between rounded-full spacex-focus-ring ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <Check className="w-4 h-4 text-green-400" />}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="text-xs text-[#8a8a8f] bg-black/45 p-4 border border-[#2a2a2f] leading-relaxed">
                        <span className="font-bold text-white block mb-1 uppercase tracking-[0.5px]">Evaluation Feedback:</span>
                        {quiz.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex justify-end text-xs font-bold tracking-[1px] uppercase">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={Object.keys(selectedAnswers).length < (selectedLesson.content.quizzes?.length || 0)}
                    className="spacex-btn-filled disabled:opacity-35"
                  >
                    Submit Answers
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCompleteLesson}
                    className="spacex-btn-filled flex items-center space-x-2"
                  >
                    <Award className="w-4 h-4" />
                    <span>Sync Progress & Exit</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Lesson curriculum index grid */
        <div className="w-full max-w-4xl px-6 py-12 md:py-16 space-y-8 z-10 animate-slide-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2a2a2f] pb-4">
            <div>
              <div className="flex items-center space-x-2 text-[10px] font-bold text-[#8a8a8f] tracking-[1.5px] uppercase mb-1">
                <Terminal className="w-4 h-4 text-white" />
                <span>Training Operations / Syllabus Hub</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-[1px] uppercase text-white font-sans">Aeronautical Learning</h1>
              <p className="text-xs text-[#8a8a8f] mt-1">Review standard operational procedures, brevity cards, and envelope checks</p>
            </div>
            <button 
              onClick={onBackToDashboard}
              aria-label="Exit to Dashboard"
              className="text-[10px] font-bold tracking-[1.2px] uppercase border border-white/30 text-white px-4 py-2 hover:border-white transition-all bg-black/35 spacex-focus-ring"
            >
              Exit to Dashboard
            </button>
          </div>

          {/* Written Exam Callout Banner */}
          <div className="border border-red-500/30 bg-red-950/5 p-6 backdrop-blur-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden mb-8 select-none">
            <div className="absolute top-0 left-0 w-[4px] h-[4px] bg-red-500 border-t border-l border-red-500" />
            <div className="absolute bottom-0 right-0 w-[4px] h-[4px] bg-red-500 border-b border-r border-red-500" />
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-[10px] font-bold text-red-500 tracking-[1.5px] uppercase">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Command Checkpoint // Final Certification</span>
              </div>
              <h2 className="text-lg font-bold text-white uppercase tracking-[1px]">FAA/ICAO Written Examination</h2>
              <p className="text-xs text-[#8a8a8f] max-w-xl leading-relaxed">
                Test your theoretical knowledge across the entire aviation curriculum. Staking 200 XP is required to begin. Passing yields up to +300 XP completion bonus and unlocks certificate credentials.
              </p>
            </div>
            
            {userProfile.totalXp >= 200 ? (
              <button
                onClick={() => setIsExamOpen(true)}
                aria-label="Enter Written Exam Room"
                className="text-[10px] font-bold tracking-[1.2px] uppercase border border-red-500/50 text-red-400 px-6 py-3 hover:bg-red-500 hover:text-black hover:border-red-500 transition-all shrink-0 cursor-pointer rounded-none spacex-focus-ring"
              >
                Enter Exam Room
              </button>
            ) : (
              <div className="flex flex-col items-end gap-1.5 shrink-0 select-none">
                <button
                  disabled
                  className="text-[10px] font-bold tracking-[1.2px] uppercase border border-zinc-800 text-zinc-600 px-6 py-3 bg-zinc-950/40 shrink-0 cursor-not-allowed rounded-none"
                >
                  Exam Room Locked
                </button>
                <span className="text-[8px] font-bold text-red-500/80 tracking-[0.5px] uppercase font-mono">
                  {200 - userProfile.totalXp} XP REQUIRED TO UNLOCK
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LESSONS.map((lesson) => {
              const isCompleted = completedLessons.includes(lesson.id);
              return (
                <div 
                  key={lesson.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectLesson(lesson)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectLesson(lesson);
                    }
                  }}
                  aria-label={`Open syllabus module: ${lesson.title}. Reward: ${lesson.xpReward} XP. difficulty: ${lesson.difficulty}`}
                  className="border border-[#3a3a3f] bg-black/45 backdrop-blur-sm p-6 cursor-pointer hover:border-white transition-all flex justify-between items-start group spacex-focus-ring"
                >
                  <div className="space-y-4 flex-1 pr-4">
                    <div className="flex items-center space-x-3 text-[9px] font-bold uppercase tracking-[1px]">
                      <span className={`px-2 py-0.5 border ${
                        lesson.difficulty === 'beginner' 
                          ? 'border-green-500 text-green-400' 
                          : 'border-[#8a8a8f] text-[#8a8a8f]'
                      }`}>
                        {lesson.difficulty}
                      </span>
                      <span className="text-[#8a8a8f]">
                        {lesson.category.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xs font-bold text-white group-hover:text-[#8a8a8f] transition-all uppercase tracking-[0.5px]">
                        {lesson.title}
                      </h2>
                      <p className="text-[11px] text-[#8a8a8f] mt-1.5 leading-relaxed line-clamp-2">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="text-[9px] font-bold text-[#8a8a8f] uppercase tracking-[0.5px]">
                      Module Reward: +{lesson.xpReward} XP
                    </div>
                  </div>

                  <div className="mt-2 text-[#8a8a8f] group-hover:text-white transition-all">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Virtual Written Exam Console Panel overlay */}
      <ExamView
        isOpen={isExamOpen}
        onClose={() => setIsExamOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={onUpdateProfile}
      />
    </div>
  );
}
