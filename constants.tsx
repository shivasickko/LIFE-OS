
import React from 'react';
import { Quest, ProbeQuestion } from './types';

// Fix: Added missing properties failureImpact, failed, deadline, and type to each Quest object in DAILY_QUESTS to satisfy the Quest interface.
export const DAILY_QUESTS: Quest[] = [
  {
    id: 'q1',
    title: 'The Deep Focus Ritual',
    description: '90 minutes of uninterrupted work without notifications.',
    category: 'focus',
    impact: { focus: 8, productivity: 5 },
    failureImpact: { focus: -4, productivity: -2 },
    completed: false,
    failed: false,
    deadline: new Date(Date.now() + 86400000).toISOString(),
    type: 'daily'
  },
  {
    id: 'q2',
    title: 'Active Mentorship',
    description: 'Provide constructive feedback or guidance to a peer.',
    category: 'social',
    impact: { social_health: 10, growth: 4 },
    failureImpact: { social_health: -5, growth: -2 },
    completed: false,
    failed: false,
    deadline: new Date(Date.now() + 86400000).toISOString(),
    type: 'daily'
  },
  {
    id: 'q3',
    title: 'The Adversity Sprint',
    description: 'Complete one task you have been avoiding for over 48 hours.',
    category: 'resilience',
    impact: { resilience: 12, productivity: 7 },
    failureImpact: { resilience: -6, productivity: -3 },
    completed: false,
    failed: false,
    deadline: new Date(Date.now() + 86400000).toISOString(),
    type: 'daily'
  }
];

export const SYSTEM_PROBES: ProbeQuestion[] = [
  {
    id: 'p1',
    text: 'Did you resort to defensive language during a stressful interaction today?',
    yesLabel: 'Yes, I was defensive',
    noLabel: 'No, I kept my cool',
    yesImpact: { resilience: -5, social_health: -8 },
    noImpact: { resilience: 5, social_health: 3 }
  },
  {
    id: 'p2',
    text: 'Did you prioritize long-term growth over immediate dopamine today?',
    yesLabel: 'Yes, stayed focused',
    noLabel: 'No, I got distracted',
    yesImpact: { growth: 6, focus: 4 },
    noImpact: { growth: -4, focus: -6 }
  },
  {
    id: 'p3',
    text: 'Was your sleep rhythm variance within acceptable bounds (<30m)?',
    yesLabel: 'Yes, kept it steady',
    noLabel: 'No, it was erratic',
    yesImpact: { focus: 5, resilience: 3 },
    noImpact: { focus: -8, resilience: -2 }
  }
];

export const STAT_CONFIG = {
  growth: { label: 'Growth', color: 'text-emerald-400', stroke: '#10b981', bg: 'bg-emerald-500/20' },
  productivity: { label: 'Productivity', color: 'text-blue-400', stroke: '#60a5fa', bg: 'bg-blue-500/20' },
  focus: { label: 'Focus', color: 'text-purple-400', stroke: '#a855f7', bg: 'bg-purple-500/20' },
  resilience: { label: 'Resilience', color: 'text-amber-400', stroke: '#f59e0b', bg: 'bg-amber-500/20' },
  social_health: { label: 'Social Health', color: 'text-pink-400', stroke: '#ec4899', bg: 'bg-pink-500/20' },
};

export const ICONS = {
  Chart: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
  ),
  Users: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  ),
  Menu: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12H3"/><path d="M21 6H3"/><path d="M21 18H3"/></svg>
  ),
  X: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
  ),
  Save: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
  ),
  Zap: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  ),
  CheckCircle: () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  ),
  AlertCircle: () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
  ),
  TrendingUp: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={props.className || "w-4 h-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
  ),
  TrendingDown: (props: any) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={props.className || "w-4 h-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
  )
};
