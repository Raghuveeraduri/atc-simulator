'use client';

import React, { useEffect, useState } from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '@/types';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
}

const TelemetrySignature = () => (
  <svg 
    className="w-24 h-8 text-amber-500/85 print:text-black/90 mx-auto opacity-80" 
    viewBox="0 0 120 40" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
  >
    <path d="M10 25 C 25 5, 35 35, 45 20 C 55 5, 65 35, 75 15 C 85 0, 95 30, 115 20" />
    <path d="M15 22 Q 60 30 110 18" strokeWidth="0.75" opacity="0.5" />
  </svg>
);

const ChiefSignature = () => (
  <svg 
    className="w-24 h-8 text-amber-500/85 print:text-black/90 mx-auto opacity-80" 
    viewBox="0 0 120 40" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
  >
    <path d="M15 20 C 30 25, 35 5, 50 20 C 65 35, 70 10, 85 20 C 95 30, 105 5, 115 25" strokeDasharray="1.5 1.5" />
    <path d="M10 20 Q 55 35 110 15" />
  </svg>
);

const PilotSignature = () => (
  <svg 
    className="w-24 h-8 text-amber-500/85 print:text-black/90 mx-auto opacity-80" 
    viewBox="0 0 120 30" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
  >
    <path d="M12 22 C 22 8, 28 26, 33 20 C 38 12, 42 24, 48 16 C 58 7, 63 26, 78 14 C 88 2, 98 22, 112 17" />
  </svg>
);

