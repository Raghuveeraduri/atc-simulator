'use client';

import React, { useState, useEffect } from 'react';
import { 
  Radio, BookOpen, Trophy, Settings, Layout, Flame, Star, 
  Menu, X, Sparkles, Award, User, Volume2, ShieldAlert
} from 'lucide-react';
import AcademyPathView from '@/components/AcademyPathView';
import AviationSimulator from '@/components/AviationSimulator';
import LessonsView from '@/components/LessonsView';
import type { UserProfile } from '@/types';
import { getRankForXP } from '@/lib/utils';

function getUpdatedStreak(profile: UserProfile): { streakDays: number; streakLastActivity: string } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!profile.streakLastActivity) {
    return {
      streakDays: 1,
      streakLastActivity: now.toISOString()
    };
  }

  const lastActivityDate = new Date(profile.streakLastActivity);
  const lastActivity = new Date(
    lastActivityDate.getFullYear(),
    lastActivityDate.getMonth(),
    lastActivityDate.getDate()
  );

  const diffTime = today.getTime() - lastActivity.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return {
      streakDays: profile.streakDays + 1,
      streakLastActivity: now.toISOString()
    };
  } else if (diffDays > 1) {
    return {
      streakDays: 1,
      streakLastActivity: now.toISOString()
    };
  } else {
    return {
      streakDays: profile.streakDays,
      streakLastActivity: typeof profile.streakLastActivity === 'string'
        ? profile.streakLastActivity
        : (profile.streakLastActivity as Date).toISOString()
    };
  }
}

