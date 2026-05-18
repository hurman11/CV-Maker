import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Target, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { analyzeCV } from '../utils/scoring';

const STATUS_ICONS = {
  pass: { Icon: CheckCircle, color: 'text-green-400', bg: 'badge-pass' },
  warn: { Icon: AlertTriangle, color: 'text-amber-400', bg: 'badge-warn' },
  fail: { Icon: XCircle, color: 'text-red-400', bg: 'badge-fail' },
};

export default function ScorePanel({ sections, collapsed, onToggle }) {
  const analysis = useMemo(() => analyzeCV(sections), [sections]);

  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference - (analysis.score / 100) * circumference;

  const scoreColor = analysis.score >= 70
    ? '#22C55E'
    : analysis.score >= 40
      ? '#F59E0B'
      : '#EF4444';

  if (collapsed) {
    return (
      <button
        onClick={onToggle}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 glass rounded-l-xl px-2 py-4 flex flex-col items-center gap-2 hover:bg-white/5 transition-smooth no-print"
      >
        <ChevronRight size={14} className="text-navy-400" />
        <div className="relative w-10 h-10">
          <svg className="score-ring w-10 h-10" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r="40" fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="4" />
            <circle
              cx="45" cy="45" r="40" fill="none"
              stroke={scoreColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold" style={{ color: scoreColor }}>
            {analysis.score}
          </span>
        </div>
      </button>
    );
  }

  return (
    <aside className="fixed right-0 top-11 w-[280px] h-[calc(100vh-44px)] flex-shrink-0 glass flex flex-col no-print animate-fade-in z-30">
      {/* Header */}
      <div className="px-4 py-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
            <Target size={14} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-navy-100">CV Score</h2>
            <p className="text-[11px] text-navy-400">Quality analysis</p>
          </div>
        </div>
        <button onClick={onToggle} className="p-1 rounded hover:bg-white/5 transition-smooth">
          <ChevronDown size={16} className="text-navy-400 rotate-90" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {/* Score ring */}
        <div className="flex flex-col items-center">
          <div className="relative w-24 h-24">
            <svg className="score-ring w-24 h-24" viewBox="0 0 90 90">
              <circle cx="45" cy="45" r="40" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="5" />
              <circle
                cx="45" cy="45" r="40" fill="none"
                stroke={scoreColor}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold" style={{ color: scoreColor }}>
              {analysis.score}
            </span>
          </div>
          <p className="text-[11px] text-navy-400 mt-2">
            {analysis.score >= 80 ? 'Excellent CV!' :
              analysis.score >= 60 ? 'Good progress' :
                analysis.score >= 30 ? 'Needs improvement' :
                  'Getting started'}
          </p>
        </div>

        {/* Checklist */}
        <div className="space-y-1.5">
          {analysis.checks.map(check => {
            const { Icon, color, bg } = STATUS_ICONS[check.status] || STATUS_ICONS.fail;
            return (
              <div
                key={check.id}
                className="flex items-start gap-2.5 p-2.5 rounded-lg hover:bg-white/3 transition-smooth"
              >
                <div className={`mt-0.5 ${color} flex-shrink-0`}>
                  <Icon size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-navy-200">{check.label}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${bg}`}>
                      {check.status === 'pass' ? '✓' : check.status === 'warn' ? '⚠' : '✗'}
                    </span>
                  </div>
                  <p className="text-[11px] text-navy-400 mt-0.5 leading-snug">{check.tip}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

// Export the tips for inline display
export function useScoringTips(sections) {
  return useMemo(() => {
    const { checks } = analyzeCV(sections);
    return checks.filter(c => c.status !== 'pass' && c.sectionType);
  }, [sections]);
}