export default function CertificateModal({ isOpen, onClose, userProfile }: CertificateModalProps) {
  const [licenseId, setLicenseId] = useState('');
  const [issueDate, setIssueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      setLicenseId(`FTD-${randomHex}`);
      
      const date = new Date();
      const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
      setIssueDate(date.toLocaleDateString('en-US', options).toUpperCase());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  // Mock airman personal details (FAA Form 8060-4 fields)
  const physicalDetails = {
    sex: 'M',
    height: '71 IN.',
    weight: '180 LBS.',
    hair: 'BROWN',
    eyes: 'BLUE',
    dob: '10/24/1995',
    nationality: 'USA',
    address: '1200 MAIN STREET, SUITE 400, BOCA CHICA, TX 78521'
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto no-print">
      {/* Print styles injected locally */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Hide all standard layouts */
          body * {
            visibility: hidden;
          }
          /* Show only the printable certificate container */
          #print-cert-wrap, #print-cert-wrap * {
            visibility: visible;
          }
          #print-cert-wrap {
            position: fixed;
            left: 0;
            top: 0;
            width: 100vw;
            height: 100vh;
            display: flex !important;
            align-items: center;
            justify-content: center;
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 2.5rem !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 9999999;
          }
          .cert-container {
            width: 100% !important;
            height: 100% !important;
            padding: 2.5rem !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
          }
          .cert-border {
            border: 6px double #000000 !important;
          }
          .cert-border-inner {
            border: 1px solid #000000 !important;
          }
          .cert-text-white {
            color: #000000 !important;
          }
          .cert-text-gold {
            color: #000000 !important;
          }
          .cert-text-muted {
            color: #4b5563 !important;
          }
          .cert-line {
            border-color: #000000 !important;
          }
          .cert-stamp {
            border-color: #000000 !important;
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          .cert-bg {
            background-color: #ffffff !important;
          }
          .cert-watermark {
            opacity: 0.05 !important;
            color: #000000 !important;
          }
          @page {
            size: landscape;
            margin: 0;
          }
        }
      `}} />

      <div className="w-full max-w-4xl flex flex-col space-y-4">
        {/* Top bar controls */}
        <div className="flex justify-between items-center text-xs font-bold uppercase tracking-[1.5px] no-print px-1">
          <span className="text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            SECURE LICENSE DEPLOYMENT
          </span>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="spacex-btn-ghost py-2 px-5 text-xs flex items-center gap-2 border border-amber-500/30 text-amber-400 hover:bg-amber-500 hover:text-black transition-all rounded-[2px]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print License
            </button>
            <button
              onClick={onClose}
              className="p-1.5 border border-[#3a3a3f] text-white hover:bg-white hover:text-black transition-all rounded-[2px]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Certificate Wrapper for print selection & mobile responsiveness */}
        <div id="print-cert-wrap" className="w-full overflow-x-auto">
          {/* Certificate Container */}
          <div className="cert-container cert-bg w-full min-w-[768px] md:min-w-0 aspect-[11/8.5] bg-[#0d0d0f] border-[6px] border-double border-amber-500/30 text-white p-6 md:p-10 flex flex-col justify-between relative shadow-2xl overflow-hidden rounded-[2px] cert-border">
            
            {/* Background Watermark/Seal */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
              <svg 
                className="w-96 h-96 text-amber-500/[0.02] cert-watermark print:text-black/[0.03]" 
                viewBox="0 0 100 100" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="0.5"
              >
                <circle cx="50" cy="50" r="45" strokeDasharray="2 2" />
                <circle cx="50" cy="50" r="38" />
                <path d="M50 20 L58 35 L75 35 L62 45 L68 62 L50 52 L32 62 L38 45 L25 35 L42 35 Z" fill="currentColor" opacity="0.1" />
                <text x="50" y="80" fontSize="3" textAnchor="middle" fill="currentColor" letterSpacing="1">FEDERAL AVIATION ADMINISTRATION</text>
              </svg>
            </div>

            {/* Corner Decorative Stamps / Form Identifiers */}
            <div className="absolute top-3 left-4 text-[7px] font-mono opacity-30 text-zinc-500 cert-text-muted select-none">
              FAA FORM 8060-4 (10/14)
            </div>
            <div className="absolute top-3 right-4 text-[7px] font-mono opacity-30 text-zinc-500 cert-text-muted select-none">
              OMB Control No. 2120-0021
            </div>
            <div className="absolute bottom-3 left-4 text-[7px] font-mono opacity-30 text-zinc-500 cert-text-muted select-none">
              SUPERSEDES PREVIOUS EDITION
            </div>
            <div className="absolute bottom-3 right-4 text-[7px] font-mono opacity-30 text-zinc-500 cert-text-muted select-none font-bold">
              VALID FOR 120 DAYS
            </div>

            {/* Inner Border Frame */}
            <div className="absolute inset-2 border border-amber-500/10 pointer-events-none cert-border-inner" />
            
            {/* Header */}
            <div className="text-center space-y-1 z-10 pt-1">
              <div className="text-[10px] md:text-[11px] font-black tracking-[2.5px] text-amber-500 cert-text-gold uppercase">
                UNITED STATES OF AMERICA
              </div>
              <div className="text-[8px] md:text-[9px] font-bold tracking-[1.5px] text-zinc-400 cert-text-muted uppercase">
                DEPARTMENT OF TRANSPORTATION - FEDERAL AVIATION ADMINISTRATION
              </div>
              <h2 className="text-base md:text-xl font-black tracking-[4px] text-white cert-text-white uppercase leading-none font-sans mt-2">
                TEMPORARY AIRMAN CERTIFICATE
              </h2>
            </div>

            {/* Certificate Form Grid */}
            <div className="grid grid-cols-12 border-t border-l border-zinc-800 print:border-black cert-line text-left z-10 text-[9px] md:text-[11px] mt-4">
              
              {/* Row 1: License ID & Name */}
              <div className="col-span-4 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">III. CERTIFICATE NO.</span>
                <span className="block font-bold text-amber-400 cert-text-gold mt-0.5 tracking-wide">LICENSE: {licenseId}</span>
              </div>
              <div className="col-span-8 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">IV. NAME OF HOLDER</span>
                <span className="block font-extrabold text-white cert-text-white mt-0.5 uppercase tracking-wider">{userProfile.displayName}</span>
              </div>

              {/* Row 2: Address */}
              <div className="col-span-12 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">V. ADDRESS OF HOLDER</span>
                <span className="block text-zinc-300 cert-text-white mt-0.5 uppercase tracking-wide">{physicalDetails.address}</span>
              </div>

              {/* Row 3: Physical Description Part 1 */}
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">SEX</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.sex}</span>
              </div>
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">HEIGHT</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.height}</span>
              </div>
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">WEIGHT</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.weight}</span>
              </div>
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">HAIR</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.hair}</span>
              </div>
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">EYES</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.eyes}</span>
              </div>
              <div className="col-span-2 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">DOB</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.dob}</span>
              </div>

              {/* Row 4: Date of Issuance & Nationality */}
              <div className="col-span-6 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">VII. DATE OF ISSUANCE</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{issueDate}</span>
              </div>
              <div className="col-span-6 border-r border-b border-zinc-800 print:border-black cert-line p-2">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">VI. NATIONALITY</span>
                <span className="block font-bold text-zinc-200 cert-text-white mt-0.5">{physicalDetails.nationality}</span>
              </div>

              {/* Row 5: Section II - Privileges */}
              <div className="col-span-12 border-r border-b border-zinc-800 print:border-black cert-line p-3">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">SECTION II. PRIVILEGES</span>
                <div className="mt-1 text-zinc-300 cert-text-white">
                  This certifies that the pilot has been found properly qualified to exercise the privileges of:
                </div>
                <div className="font-black text-amber-400 cert-text-gold uppercase mt-1 tracking-[1.5px] text-xs md:text-sm">
                  CAPTAIN / FLIGHT COMMANDER
                </div>
              </div>

              {/* Row 6: Section III - Ratings and Limitations */}
              <div className="col-span-12 border-r border-b border-zinc-800 print:border-black cert-line p-3">
                <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">SECTION III. RATINGS & OPERATING LIMITATIONS</span>
                <div className="mt-1.5 space-y-1 font-mono font-bold text-zinc-200 cert-text-white text-[9px] md:text-[10px] tracking-wide">
                  <div>• AIRPLANE SINGLE ENGINE LAND</div>
                  <div>• VFR/IFR CIVILIAN & MILITARY RADIO RADIOTELEPHONY OPERATION</div>
                </div>
              </div>

              {/* Row 7: Section IV - Signatures and Stamps */}
              {/* Holder Signature */}
              <div className="col-span-4 border-r border-b border-zinc-800 print:border-black cert-line p-2 flex flex-col justify-between h-24">
                <div>
                  <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">VIII. SIGNATURE OF PILOT</span>
                </div>
                <div className="flex flex-col items-center">
                  <PilotSignature />
                  <div className="w-full border-t border-dashed border-zinc-700 print:border-black/50 mt-1" />
                  <span className="text-[6px] text-zinc-500 cert-text-muted uppercase mt-0.5 tracking-wider font-bold">SIGNATURE OF HOLDER</span>
                </div>
              </div>

              {/* Stamps */}
              <div className="col-span-4 border-r border-b border-zinc-800 print:border-black cert-line p-2 flex flex-col items-center justify-center h-24">
                <div className="border border-dashed border-amber-500/40 cert-stamp px-3 py-1.5 rounded-none flex flex-col items-center justify-center bg-black/20 cert-bg">
                  <span className="text-[5px] font-mono tracking-[0.5px] text-zinc-500 cert-text-muted uppercase">
                    FAA REGISTRY
                  </span>
                  <span className="text-[7px] font-mono font-bold tracking-[0.5px] text-amber-500 cert-text-gold my-0.5">
                    VERIFIED SECURE
                  </span>
                  <span className="text-[5px] font-mono text-zinc-500 cert-text-muted leading-none">
                    ID: {licenseId}
                  </span>
                </div>
              </div>

              {/* Inspector Signatures */}
              <div className="col-span-4 border-r border-b border-zinc-800 print:border-black cert-line p-2 flex flex-col justify-between h-24">
                <div>
                  <span className="block font-mono text-[7px] text-zinc-500 cert-text-muted uppercase">SECTION IV. INSPECTOR SIGNATURES</span>
                </div>
                <div className="grid grid-cols-2 gap-1 w-full mt-auto">
                  <div className="flex flex-col items-center">
                    <TelemetrySignature />
                    <div className="w-full border-t border-dashed border-zinc-700 print:border-black/50 mt-0.5" />
                    <span className="text-[5px] text-zinc-500 cert-text-muted uppercase text-center leading-none mt-0.5">
                      TELEMETRY DIR.
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <ChiefSignature />
                    <div className="w-full border-t border-dashed border-zinc-700 print:border-black/50 mt-0.5" />
                    <span className="text-[5px] text-zinc-500 cert-text-muted uppercase text-center leading-none mt-0.5">
                      CHIEF AIRMAN
                    </span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