export default function Home() {
  const [activeView, setActiveView] = useState<'dashboard' | 'simulator' | 'lessons'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const isConsoleLocked = activeView === 'simulator' && isSimulationActive;

  // Initialize or load user profile from local storage
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 'pilot-1',
    email: 'student@atcacademy.ai',
    displayName: 'Aviation Cadet',
    experienceLevel: 'beginner',
    learningMode: 'student',
    totalXp: 0,
    currentRank: 1,
    streakDays: 1,
    streakFreezesAvailable: 2,
    preferences: {
      voiceAccent: 'us',
      autoPlayAtcVoice: true,
      showPhoneticHelp: true,
      radioStaticEffect: true
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('atc_user_profile');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as UserProfile;
          const correctedRank = getRankForXP(parsed.totalXp).level;
          const updated = {
            ...parsed,
            currentRank: correctedRank
          };
          setUserProfile(updated);
          if (parsed.currentRank !== correctedRank) {
            localStorage.setItem('atc_user_profile', JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const saveProfile = (updated: UserProfile) => {
    setUserProfile(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atc_user_profile', JSON.stringify(updated));
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleNavigate = (view: 'dashboard' | 'simulator' | 'lessons') => {
    setSidebarOpen(false);
    setIsSimulationActive(false);
    setActiveView(view);
  };

  const handleUpdateProfile = (updatedFields: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const nextXp = updatedFields.totalXp !== undefined ? updatedFields.totalXp : prev.totalXp;
      const nextRank = getRankForXP(nextXp).level;
      const merged = {
        ...prev,
        ...updatedFields,
        currentRank: nextRank
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('atc_user_profile', JSON.stringify(merged));
      }
      return merged;
    });
  };

  const handleEarnXP = (amount: number) => {
    setUserProfile((prev) => {
      const nextXp = prev.totalXp + amount;
      const nextRank = getRankForXP(nextXp).level;
      const streakInfo = getUpdatedStreak(prev);
      const updated = {
        ...prev,
        totalXp: nextXp,
        currentRank: nextRank,
        streakDays: streakInfo.streakDays,
        streakLastActivity: streakInfo.streakLastActivity
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('atc_user_profile', JSON.stringify(updated));
      }
      return updated;
    });
    showToast(`TELEMETRY REWARD: +${amount} XP`);
  };

  const handleSessionComplete = (xpEarned: number, accuracy: number) => {
    setUserProfile((prev) => {
      const nextXp = prev.totalXp + xpEarned;
      const nextRank = getRankForXP(nextXp).level;
      const streakInfo = getUpdatedStreak(prev);
      const updated = {
        ...prev,
        totalXp: nextXp,
        currentRank: nextRank,
        streakDays: streakInfo.streakDays,
        streakLastActivity: streakInfo.streakLastActivity
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('atc_user_profile', JSON.stringify(updated));
      }
      return updated;
    });
    setIsSimulationActive(false);
    setActiveView('dashboard');
    showToast(`MISSION OUTCOME: ACCURACY ${accuracy}% // +${xpEarned} XP`);
  };

  return (
    <div className="flex flex-col h-screen bg-black text-white font-sans overflow-hidden">
      
      {/* SpaceX Fixed Top Header Navigation */}
      <header className="w-full bg-black border-b border-[#2a2a2f] px-6 py-4 flex items-center justify-between shrink-0 select-none z-40">
        
        {/* Brand Logo - Uppercase Display font */}
        <div className="flex items-center space-x-3">
          <div className="p-1.5 border border-[#3a3a3f]">
            <Radio className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <span className="font-bold text-xs tracking-[1.5px] uppercase block leading-none">Pilot Radio Academy</span>
            <span className="text-[10px] text-[#8a8a8f] font-normal tracking-[1px] uppercase block mt-1">Professional Radiotelephony Training</span>
          </div>
        </div>

        {/* Desktop Top-nav options */}
        {isConsoleLocked ? (
          <div className="hidden md:flex items-center space-x-2 text-[10px] text-red-500 font-bold font-mono border border-red-500/30 px-3.5 py-1.5 bg-red-950/20 uppercase tracking-[1px] select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span>Live Training Session // Console Locked</span>
          </div>
        ) : (
          <nav className="hidden md:flex items-center space-x-8 text-xs font-bold tracking-[1.2px] uppercase">
            <button
              onClick={() => handleNavigate('dashboard')}
              className={`transition-all pb-1.5 border-b uppercase ${
                activeView === 'dashboard'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#8a8a8f] hover:text-white'
              }`}
            >
              Training Path
            </button>
            
            <button
              onClick={() => handleNavigate('simulator')}
              className={`transition-all pb-1.5 border-b uppercase ${
                activeView === 'simulator'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#8a8a8f] hover:text-white'
              }`}
            >
              Radio Practice
            </button>
            
            <button
              onClick={() => handleNavigate('lessons')}
              className={`transition-all pb-1.5 border-b uppercase ${
                activeView === 'lessons'
                  ? 'border-white text-white'
                  : 'border-transparent text-[#8a8a8f] hover:text-white'
              }`}
            >
              Learning Modules
            </button>
          </nav>
        )}

        {/* Pilot Telemetry Quick Stats */}
        <div className="hidden md:flex items-center space-x-6 text-[10px] font-bold tracking-[1px] text-[#8a8a8f] uppercase">
          <div>
            <span className="text-white">XP:</span> {userProfile.totalXp}
          </div>
          <div>
            <span className="text-white">RANK:</span> {getRankForXP(userProfile.totalXp).level}
          </div>
          <div>
            <span className="text-white">STREAK:</span> {userProfile.streakDays} DAYS
          </div>
        </div>

        {/* Mobile Hamburger menu */}
        <div className="md:hidden flex items-center space-x-3">
          <span className="text-[10px] text-[#8a8a8f] font-bold uppercase">{userProfile.totalXp} XP</span>
          {!isConsoleLocked && (
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 border border-[#2a2a2f] text-white bg-[#0a0a0a]"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 top-[60px] z-50 bg-black/95 flex flex-col p-6 space-y-6 animate-slide-up border-t border-[#2a2a2f]">
          <nav className="flex flex-col space-y-4 text-sm font-bold tracking-[1.5px] uppercase">
            <button
              onClick={() => handleNavigate('dashboard')}
              className="text-left py-2 border-b border-[#2a2a2f] text-white"
            >
              Dashboard
            </button>
            <button
              onClick={() => handleNavigate('simulator')}
              className="text-left py-2 border-b border-[#2a2a2f] text-white"
            >
              Flight Simulator
            </button>
            <button
              onClick={() => handleNavigate('lessons')}
              className="text-left py-2 border-b border-[#2a2a2f] text-white"
            >
              Crew Briefings
            </button>
          </nav>
        </div>
      )}

      {/* Main Content Area Container */}
      <main className="flex-1 flex flex-col min-h-0 relative bg-black">
        
        {/* Toast Notification (Sleek minimalist bar at the top) */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-black border border-white text-white px-6 py-2.5 rounded-none font-mono text-[10px] font-bold tracking-[1px] uppercase shadow-2xl flex items-center space-x-2 animate-slide-up">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>{toastMessage}</span>
          </div>
        )}

        {activeView === 'dashboard' && (
          <AcademyPathView 
            userProfile={userProfile} 
            onNavigate={handleNavigate}
            onSelectMission={(missionId) => {
              handleNavigate('simulator');
            }}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
        {activeView === 'simulator' && (
          <AviationSimulator 
            onSessionComplete={handleSessionComplete}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onSimulationStateChange={setIsSimulationActive}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
        {activeView === 'lessons' && (
          <LessonsView 
            userProfile={userProfile}
            onEarnXP={handleEarnXP}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onUpdateProfile={handleUpdateProfile}
          />
        )}
      </main>

    </div>
  );
}
