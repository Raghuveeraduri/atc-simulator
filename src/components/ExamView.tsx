'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Timer, Award, Play, AlertOctagon, CornerDownRight, Check, X, RefreshCw } from 'lucide-react';
import { EXAM_QUESTIONS, ExamQuestion } from '../data/examQuestions';
import { UserProfile } from '../types';
import { getRankForXP } from '../lib/utils';

interface ExamViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function ExamView({ userProfile, onUpdateProfile, onClose, isOpen }: ExamViewProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [fillInput, setFillInput] = useState('');
  
  // Timer (60 minutes = 3600 seconds)
  const [timeLeft, setTimeLeft] = useState(3600);
  const [examStatus, setExamStatus] = useState<'intro' | 'active' | 'completed' | 'aborted' | 'cheat_detected'>('intro');
  const [finalScore, setFinalScore] = useState(0);
  const [finalGrade, setFinalGrade] = useState<'A' | 'B' | 'C' | 'FAIL'>('FAIL');
  const [cheatReason, setCheatReason] = useState('');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Disable Copy, Paste, Right-Click, and PrintScreen
  useEffect(() => {
    if (examStatus !== 'active') return;

    const preventAction = (e: Event) => e.preventDefault();
    
    document.addEventListener('copy', preventAction);
    document.addEventListener('cut', preventAction);
    document.addEventListener('paste', preventAction);
    document.addEventListener('contextmenu', preventAction);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        alert('SCREENSHOT VIOLATION: Capturing exam pages is prohibited.');
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('copy', preventAction);
      document.removeEventListener('cut', preventAction);
      document.removeEventListener('paste', preventAction);
      document.removeEventListener('contextmenu', preventAction);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [examStatus]);

  // Tab Switch & Focus Loss Security Check
  useEffect(() => {
    if (examStatus !== 'active') return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerCheatDetection('Tab or window switch detected');
      }
    };

    const handleBlur = () => {
      // Focus lost (user clicking outside, opening another app, screenshot tool etc.)
      triggerCheatDetection('Focus lost (window blurred)');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [examStatus]);

  // Request & Enforce Fullscreen
  const enterFullscreen = async () => {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      }
    } catch (err) {
      console.warn('Could not launch fullscreen mode:', err);
    }
  };

  const exitFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Could not exit fullscreen mode:', err);
    }
  };

  // Fullscreen Exit Event Listener (detects user exiting manually)
  useEffect(() => {
    if (examStatus !== 'active') return;

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        // User exited fullscreen manually (e.g. Esc key)
        triggerCheatDetection('Fullscreen mode deactivated manually');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [examStatus]);

  // Timer Countdown loop
  useEffect(() => {
    if (examStatus === 'active') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleCompleteExam(true); // Auto-submit when timer expires
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examStatus]);

  const triggerCheatDetection = (reason: string) => {
    if (examStatus !== 'active') return;
    setCheatReason(reason);
    setExamStatus('cheat_detected');
    exitFullscreen();
    if (timerRef.current) clearInterval(timerRef.current);

    // Cheating is treated as a FAIL, stake of 200 XP is lost completely (no refund)
    // XP was already deducted when starting, so no further deduction is needed.
  };

  const handleStartExam = async () => {
    if (userProfile.totalXp < 200) {
      alert('INSUFFICIENT TELEMETRY: 200 XP stake required to unlock written exam.');
      return;
    }

    // Deduct 200 XP stake immediately
    const nextXp = userProfile.totalXp - 200;
    const updatedProfile = {
      ...userProfile,
      totalXp: nextXp,
      currentRank: getRankForXP(nextXp).level
    };
    onUpdateProfile(updatedProfile);

    // Initializations
    setAnswers({});
    setFillInput('');
    setCurrentIdx(0);
    setTimeLeft(3600);
    setExamStatus('active');

    // Trigger fullscreen
    await enterFullscreen();
  };

  const handleAbortExam = async () => {
    const confirmAbort = window.confirm(
      'WARNING: Aborting will cancel the exam, exit full screen, and refund only 50% of your staked XP (Net: -100 XP). Proceed?'
    );

    if (confirmAbort) {
      setExamStatus('aborted');
      await exitFullscreen();
      if (timerRef.current) clearInterval(timerRef.current);

      // Refund 100 XP (50% of stake)
      const nextXp = userProfile.totalXp + 100;
      const updatedProfile = {
        ...userProfile,
        totalXp: nextXp,
        currentRank: getRankForXP(nextXp).level
      };
      onUpdateProfile(updatedProfile);
    }
  };

  const handleSelectMultipleChoice = (optionIdx: number) => {
    const q = EXAM_QUESTIONS[currentIdx];
    setAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));
  };

  const handleNextQuestion = () => {
    const q = EXAM_QUESTIONS[currentIdx];
    if (q.type === 'fill-in-the-blank') {
      // Save typed input
      setAnswers((prev) => ({ ...prev, [q.id]: fillInput.trim() }));
    }

    if (currentIdx < EXAM_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      // Pre-fill next input if already answered
      const nextQ = EXAM_QUESTIONS[currentIdx + 1];
      setFillInput((answers[nextQ.id] as string) || '');
    } else {
      // Last question submitted, complete the exam
      handleCompleteExam();
    }
  };

  const handlePrevQuestion = () => {
    if (currentIdx > 0) {
      const q = EXAM_QUESTIONS[currentIdx];
      if (q.type === 'fill-in-the-blank') {
        setAnswers((prev) => ({ ...prev, [q.id]: fillInput.trim() }));
      }

      setCurrentIdx((prev) => prev - 1);
      const prevQ = EXAM_QUESTIONS[currentIdx - 1];
      setFillInput((answers[prevQ.id] as string) || '');
    }
  };

  const handleCompleteExam = async (isTimeExpired = false) => {
    await exitFullscreen();
    if (timerRef.current) clearInterval(timerRef.current);

    // Compute score
    let correctCount = 0;
    EXAM_QUESTIONS.forEach((q) => {
      const userAns = answers[q.id];
      if (q.type === 'multiple-choice') {
        if (Number(userAns) === q.correctAnswer) {
          correctCount++;
        }
      } else {
        const correctStr = String(q.correctAnswer).trim().toLowerCase();
        const userStr = String(userAns || '').trim().toLowerCase();
        if (userStr === correctStr) {
          correctCount++;
        }
      }
    });

    setFinalScore(correctCount);
    
    // Grading logic (Score out of 50: 70% passing = 35/50)
    let grade: 'A' | 'B' | 'C' | 'FAIL' = 'FAIL';
    let xpToRefund = 0; // Staking refunds/bonuses

    const scorePct = (correctCount / EXAM_QUESTIONS.length) * 100;

    if (scorePct >= 90) {
      grade = 'A';
      // Pass: return 200 XP stake + 300 XP bonus (Total: +500 XP)
      xpToRefund = 500;
    } else if (scorePct >= 80) {
      grade = 'B';
      // Pass: return 200 XP stake + 150 XP bonus (Total: +350 XP)
      xpToRefund = 350;
    } else if (scorePct >= 70) {
      grade = 'C';
      // Pass: return 200 XP stake + 0 XP bonus (Total: +200 XP)
      xpToRefund = 200;
    } else {
      grade = 'FAIL';
      // Fail: lose 200 XP stake (0 XP returned)
      xpToRefund = 0;
    }

    setFinalGrade(grade);
    setExamStatus('completed');

    // Update profile total XP
    const nextXp = userProfile.totalXp + xpToRefund;
    const updatedProfile = {
      ...userProfile,
      totalXp: nextXp,
      currentRank: getRankForXP(nextXp).level
    };
    onUpdateProfile(updatedProfile);

    if (isTimeExpired) {
      alert('TIME EXPIRED: The 60-minute duration has ended. Your exam was submitted automatically.');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  const currentQuestion = EXAM_QUESTIONS[currentIdx];
  const isQuestionAnswered = 
    currentQuestion.type === 'multiple-choice'
      ? answers[currentQuestion.id] !== undefined
      : fillInput.trim() !== '';

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black text-white flex flex-col font-sans select-none overflow-hidden"
    >
      {/* Intro state layout */}
      {examStatus === 'intro' && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-2xl mx-auto space-y-8 animate-slide-up">
          <div className="p-4 border border-amber-500/30 bg-amber-500/5 rounded-full">
            <Timer className="w-12 h-12 text-amber-500" />
          </div>
          
          <div className="space-y-3">
            <span className="text-[10px] font-bold tracking-[2px] uppercase text-[#8a8a8f]">Syllabus Written Checkpoint</span>
            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-[1px]">FAA/ICAO written exam</h1>
            <p className="text-xs text-[#8a8a8f] max-w-md mx-auto leading-relaxed">
              Verify your comprehension of phonetic spelling, airspace control boundaries, airport taxi clearances, emergency rules, and communications phraseology.
            </p>
          </div>

          {/* Exam conditions list */}
          <div className="border border-[#2a2a2f] bg-[#0c0c0f] p-5 w-full text-left font-mono text-[11px] space-y-3.5 leading-relaxed">
            <div className="flex items-start space-x-2.5">
              <CornerDownRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>DURATION: <span className="text-white">60 Minutes</span> (50 Questions total)</span>
            </div>
            <div className="flex items-start space-x-2.5">
              <CornerDownRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>STAKED ENTRANCE FEE: <span className="text-white">200 XP</span> (Deducted from current total)</span>
            </div>
            <div className="flex items-start space-x-2.5">
              <CornerDownRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>PASSING RATIO: <span className="text-white">&ge; 70%</span> (Grade C) returns stake. <span className="text-white">&ge; 80%</span> yields +150 XP bonus. <span className="text-white">&ge; 90%</span> yields +300 XP bonus.</span>
            </div>
            <div className="flex items-start space-x-2.5">
              <CornerDownRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>SECURITY PROTOCOLS: <span className="text-red-500">FULLSCREEN MANDATORY</span>. Window blurs, tab switching, print screens, copy-pasting, or exiting fullscreen triggers instant failure with loss of staked XP.</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <button
              onClick={onClose}
              className="spacex-btn-ghost w-full sm:w-auto"
            >
              Cancel
            </button>
            <button
              onClick={handleStartExam}
              className="spacex-btn-filled w-full sm:w-auto flex items-center justify-center space-x-2"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>Start Exam (-200 XP)</span>
            </button>
          </div>
        </div>
      )}

      {/* Active state layout */}
      {examStatus === 'active' && (
        <div className="flex-1 flex flex-col min-h-0 bg-[#060608]">
          {/* Top Status Header */}
          <header className="border-b border-[#2a2a2f] bg-black px-6 py-4 flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center space-x-3">
              <div className="px-2 py-1 bg-red-950/40 border border-red-500/30 text-red-500 text-[9px] font-bold tracking-[1.5px] uppercase flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>EXAM SECURE CONSOLE</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-8 text-xs font-mono">
              <div className="hidden sm:block text-[#8a8a8f]">
                STAKED: <span className="text-white font-bold">200 XP</span>
              </div>
              <div className="text-[#8a8a8f]">
                PROGRESS: <span className="text-white font-bold">{currentIdx + 1}/50</span>
              </div>
              <div className="flex items-center space-x-1.5 text-white font-bold px-3 py-1.5 border border-red-500/30 bg-red-950/20">
                <Timer className="w-4 h-4 text-red-500" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>
          </header>

          {/* Main Question Panel */}
          <div className="flex-1 overflow-y-auto p-6 md:p-12 flex flex-col justify-center max-w-3xl mx-auto w-full">
            <div className="space-y-8 animate-slide-up">
              {/* Question metadata / context */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold tracking-[1.5px] text-[#8a8a8f] uppercase block font-mono">
                  QUESTION {currentIdx + 1} OF 50 // TYPE: {currentQuestion.type.replace('-', ' ').toUpperCase()}
                </span>
                
                {currentQuestion.scenario && (
                  <div className="border border-[#2a2a2f] bg-black/40 p-4 font-mono text-xs text-[#8a8a8f] leading-relaxed relative">
                    <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-[#8a8a8f]" />
                    <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-[#8a8a8f]" />
                    <span className="text-[9px] font-bold text-white block uppercase mb-1.5">Context Scenario:</span>
                    {currentQuestion.scenario}
                  </div>
                )}
                
                <h2 className="text-lg md:text-xl font-bold uppercase tracking-[0.5px] text-white font-sans leading-snug select-none">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* Answers controls */}
              <div className="space-y-4">
                {currentQuestion.type === 'multiple-choice' ? (
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQuestion.options?.map((opt, optIdx) => {
                      const isSelected = answers[currentQuestion.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectMultipleChoice(optIdx)}
                          className={`w-full px-5 py-3.5 text-left text-xs transition-all border rounded-none flex items-center justify-between ${
                            isSelected
                              ? 'bg-white border-white text-black font-bold'
                              : 'bg-transparent border-[#2a2a2f] text-[#8a8a8f] hover:border-white hover:text-white'
                          }`}
                        >
                          <span>{opt}</span>
                          {isSelected && <div className="w-1.5 h-1.5 bg-black" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className="text-[9px] font-bold text-[#8a8a8f] uppercase tracking-[1px] block">Write response:</span>
                    <input
                      type="text"
                      value={fillInput}
                      onChange={(e) => setFillInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && isQuestionAnswered && handleNextQuestion()}
                      placeholder="Type correct word or code..."
                      onPaste={(e) => e.preventDefault()}
                      onCopy={(e) => e.preventDefault()}
                      onCut={(e) => e.preventDefault()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => e.preventDefault()}
                      autoComplete="off"
                      className="w-full bg-black border border-[#2a2a2f] text-white px-4 py-3 text-sm focus:outline-none focus:border-white placeholder-slate-600 font-mono rounded-none"
                    />
                  </div>
                )}
              </div>

              {/* Navigation Action Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-[#2a2a2f]">
                <button
                  onClick={handlePrevQuestion}
                  disabled={currentIdx === 0}
                  className="px-5 py-2.5 border border-[#2a2a2f] text-[#8a8a8f] hover:text-white disabled:opacity-20 disabled:hover:text-[#8a8a8f] text-xs font-bold uppercase tracking-[1px] rounded-none"
                >
                  Previous
                </button>
                
                <button
                  onClick={handleNextQuestion}
                  disabled={!isQuestionAnswered}
                  className="spacex-btn-filled text-xs disabled:opacity-20"
                >
                  {currentIdx === EXAM_QUESTIONS.length - 1 ? 'Finish Exam' : 'Next Question'}
                </button>
              </div>
            </div>
          </div>

          {/* Abort footer bar */}
          <footer className="border-t border-[#2a2a2f] bg-black px-6 py-3 flex items-center justify-between shrink-0">
            <span className="text-[9px] text-[#4a4a4f] uppercase tracking-[0.5px]">Aviation Command written examination</span>
            <button
              onClick={handleAbortExam}
              className="text-[9px] font-bold text-red-500 border border-red-950 hover:bg-red-950/20 px-3.5 py-1.5 transition-all uppercase tracking-[1px]"
            >
              Abort Exam (-100 XP)
            </button>
          </footer>
        </div>
      )}

      {/* Completed state layout */}
      {examStatus === 'completed' && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-2xl mx-auto space-y-8 animate-slide-up">
          <div className={`p-4 border rounded-full ${
            finalGrade === 'FAIL' ? 'border-red-500/30 bg-red-500/5' : 'border-green-500/30 bg-green-500/5'
          }`}>
            <Award className={`w-12 h-12 ${finalGrade === 'FAIL' ? 'text-red-500' : 'text-green-500'}`} />
          </div>

          <div className="space-y-3">
            <span className="text-[10px] font-bold tracking-[2px] uppercase text-[#8a8a8f]">Evaluation Completed</span>
            <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-[1px]">Exam outcome report</h1>
            <p className="text-xs text-[#8a8a8f] max-w-md mx-auto leading-relaxed">
              Your written examination responses have been checked against the FAA/ICAO database.
            </p>
          </div>

          <div className="border border-[#2a2a2f] bg-[#0c0c0f] p-6 w-full max-w-sm flex flex-col items-center space-y-4 font-mono">
            <div className="text-center">
              <span className="text-[10px] text-[#8a8a8f] uppercase tracking-[1px]">Final Grade</span>
              <div className={`text-6xl font-bold mt-1 ${
                finalGrade === 'FAIL' ? 'text-red-500' : 'text-green-400'
              }`}>
                {finalGrade}
              </div>
            </div>
            
            <div className="w-full border-t border-[#2a2a2f] pt-4 text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-[#8a8a8f]">SCORE:</span>
                <span className="text-white font-bold">{finalScore} / 50 ({Math.round((finalScore / 50) * 100)}%)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8a8a8f]">OUTCOME:</span>
                <span className={`font-bold ${finalGrade === 'FAIL' ? 'text-red-500' : 'text-green-400'}`}>
                  {finalGrade === 'FAIL' ? 'UNSATISFACTORY (FAILED)' : 'PASSED'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2a2a2f] pt-2 mt-2">
                <span className="text-[#8a8a8f]">XP RECONCILIATION:</span>
                <span className={`font-bold ${
                  finalGrade === 'FAIL' ? 'text-red-400' : 'text-green-400'
                }`}>
                  {finalGrade === 'A' && '+300 XP (REFUND + BONUS)'}
                  {finalGrade === 'B' && '+150 XP (REFUND + BONUS)'}
                  {finalGrade === 'C' && '0 XP CHANGE (REFUND ONLY)'}
                  {finalGrade === 'FAIL' && '-200 XP (STAKE FORFEITED)'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="spacex-btn-filled px-8"
          >
            Return to Briefings
          </button>
        </div>
      )}

      {/* Aborted state layout */}
      {examStatus === 'aborted' && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-md mx-auto space-y-6 animate-slide-up">
          <AlertOctagon className="w-12 h-12 text-red-500" />
          <h1 className="text-2xl font-bold uppercase tracking-[1px]">Exam aborted</h1>
          <p className="text-xs text-[#8a8a8f] leading-relaxed">
            You exited the exam room before completion. Staked XP was partially refunded.
          </p>
          <div className="border border-red-500/20 bg-red-950/10 p-4 w-full text-center text-xs font-mono text-red-400">
            NET LOSS: -100 XP (100 XP Returned)
          </div>
          <button
            onClick={onClose}
            className="spacex-btn-filled w-full"
          >
            Exit Exam Room
          </button>
        </div>
      )}

      {/* Cheat detected layout */}
      {examStatus === 'cheat_detected' && (
        <div className="flex-1 flex flex-col justify-center items-center p-6 text-center max-w-md mx-auto space-y-6 animate-slide-up">
          <ShieldAlert className="w-12 h-12 text-red-500 animate-bounce" />
          <h1 className="text-2xl font-bold uppercase tracking-[1px] text-red-500">Security breach detected</h1>
          <p className="text-xs text-[#8a8a8f] leading-relaxed">
            The exam console detected an integrity violation: <span className="text-white font-bold font-mono">{cheatReason}</span>.
          </p>
          <div className="border border-red-500/20 bg-red-950/20 p-5 w-full text-center text-xs font-mono text-red-400 space-y-2">
            <div>STATUS: DISQUALIFIED</div>
            <div>NET LOSS: -200 XP (STAKE FORFEITED)</div>
          </div>
          <button
            onClick={onClose}
            className="spacex-btn-filled w-full bg-red-600 hover:bg-red-700 text-white border-red-600 hover:border-red-700 font-bold"
          >
            Close Exam Console
          </button>
        </div>
      )}
    </div>
  );
}
