'use client';

import React from 'react';
import { HelpCircle, ChevronDown, CheckCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  additionalInfo?: string;
  tableData?: {
    headers: string[];
    rows: string[][];
  };
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "What is ATC Academy AI?",
    answer: "ATC Academy AI is a high-fidelity aviation radio training simulator themed around a SpaceX Flight Test Telemetry console. It uses interactive speech recognition to help pilots and aviation crew master Air Traffic Control (ATC) voice phraseology and readback procedures in compliance with FAA/ICAO standards.",
    additionalInfo: "Designed as an offline-first, browser-based tool, it uses modern web APIs for speech processing, ensuring pilots can train their radio communications safely without live network requirements."
  },
  {
    question: "Why is the aviation phonetic alphabet spelled 'Alfa' and 'Juliett'?",
    answer: "The International Civil Aviation Organization (ICAO) spelling uses 'Alfa' and 'Juliett' to avoid spelling and pronunciation errors globally. Using 'f' in Alfa prevents non-English speakers from mispronouncing the 'ph' sound, and the extra 't' in Juliett ensures French speakers pronounce the final 't'.",
    additionalInfo: "The spelling of standard letters like Alfa, Bravo, and Juliett is mandated under international treaties to guarantee cross-lingual safety over noisy radio frequencies."
  },
  {
    question: "How are numbers pronounced in Air Traffic Control radio communications?",
    answer: "Aviation radio communications mandate distinct pronunciations to avoid confusion: the number 3 is spoken as 'TREE', 5 is spoken as 'FIFE', and 9 is spoken as 'NINER'. Other digits are spoken individually, such as 'WUN' (1), 'TOO' (2), and 'ZEE-RO' (0).",
    tableData: {
      headers: ["Number", "FAA/ICAO Pronunciation", "Acoustic Purpose"],
      rows: [
        ["0", "ZEE-ro", "Standard clarity"],
        ["3", "TREE", "Avoids the 'th' sound lost in heavy static"],
        ["5", "FIFE", "Prevents confusion with 'nine'"],
        ["9", "NINER", "Prevents confusion with 'five' or German 'nein'"]
      ]
    }
  },
  {
    question: "What are the five levels of ATC readability?",
    answer: "Readability ratings in aviation range from 1 (unreadable) to 5 (perfectly readable). During radio checks, controllers and pilots use these numbers to verify signal strength and voice quality.",
    tableData: {
      headers: ["Rating", "Term", "Description"],
      rows: [
        ["1", "Unreadable", "Completely broken, no words discernible"],
        ["2", "Readable now and then", "Weak signal, only fragments understood"],
        ["3", "Readable with difficulty", "Noisy or distorted, requires intense focus"],
        ["4", "Readable", "Clear communication with minor static"],
        ["5", "Perfectly readable", "Extremely clear and loud signal"]
      ]
    }
  },
  {
    question: "What is an ATC readback and why is it mandatory?",
    answer: "An ATC readback is the pilot's verbal repetition of critical controller instructions (such as runways, headings, altitudes, and squawk codes). It is mandatory because it allows the air traffic controller to verify that the pilot heard, understood, and will comply with the instruction correctly.",
    additionalInfo: "If a pilot mishears an instruction, the controller will correct them using the phrase 'Negative, correction...' followed by the correct instructions."
  }
];

export default function AeoFAQ() {
  return (
    <section className="w-full border border-[#2a2a2f] bg-black/40 backdrop-blur-sm p-6 md:p-8 space-y-6 select-none" id="faq">
      <div className="flex items-center space-x-3 border-b border-[#2a2a2f] pb-4">
        <HelpCircle className="w-5 h-5 text-white animate-pulse" />
        <div>
          <h2 className="font-bold text-xs tracking-[1.5px] uppercase text-white leading-none">AI Answer Center</h2>
          <span className="text-[9px] text-[#8a8a8f] font-mono tracking-[1px] uppercase block mt-1">
            Answer Engine Optimized // Direct Aviation Phraseology Database
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {FAQ_ITEMS.map((item, idx) => (
          <details 
            key={idx}
            className="group border border-[#2a2a2f] bg-[#0a0a0a]/80 transition-all duration-300 hover:border-[#3a3a3f]"
          >
            <summary className="flex items-center justify-between p-4 cursor-pointer list-none select-none focus:outline-none">
              <h3 className="text-xs font-bold tracking-[1.2px] uppercase text-[#f0f0fa] group-hover:text-white transition-colors pr-4">
                {item.question}
              </h3>
              <ChevronDown className="w-4 h-4 text-[#8a8a8f] group-open:rotate-180 transition-transform shrink-0" />
            </summary>
            
            <div className="p-4 pt-0 border-t border-[#2a2a2f]/50 text-xs text-[#8a8a8f] space-y-3 leading-relaxed font-sans">
              <p className="text-[#f0f0fa]/95 font-medium border-l border-white/20 pl-3">
                {item.answer}
              </p>
              
              {item.additionalInfo && (
                <p className="text-[11px] text-[#8a8a8f]">
                  {item.additionalInfo}
                </p>
              )}

              {item.tableData && (
                <div className="overflow-x-auto mt-3">
                  <table className="w-full border-collapse border border-[#2a2a2f] text-[10px] font-mono text-left">
                    <thead>
                      <tr className="bg-[#1a1a1f] text-white">
                        {item.tableData.headers.map((h, i) => (
                          <th key={i} className="border border-[#2a2a2f] px-3 py-1.5 uppercase tracking-[0.5px]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {item.tableData.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/5">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="border border-[#2a2a2f] px-3 py-1.5">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </details>
        ))}
      </div>

      <div className="flex items-center space-x-2 text-[9px] font-mono text-[#5a5a5f] uppercase tracking-[0.5px] pt-2 border-t border-[#2a2a2f]/30">
        <CheckCircle className="w-3 h-3 text-[#5a5a5f]" />
        <span>Authoritative aviation telemetry data mapped to schema.org/FAQPage</span>
      </div>
    </section>
  );
}
