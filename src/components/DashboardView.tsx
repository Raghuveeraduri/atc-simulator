'use client';

import React, { useState } from 'react';
import { 
  Flame, Star, BookOpen, Trophy, Activity, Terminal,
  Edit2, Check, X
} from 'lucide-react';
import { getRankForXP, getNextRank } from '@/lib/utils';
import { MISSIONS } from '@/data/missions';
import type { UserProfile } from '@/types';
import SpaceBackground from './SpaceBackground';
import Epaulet from './Epaulet';
import CertificateModal from './CertificateModal';
import AeoFAQ from './AeoFAQ';

interface DashboardViewProps {
  userProfile: UserProfile;
  onNavigate: (view: 'dashboard' | 'simulator' | 'lessons') => void;
  onSelectMission: (missionId: string) => void;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
}

export default function DashboardView({ 
  userProfile, 
  onNavigate, 
  onSelectMission,
  onUpdateProfile 
}: DashboardViewProps) {
  const currentRank = getRankForXP(userProfile.totalXp);
  const { rank: nextRank, xpNeeded, progress } = getNextRank(userProfile.totalXp);

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userProfile.displayName);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  const handleStartEdit = () => {
    setTempName(userProfile.displayName);
    setIsEditingName(true);
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateProfile?.({
        ...userProfile,
        displayName: tempName.trim()
      });
      setIsEditingName(false);
    }
  };

  return (
    <div 
      className="flex-1 overflow-y-auto w-full flex flex-col items-center relative min-h-full"
    >
      {/* Moving Telemetry Starfield Background (CORS & Offline Proof) */}
      <SpaceBackground />
      {/* Dark overlay scrim to maintain legibility */}
      <div className="absolute inset-0 bg-black/65 z-0" />
      
      <div className="w-full max-w-5xl px-6 py-12 md:py-16 space-y-12 z-10 animate-slide-up">
        
        {/* PILOT STATUS HEADERS */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#3a3a3f] pb-6">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex items-center space-x-2 text-[10px] font-bold text-[#8a8a8f] tracking-[1.5px] uppercase select-none">
              <Activity className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>Telemetry Feed // Pilot Deck Alpha</span>
            </div>
            
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#8a8a8f] uppercase tracking-[1px] block select-none">Welcome, Cadet</span>
              
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-black border border-white text-white px-3 py-1.5 text-2xl md:text-4xl font-bold uppercase tracking-[1px] focus:outline-none max-w-[240px] md:max-w-[350px] rounded-none"
                    placeholder="Enter Name"
                    maxLength={25}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') setIsEditingName(false);
                    }}
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-2 border border-white text-white hover:bg-white hover:text-black transition-all cursor-pointer"
                    title="Save Name"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsEditingName(false)}
                    className="p-2 border border-[#3a3a3f] text-[#8a8a8f] hover:text-white transition-all cursor-pointer"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 group">
                  <h1 className="text-3xl md:text-5xl font-bold tracking-[1.5px] uppercase text-white font-sans leading-none break-all">
                    {userProfile.displayName}
                  </h1>
                  <button
                    onClick={handleStartEdit}
                    className="p-1.5 text-[#8a8a8f] hover:text-white transition-all border border-transparent hover:border-[#3a3a3f] rounded-none cursor-pointer flex items-center"
                    title="Edit Pilot Name"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-[#8a8a8f] tracking-[0.5px] uppercase select-none">
              Assigned Radio calls: Verbatim check sequence requested
            </p>
          </div>
          
          {/* Top Quick Stats */}
          <div className="flex items-center gap-4 text-xs font-bold tracking-[1px] uppercase text-[#8a8a8f] shrink-0 select-none">
            {/* Streak Card */}
            <div className="flex items-center gap-3 border border-[#3a3a3f] px-4 py-2.5 bg-black/55 backdrop-blur-sm relative hover:border-white transition-all duration-300">
              <div className="absolute top-0 left-0 w-[4px] h-[4px] bg-white border-t border-l border-white" />
              <div className="absolute bottom-0 right-0 w-[4px] h-[4px] bg-white border-b border-r border-white" />
              <Flame className="w-4 h-4 text-amber-500 animate-pulse shrink-0" />
              <div className="flex flex-col leading-none">
                <span className="text-white text-sm font-mono whitespace-nowrap">{userProfile.streakDays}D</span>
                <span className="text-[8px] text-[#8a8a8f] mt-1 whitespace-nowrap">STREAK</span>
              </div>
            </div>

            {/* XP Card */}
            <div className="flex items-center gap-3 border border-[#3a3a3f] px-4 py-2.5 bg-black/55 backdrop-blur-sm relative hover:border-white transition-all duration-300">
              <div className="absolute top-0 left-0 w-[4px] h-[4px] bg-white border-t border-l border-white" />
              <div className="absolute bottom-0 right-0 w-[4px] h-[4px] bg-white border-b border-r border-white" />
              <Star className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="flex flex-col leading-none">
                <span className="text-white text-sm font-mono whitespace-nowrap">{userProfile.totalXp}</span>
                <span className="text-[8px] text-[#8a8a8f] mt-1 whitespace-nowrap">TOTAL XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* GOLD CERTIFICATE CALL-OUT CONTAINER */}
        {currentRank.level >= 8 && (
          <div className="border border-amber-500/40 bg-gradient-to-r from-amber-950/20 via-amber-950/5 to-transparent p-5 backdrop-blur-sm flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slide-up">
            <div className="flex items-center space-x-4">
              <div className="p-2 border border-amber-500/30 bg-amber-500/10">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-amber-400 tracking-[1.5px] uppercase">
                  ✓ 4-Stripe Command License Achieved // Flight Commander Certificate Unlocked
                </div>
                <p className="text-[11px] text-[#8a8a8f] uppercase tracking-[0.5px]">
                  Official SpaceX Aerospace Division digital credentials issued
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setIsCertModalOpen(true)}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-[1px] transition-all cursor-pointer"
            >
              View Certificate
            </button>
          </div>
        )}

        {/* PROGRESSION BLOCKS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Career details */}
          <div className="md:col-span-2 border border-[#3a3a3f] p-6 bg-black/40 backdrop-blur-sm flex flex-col justify-between space-y-6">
            <div className="flex items-center justify-between border-b border-[#2a2a2f] pb-4">
              <div className="flex items-center space-x-4">
                {/* Epaulet badge next to the Cadet rank info */}
                <Epaulet level={currentRank.level} />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-[#8a8a8f] uppercase tracking-[1.5px]">Flight Certification License</span>
                  <h3 className="text-lg font-bold text-white uppercase tracking-[1px]">{currentRank.title}</h3>
                </div>
              </div>
              <span className="text-xs font-bold text-white border border-white px-3 py-1.5 rounded-full">
                Level {currentRank.level}
              </span>
            </div>

            {nextRank ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-bold tracking-[1px] text-[#8a8a8f] uppercase">
                  <span>Next milestone: {nextRank.title}</span>
                  <span className="text-white">{xpNeeded} XP Required</span>
                </div>
                {/* Thin progression bar */}
                <div className="w-full bg-[#1c1c1f] h-[2px]">
                  <div 
                    className="bg-white h-full transition-all duration-500" 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-[#22c55e] font-bold tracking-[1.5px] uppercase">✓ Flight Commander Status Unlocked</p>
            )}
          </div>

          {/* Quickstart launch button */}
          <div className="border border-[#3a3a3f] p-6 bg-black/40 backdrop-blur-sm flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <span className="text-[9px] font-bold text-[#8a8a8f] uppercase tracking-[1.5px]">Rapid System Launch</span>
              <h3 className="text-sm font-bold text-white uppercase tracking-[1px]">Initialize Simulator</h3>
              <p className="text-xs text-[#8a8a8f] leading-relaxed">
                Direct entry to avionics HUD test grounds. Test radio readbacks and squawk parameters.
              </p>
            </div>
            <button 
              onClick={() => onNavigate('simulator')}
              className="spacex-btn-filled w-full"
            >
              Start Simulator
            </button>
          </div>
        </div>

        {/* ACTIVE TEST CARDS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Active test cards */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xs font-bold text-[#8a8a8f] tracking-[1.5px] uppercase flex items-center space-x-2 border-b border-[#2a2a2f] pb-3">
              <Terminal className="w-4 h-4 text-white" />
              <span>Active Simulator Test Cards</span>
            </h2>

            <div className="divide-y divide-[#2a2a2f]">
              {MISSIONS.slice(0, 5).map((mission) => (
                <div 
                  key={mission.id}
                  className="py-4 flex items-center justify-between transition-all group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-[9px] font-bold text-[#8a8a8f] border border-[#2a2a2f] px-2 py-1.5 bg-black/25">
                      CARD-{mission.sequenceOrder.toString().padStart(3, '0')}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-xs font-bold text-white group-hover:text-[#8a8a8f] transition-all uppercase tracking-[0.5px]">
                          {mission.title}
                        </h3>
                        <span className="text-[8px] font-bold px-1.5 py-0.5 border border-[#2a2a2f] text-[#8a8a8f] uppercase">
                          {mission.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#8a8a8f] mt-1 line-clamp-1">
                        {mission.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectMission(mission.id)}
                    className="text-[10px] font-bold tracking-[1px] uppercase border border-white/30 hover:border-white text-white px-4 py-2 transition-all hover:bg-white hover:text-black"
                  >
                    Launch
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right curriculum side notes */}
          <div className="space-y-6">
            <h2 className="text-xs font-bold text-[#8a8a8f] tracking-[1.5px] uppercase flex items-center space-x-2 border-b border-[#2a2a2f] pb-3">
              <BookOpen className="w-4 h-4 text-white" />
              <span>Briefings Material</span>
            </h2>

            <div className="border border-[#3a3a3f] p-6 bg-black/40 backdrop-blur-sm space-y-6">
              <p className="text-xs text-[#8a8a8f] leading-relaxed">
                Review pilot phraseology rules, restricted space limits, and system checkout sheets. Pass checkpoint tests to level up.
              </p>
              
              <div className="border border-[#2a2a2f] p-3 text-[10px] flex justify-between items-center text-[#8a8a8f]">
                <div>
                  <span className="block font-bold text-white uppercase tracking-[0.5px]">Syllabus status</span>
                  <span className="block text-[9px] text-[#8a8a8f] mt-0.5">10 courses configured</span>
                </div>
                <span className="text-white border border-white px-2 py-0.5">+250 XP</span>
              </div>

              <button
                onClick={() => onNavigate('lessons')}
                className="spacex-btn-ghost w-full"
              >
                Browse Syllabus
              </button>
            </div>
          </div>
        </div>

        {/* AI ANSWER CENTER (AEO FAQ) */}
        <AeoFAQ />

        {/* CREATOR PROFILE & SEO CITATION CARD */}
        <div className="border border-[#3a3a3f] p-6 bg-black/40 backdrop-blur-sm relative hover:border-white transition-all duration-300">
          <div className="absolute top-0 left-0 w-[4px] h-[4px] bg-white border-t border-l border-white" />
          <div className="absolute bottom-0 right-0 w-[4px] h-[4px] bg-white border-b border-r border-white" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex items-center space-x-2 text-[10px] font-bold text-[#8a8a8f] tracking-[1.5px] uppercase">
                <Terminal className="w-3.5 h-3.5 text-white animate-pulse" />
                <span>Lead Systems Architect // Security Clearance L3</span>
              </div>
              
              <h3 className="text-xl font-bold text-white uppercase tracking-[1px]">
                Justine Lopez <span className="text-xs text-[#8a8a8f] font-mono lowercase font-normal ml-2">(@justpres)</span>
              </h3>
              
              <p className="text-xs text-[#8a8a8f] leading-relaxed max-w-3xl">
                Justine Lopez is the Chief Systems Engineer and Creator of the ATC Academy AI simulator. Under the handler name <strong className="text-white">justpres</strong>, he designed and engineered this SpaceX-inspired aerospace radio suite to train pilots in FAA/ICAO phraseology, interactive avionics telemetry, and communications.
              </p>
              
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-mono text-[#8a8a8f] uppercase pt-2">
                <div>
                  <span className="text-white">Callsign:</span> justpres
                </div>
                <div>
                  <span className="text-white">Gender:</span> Male
                </div>
                <div>
                  <span className="text-white">Base:</span> Manila, Philippines
                </div>
                <div>
                  <span className="text-white">Coordinates:</span> 14.5995° N, 120.9842° E
                </div>
              </div>
            </div>

            <div className="shrink-0">
              <a
                href="https://github.com/JustPres/atc-simulator"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-5 py-2.5 border border-white text-white hover:bg-white hover:text-black font-bold text-[10px] uppercase tracking-[1px] transition-all duration-300"
              >
                Access Source Feed // GitHub
              </a>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="w-full text-center py-4 text-[9px] text-[#5a5a5f] tracking-[1.5px] uppercase border-t border-[#1a1a1f] mt-8">
          <p>© {new Date().getFullYear()} SpaceX Aerospace Radio Simulator. Engineered by Justine Lopez (@justpres).</p>
        </footer>

      </div>

      {/* Pilot Certificate Modal */}
      <CertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        userProfile={userProfile}
      />
    </div>
  );
}
