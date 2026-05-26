/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Student, UnitProgress, ParentCommunicationLog } from "../types";
import { motion, AnimatePresence, Reorder } from "motion/react";
import {
  Shield,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  Heart,
  FileText,
  CheckCircle,
  Activity,
  Info,
  Zap,
  Settings,
  Database,
  Crown,
  Sparkles,
  GripVertical,
  ChevronDown,
  ChevronUp,
  Save,
  Award,
  BookOpen,
  Frown,
  Meh,
  Smile
} from "lucide-react";

interface LeadershipDashboardViewProps {
  students: Student[];
  units: UnitProgress[];
  parentLogs: ParentCommunicationLog[];
  onUpdateStudent?: (student: Student) => void;
}

export default function LeadershipDashboardView({
  students,
  units,
  parentLogs,
  onUpdateStudent
}: LeadershipDashboardViewProps) {
  // --- STATE FOR MAIN TABS ---
  const [activePanelTab, setActivePanelTab] = useState<"leaderboard" | "curriculum" | "analytics">("leaderboard");

  // --- LOCAL LEADERBOARD STATE TO SUPPORT SMOOTH INTERACTIVE DRAG & DROP & SORTING ---
  const [leaderboardStudents, setLeaderboardStudents] = useState<Student[]>([]);
  // Tracking which student's edit panel is open
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  // Track save validation message for interactive UX feedback
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Initialize and synchronize leaderboard from incoming student array ordered by growthPoints descending
  useEffect(() => {
    const sorted = [...students].sort((a, b) => {
      const ptsA = a.growthPoints || 300;
      const ptsB = b.growthPoints || 300;
      return ptsB - ptsA;
    });
    setLeaderboardStudents(sorted);
  }, [students]);

  // Aggregate stats from direct props
  const totalStudents = students.length;
  const avgConfidence = students.reduce((acc, s) => acc + s.wellbeingIndicators.confidence, 0) / (totalStudents || 1);
  const avgBelonging = students.reduce((acc, s) => acc + s.wellbeingIndicators.belonging, 0) / (totalStudents || 1);
  const avgEngagement = students.reduce((acc, s) => acc + s.wellbeingIndicators.classroomEngagement, 0) / (totalStudents || 1);
  const studentsNeedingAccommodations = students.filter(s => s.supportAccommodations !== "");

  // Interactive 21st Century Matrix Aggregators
  const skillScores = students.map(s => {
    const lvMap: Record<string, number> = { "Novice": 1, "Emerging": 2, "Developing": 3, "Proficient": 4, "Advanced": 5 };
    return {
      collab: lvMap[s.skills["Collaborative Teamwork and Social Synergy"]] || 3,
      inquiry: lvMap[s.skills["Inquiry-Based Thinking and Curiosity"]] || 3,
      critical: lvMap[s.skills["Critical Thinking and Analytical Reasoning"]] || 3,
      creativity: lvMap[s.skills["Creative Expression and Cognitive Flexibility"]] || 3
    };
  });

  const avgCollab = skillScores.reduce((acc, s) => acc + s.collab, 0) / (totalStudents || 1);
  const avgInquiry = skillScores.reduce((acc, s) => acc + s.inquiry, 0) / (totalStudents || 1);
  const avgCritical = skillScores.reduce((acc, s) => acc + s.critical, 0) / (totalStudents || 1);
  const avgCreativity = skillScores.reduce((acc, s) => acc + s.creativity, 0) / (totalStudents || 1);

  // States for live pipeline breakdown
  const [insightTab, setInsightTab] = useState<"narrative" | "pipeline">("narrative");
  const [pipelineStage, setPipelineStage] = useState<"raw" | "stats" | "action">("raw");

  // Utility to handle re-ordering dragging list
  const handleReorder = (newOrder: Student[]) => {
    setLeaderboardStudents(newOrder);

    // Dynamic points adjustment: when they drag to reorder, we assign sequential points
    // so that the exact dragged order is persisted to localStorage and the DB.
    newOrder.forEach((student, index) => {
      // Create a descending points list (e.g. 1000, 950, 900, ...)
      const assignedPoints = 1000 - index * 20;
      // Also calculate previous rank if it isn't set
      const currentPoints = student.growthPoints || 300;
      const targetPrevRank = student.aspirations ? parseInt(student.aspirations) || (index + 2) : (index + 2);

      if (currentPoints !== assignedPoints && onUpdateStudent) {
        onUpdateStudent({
          ...student,
          growthPoints: assignedPoints,
          // We can pack previous rank in student aspirations as a trick or support a custom metadata variable
          aspirations: student.aspirations || String(targetPrevRank)
        });
      }
    });

    setSaveStatus("Hierarchy reordered successfully! Autosaved.");
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Trigger individual student update
  const handleModifyStudent = (updatedStud: Student) => {
    setLeaderboardStudents(prev =>
      prev.map(s => s.id === updatedStud.id ? updatedStud : s)
    );
    if (onUpdateStudent) {
      onUpdateStudent(updatedStud);
    }
    setSaveStatus(`Autosaved details for ${updatedStud.name}!`);
    setTimeout(() => setSaveStatus(null), 3000);
  };

  // Helper coordinate-based mouse tilt math for gorgeous design hover physics
  const triggerTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = (x / rect.width - 0.5) * 14; 
    const yPercent = (y / rect.height - 0.5) * -14; 
    el.style.transform = `perspective(800px) rotateX(${yPercent}deg) rotateY(${xPercent}deg) scale3d(1.025, 1.025, 1.025)`;
  };

  const resetTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
  };

  // Retrieve top elements for the podium columns
  const podiumTop3 = leaderboardStudents.slice(0, 3);
  // Rank index mapping to arrange as Rank 2 (left), Rank 1 (center), Rank 3 (right)
  const sortedPodium = [
    podiumTop3[1], // Rank 2
    podiumTop3[0], // Rank 1
    podiumTop3[2]  // Rank 3
  ].filter(Boolean);

  const listStudents = leaderboardStudents.slice(3);

  return (
    <div className="space-y-6" id="edu-leadership-dashboard">
      {/* HEADER BAR AND EXECUTIVE BANNER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 uppercase tracking-wider px-2.5 py-1 rounded">
            Executive Growth Dashboard
          </span>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 mt-1.5 flex items-center gap-2">
            EduBloom Visionaries Gamified Leadership Track
          </h1>
          <p className="text-xs text-slate-500">
            Monitor peer relationships, student gamified rankings, 21st-century accomplishments, and transdisciplinary IB inquiry planning.
          </p>
        </div>
        
        {/* TOP LEVEL CONFIG TABS */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs">
          <button
            onClick={() => setActivePanelTab("leaderboard")}
            className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer transition-all flex items-center gap-1 ${
              activePanelTab === "leaderboard"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            🏆 Leaderboard Arena
          </button>
          <button
            onClick={() => setActivePanelTab("curriculum")}
            className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer transition-all flex items-center gap-1 ${
              activePanelTab === "curriculum"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            📅 Curriculum Units
          </button>
          <button
            onClick={() => setActivePanelTab("analytics")}
            className={`px-3 py-1.5 rounded-xl font-semibold cursor-pointer transition-all flex items-center gap-1 ${
              activePanelTab === "analytics"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            ⚙️ Oversight Pipeline
          </button>
        </div>
      </div>

      {/* AGGREGATE SYSTEM METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-all">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Cohort</p>
            <h3 className="text-base font-extrabold text-slate-900">{totalStudents} Learners</h3>
            <p className="text-[9px] text-indigo-600 font-semibold font-mono">100% Leaders Live</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex items-center gap-4 hover:border-emerald-200 transition-all">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Heart className="w-5 h-5 text-emerald-500 fill-emerald-50" />
          </div>
          <div className="text-left">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Belonging Status Mean</p>
            <h3 className="text-base font-extrabold text-slate-900">{avgBelonging.toFixed(2)} / 5.0</h3>
            <p className="text-[9px] text-emerald-600 font-semibold font-mono">Target Exceeded by +0.32</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex items-center gap-4 hover:border-amber-200 transition-all">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Accommodations</p>
            <h3 className="text-base font-extrabold text-slate-900">{studentsNeedingAccommodations.length} Learners</h3>
            <p className="text-[9px] text-amber-700 font-semibold font-mono">Full Inclusion Sync</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm flex items-center gap-4 hover:border-sky-200 transition-all">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
            <Activity className="w-5 h-5 text-sky-500" />
          </div>
          <div className="text-left">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Engagement Average</p>
            <h3 className="text-base font-extrabold text-slate-900">{avgEngagement.toFixed(2)} / 5.0</h3>
            <p className="text-[9px] text-sky-600 font-semibold font-mono">Classroom Rhythm: Peak</p>
          </div>
        </div>
      </div>

      {/* AUTOSAVE TOAST FEEDBACK */}
      {saveStatus && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="bg-emerald-600 text-white font-mono text-[10px] py-2 px-4 rounded-xl shadow-md flex items-center gap-2 max-w-max mx-auto border border-emerald-500"
        >
          <Zap className="w-3.5 h-3.5 animate-bounce text-emerald-200" />
          {saveStatus}
        </motion.div>
      )}

      {/* --- PANEL 1: LEADERBOARD ARENA (MAIN REDESIGN) --- */}
      {activePanelTab === "leaderboard" && (
        <div className="space-y-6">
          {/* THE GOLD, SILVER, BRONZE OLYMPIC PODIUM */}
          <div className="bg-gradient-to-b from-indigo-950 via-slate-900 to-indigo-900 rounded-3xl p-6 shadow-xl border border-indigo-900/60 text-white relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 blur-[100px] pointer-events-none rounded-full" />

            <div className="flex justify-between items-start mb-6 z-10 relative">
              <div>
                <span className="text-[9px] font-mono uppercase bg-indigo-900/40 border border-indigo-700 text-indigo-300 font-black tracking-wider px-2 py-0.5 rounded">
                  Champions Tier
                </span>
                <h2 className="text-lg font-bold text-white mt-1 flex items-center gap-1.5">
                  <Crown className="w-5 h-5 text-amber-400 animate-pulse" /> The Royal Podium
                </h2>
                <p className="text-[10px] text-indigo-200">The current top-tier leaders displaying outstanding transdisciplinary inquiry and confidence.</p>
              </div>
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/55 border border-emerald-800/40 px-2 py-0.5 rounded flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" /> Real-time Physics Arena
              </span>
            </div>

            {/* Podium Columns Flex Grid */}
            <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-6 pt-10 pb-4 max-w-4xl mx-auto">
              {sortedPodium.map((stud) => {
                const globalIdx = leaderboardStudents.findIndex(s => s.id === stud.id);
                const originalRank = globalIdx + 1; // 1, 2, or 3
                
                // Track edit previous rank override stored in aspirations
                const prevRank = stud.aspirations ? parseInt(stud.aspirations) || (originalRank + 1) : (originalRank + 1);
                
                // Determine style configurations
                let podiumHeight = "h-44 md:w-60 w-full"; // Rank 2
                let glowColor = "shadow-lg shadow-slate-500/5 border-slate-705";
                let gradientBg = "from-slate-700/60 to-slate-800/80 border-slate-600/50";
                let badgeText = "The Challenger ⚡";
                let badgeStyle = "bg-slate-100 text-slate-800";
                let crownOrStar = "🥈";

                if (originalRank === 1) {
                  podiumHeight = "h-56 md:w-64 w-full"; // Rank 1 (Tallest)
                  glowColor = "shadow-2xl shadow-amber-500/10 border-amber-500";
                  gradientBg = "from-amber-950/60 via-indigo-950/40 to-amber-900/40 border-amber-700";
                  badgeText = "Current Leader 👑";
                  badgeStyle = "bg-amber-400 text-amber-950 font-bold border border-amber-300";
                  crownOrStar = "👑";
                } else if (originalRank === 3) {
                  podiumHeight = "h-36 md:w-56 w-full"; // Rank 3 (Shortest)
                  glowColor = "shadow-md shadow-amber-900/5 border-amber-900/40";
                  gradientBg = "from-amber-900/40 to-neutral-800/80 border-amber-800/20";
                  badgeText = "Rising Star 🌟";
                  badgeStyle = "bg-amber-800/80 text-amber-100";
                  crownOrStar = "🥉";
                }

                return (
                  <motion.div
                    key={stud.id}
                    layoutId={`podium-card-${stud.id}`}
                    onMouseMove={triggerTilt}
                    onMouseLeave={resetTilt}
                    className={`rounded-3xl border bg-gradient-to-br ${gradientBg} ${glowColor} p-4 flex flex-col justify-between relative transition-all duration-300 transform-gpu cursor-pointer text-center group ${podiumHeight}`}
                    style={{ transition: "transform 100ms ease-out" }}
                  >
                    {/* Position Label Behind Photo */}
                    <div className="absolute top-2 right-4 text-4xl font-extrabold font-mono text-white/5 pointer-events-none select-none">
                      #{originalRank}
                    </div>

                    <div className="flex flex-col items-center">
                      {/* Badge Callout */}
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-3 shadow-xs ${badgeStyle}`}>
                        {badgeText}
                      </span>

                      {/* Photo Frame */}
                      <div className="relative">
                        <img
                          src={stud.photoUrl}
                          alt={stud.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-full border-2 border-white/80 object-cover shadow-inner group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute -bottom-1 -right-1 text-md bg-white border border-slate-100 rounded-full w-6 h-6 flex items-center justify-center shadow">
                          {crownOrStar}
                        </span>
                      </div>

                      {/* Info block */}
                      <div className="mt-2.5">
                        <p className="font-extrabold text-sm tracking-tight text-white">{stud.preferredName}</p>
                        <p className="text-[10px] text-indigo-300 font-medium">{stud.grade} • {stud.pronouns}</p>
                      </div>

                      {/* Historic trend badge */}
                      <div className="mt-1 flex items-center gap-1 justify-center">
                        {prevRank > originalRank ? (
                          <span className="text-[9px] text-emerald-400 font-bold bg-emerald-950/70 py-0.5 px-1.5 rounded flex items-center gap-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> +{prevRank - originalRank} Trend
                          </span>
                        ) : prevRank < originalRank ? (
                          <span className="text-[9px] text-amber-400 font-bold bg-amber-950/70 py-0.5 px-1.5 rounded flex items-center gap-0.5">
                            <TrendingDown className="w-2.5 h-2.5" /> -{originalRank - prevRank} Trend
                          </span>
                        ) : (
                          <span className="text-[9px] text-slate-300 font-semibold bg-slate-900/60 py-0.5 px-1.5 rounded">
                            ● Constant
                          </span>
                        )}

                        {/* Interactive Growth Points Score Badge */}
                        <span className="text-[9px] bg-indigo-900 border border-indigo-750 text-indigo-200 px-1.5 py-0.5 rounded font-mono font-bold">
                          ★ {stud.成長ポイント || stud.growthPoints || 300} pts
                        </span>
                      </div>
                    </div>

                    {/* Actionable level up tip */}
                    <div className="mt-3 bg-indigo-950/80 p-2.5 rounded-2xl border border-indigo-850 text-left">
                      <span className="text-[7.5px] uppercase font-mono text-indigo-400 block font-black mb-0.5">🎮 Dynamic Level Up Roadmap</span>
                      <p className="text-[9.5px] leading-relaxed text-indigo-100/90 italic line-clamp-2">
                        {stud.aspirations?.length > 5 ? stud.aspirations.split("|")[1] || "Increase group collaboration and presentation artifacts." : "Collaborate closely with classmates on team inquiry plans."}
                      </p>
                    </div>

                    {/* Quick Access Parameters Editor trigger button style */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedStudentId(expandedStudentId === stud.id ? null : stud.id);
                      }}
                      className="mt-2.5 text-[8.5px] text-indigo-300 hover:text-white uppercase font-bold tracking-widest flex items-center justify-center gap-1 w-full text-center hover:bg-white/5 py-1 rounded"
                    >
                      ✏️ Edit Gamer Parameters
                      {expandedStudentId === stud.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* EDIT OVERLAY PANEL COLLAPSIBLE ACCORDION */}
          <AnimatePresence>
            {expandedStudentId && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-xl overflow-hidden text-left space-y-4"
              >
                {(() => {
                  const stud = leaderboardStudents.find(s => s.id === expandedStudentId);
                  if (!stud) return null;
                  const currentIdx = leaderboardStudents.findIndex(s => s.id === expandedStudentId);
                  const parsedRank = currentIdx + 1;
                  const storedPrevRank = stud.aspirations ? parseInt(stud.aspirations) || (parsedRank + 1) : (parsedRank + 1);
                  const storedTip = stud.aspirations?.includes("|") ? stud.aspirations.split("|")[1] : "Complete more peer-to-peer inquiry tasks to rise higher.";

                  return (
                    <div className="space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-800 pb-3">
                        <div>
                          <p className="text-[9px] font-mono text-indigo-400 uppercase tracking-widest font-black">Interactive Game Engine Editor</p>
                          <h3 className="text-base font-bold text-white mt-1">Configure Gamified Metrics for {stud.name}</h3>
                          <p className="text-[10px] text-slate-400">Headers and student names are absolute; all scores, targets, level-up routes, & support levels are dynamically adjustable.</p>
                        </div>
                        <button
                          onClick={() => setExpandedStudentId(null)}
                          className="bg-slate-800 hover:bg-slate-700 text-xs text-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          Close Control Panel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Column 1: Core Points and Rank parameters */}
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-mono mb-1">XP Points (Growth Balance)</label>
                            <input
                              type="number"
                              value={stud.growthPoints || 300}
                              onChange={(e) => {
                                handleModifyStudent({
                                  ...stud,
                                  growthPoints: parseInt(e.target.value) || 0
                                });
                              }}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono font-bold outline-none focus:border-indigo-500"
                            />
                            <p className="text-[9px] text-slate-500 mt-0.5">Higher points automatically push this student higher on the leadership ranking.</p>
                          </div>

                          <div>
                            <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-mono mb-1">Previous Ranked Spot</label>
                            <input
                              type="number"
                              value={storedPrevRank}
                              onChange={(e) => {
                                const newPrev = parseInt(e.target.value) || parsedRank;
                                handleModifyStudent({
                                  ...stud,
                                  aspirations: `${newPrev}|${storedTip}`
                                });
                              }}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono outline-none focus:border-indigo-500"
                            />
                          </div>
                        </div>

                        {/* Column 2: Level-Up Prompts */}
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-mono mb-1">Actionable "Level-Up" Guideline</label>
                            <textarea
                              value={storedTip}
                              onChange={(e) => {
                                handleModifyStudent({
                                  ...stud,
                                  aspirations: `${storedPrevRank}|${e.target.value}`
                                });
                              }}
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-150 outline-none focus:border-indigo-505 min-h-[90px] leading-relaxed"
                              placeholder="Write a warm coaching tip for growth"
                            />
                          </div>
                        </div>

                        {/* Column 3: Wellbeing adjustables (Auto-persisted parameters) */}
                        <div className="space-y-3">
                          <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-mono">Dynamic Wellbeing Score Adjuster</label>
                          <div className="space-y-2 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-[10px]">
                            {/* Confidence */}
                            <div className="flex justify-between items-center">
                              <span>Confidence (1-5):</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-amber-400">{stud.wellbeingIndicators.confidence}★</span>
                                <input
                                  type="range"
                                  min="1"
                                  max="5"
                                  value={stud.wellbeingIndicators.confidence}
                                  onChange={(e) => {
                                    handleModifyStudent({
                                      ...stud,
                                      wellbeingIndicators: {
                                        ...stud.wellbeingIndicators,
                                        confidence: parseInt(e.target.value)
                                      }
                                    });
                                  }}
                                  className="w-20 cursor-pointer accent-indigo-500"
                                />
                              </div>
                            </div>

                            {/* Engagement */}
                            <div className="flex justify-between items-center">
                              <span>Engagement (1-5):</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-sky-400">{stud.wellbeingIndicators.classroomEngagement}★</span>
                                <input
                                  type="range"
                                  min="1"
                                  max="5"
                                  value={stud.wellbeingIndicators.classroomEngagement}
                                  onChange={(e) => {
                                    handleModifyStudent({
                                      ...stud,
                                      wellbeingIndicators: {
                                        ...stud.wellbeingIndicators,
                                        classroomEngagement: parseInt(e.target.value)
                                      }
                                    });
                                  }}
                                  className="w-20 cursor-pointer accent-indigo-500"
                                />
                              </div>
                            </div>

                            {/* Accommodations and neurodiversity notes */}
                            <div>
                              <label className="block text-[8px] uppercase tracking-wider text-slate-500 mb-0.5">Active Support Accommodation</label>
                              <input
                                type="text"
                                value={stud.supportAccommodations || ""}
                                onChange={(e) => {
                                  handleModifyStudent({
                                    ...stud,
                                    supportAccommodations: e.target.value
                                  });
                                }}
                                className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[9px] text-indigo-200 outline-none"
                                placeholder="E.g. Visual planners, Audio evaluation aids"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>

          {/* MAIN DRAG-AND-DROP LEADERBOARD CORE SYSTEM */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <GripVertical className="w-4 h-4 text-indigo-600 animate-pulse" /> Cohort Leaderboard Arena & Drag-to-Order System
                </h3>
                <p className="text-xs text-slate-500">Hold the grip handles to manual override rank elevations. Elements will slide cleanly into place instantly.</p>
              </div>
              <div className="text-[10px] bg-indigo-50 text-indigo-750 px-2.5 py-1 rounded-xl font-semibold border border-indigo-100 mt-1 sm:mt-0">
                ⭐ {listStudents.length + 3} Complete Trackers Synced
              </div>
            </div>

            {/* Framer Motion Re-ordering Elements */}
            <div className="pt-2">
              <Reorder.Group
                axis="y"
                values={leaderboardStudents}
                onReorder={handleReorder}
                className="space-y-3"
              >
                {leaderboardStudents.map((stud, idx) => {
                  const isPodiumNum = idx < 3;
                  const rankNum = idx + 1;
                  const targetPrevRank = stud.aspirations ? parseInt(stud.aspirations) || (rankNum + 1) : (rankNum + 1);
                  const levelUpTip = stud.aspirations?.includes("|") ? stud.aspirations.split("|")[1] : "Collaborate closely with group mates to cement active leadership.";

                  // Highlight colors for rank
                  let bgCard = "bg-white hover:bg-slate-50/50";
                  let borderHighlight = "border-slate-200";
                  if (rankNum === 1) {
                    bgCard = "bg-amber-50/20 hover:bg-amber-50/40";
                    borderHighlight = "border-amber-220";
                  } else if (rankNum === 2) {
                    bgCard = "bg-slate-50/40 hover:bg-slate-50/70";
                    borderHighlight = "border-indigo-150";
                  }

                  return (
                    <Reorder.Item
                      key={stud.id}
                      value={stud}
                      className="focus:outline-none"
                    >
                      <motion.div
                        layout
                        className={`border ${borderHighlight} ${bgCard} rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors cursor-grab active:cursor-grabbing select-none`}
                        onMouseMove={triggerTilt}
                        onMouseLeave={resetTilt}
                        style={{ transition: "transform 100ms ease-out" }}
                      >
                        {/* Left Side: Rank, Drag Handle, Photo, Name info */}
                        <div className="flex items-center gap-3.5 flex-1 w-full text-left">
                          {/* Drag Handle Grip Icon */}
                          <div className="text-slate-350 hover:text-indigo-600 transition-colors p-1" drag-handle="true">
                            <GripVertical className="w-4 h-4" />
                          </div>

                          {/* Rank Circle Badge */}
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 ${
                            rankNum === 1 ? "bg-amber-100 text-amber-800" :
                            rankNum === 2 ? "bg-slate-200 text-slate-800" :
                            rankNum === 3 ? "bg-amber-900/10 text-amber-900" :
                            "bg-slate-100 text-slate-550"
                          }`}>
                            #{rankNum}
                          </div>

                          {/* PHOTO */}
                          <img
                            src={stud.photoUrl}
                            alt={stud.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full border border-slate-200 object-cover shrink-0"
                          />

                          {/* Identity Details */}
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-bold text-slate-900 text-xs leading-none">{stud.name}</h4>
                              <span className="text-[8px] bg-slate-100 text-slate-500 font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                                {stud.pronouns}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1 font-medium">{stud.grade} • Active Leaderboard</p>
                          </div>
                        </div>

                        {/* Mid Section: Gamified Historical trend & Actionable Guideline Block */}
                        <div className="flex-1 w-full text-left px-2 bg-slate-50/55 p-2 rounded-xl border border-slate-100/50 space-y-1.5">
                          {/* Historical trend */}
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-mono uppercase text-slate-400 tracking-widest font-black">Performance Trend Journey</span>
                            {targetPrevRank > rankNum ? (
                              <span className="text-[9px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5">
                                <TrendingUp className="w-2.5 h-2.5" /> ▲ +{targetPrevRank - rankNum} Rank Elevation
                              </span>
                            ) : targetPrevRank < rankNum ? (
                              <span className="text-[9px] text-amber-600 font-extrabold bg-amber-50 px-2 py-0.5 rounded border border-amber-100 flex items-center gap-0.5">
                                <TrendingDown className="w-2.5 h-2.5" /> ▼ -{rankNum - targetPrevRank} Positions
                              </span>
                            ) : (
                              <span className="text-[9px] text-slate-400 font-medium font-mono">● Constant Balance</span>
                            )}
                          </div>

                          {/* Level-Up Strategy editable description display */}
                          <div>
                            <span className="text-[8px] font-mono uppercase text-slate-400 tracking-wider font-extrabold">🚀 Coaching Strategy:</span>
                            <p className="text-[10.5px] leading-relaxed text-slate-600 italic font-medium">
                              "{levelUpTip}"
                            </p>
                          </div>
                        </div>

                        {/* Right Section: Interactive Scoring Balance & Expansion edits */}
                        <div className="flex items-center gap-3.5 shrink-0 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-100 pt-3.5 md:pt-0">
                          {/* Live Balance Tracker display */}
                          <div className="text-right">
                            <label className="block text-[7.5px] uppercase tracking-wider font-mono text-slate-400">Total Gamer XP</label>
                            <span className="font-mono text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-100/35 px-2 py-1 rounded inline-block mt-0.5">
                              ★ {stud.growthPoints || 300} pts
                            </span>
                          </div>

                          {/* Quick Edit Accordion Toggle */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedStudentId(expandedStudentId === stud.id ? null : stud.id);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-[10px] text-slate-700 font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1 border border-slate-250"
                          >
                            ✏️ Edit Stats
                            {expandedStudentId === stud.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </motion.div>
                    </Reorder.Item>
                  );
                })}
              </Reorder.Group>
            </div>
          </div>
        </div>
      )}

      {/* --- PANEL 2: TRANSDISCIPLINARY IB INQUIRY UNITS TRACKER --- */}
      {activePanelTab === "curriculum" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 animate-fade-in text-left">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" /> Transdisciplinary PYP/IB Inquiry Units Tracker
          </h3>
          <p className="text-xs text-slate-500">
            Monitoring active school coverage percentages & mapping transdisciplinary curriculum alignment models on-the-fly.
          </p>

          <div className="space-y-4 mt-3">
            {units.map((unit) => (
              <div key={unit.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-[8px] font-bold text-indigo-750 bg-indigo-50 border border-indigo-100/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {unit.transdisciplinaryTheme}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-900 mt-1.5">{unit.title}</h4>
                  </div>
                  <span
                    className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                      unit.status === "Underway"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : unit.status === "Planning"
                        ? "bg-amber-50 text-amber-700 border border-amber-100"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {unit.status}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 font-sans">Curriculum Coverage Ratio:</span>
                    <span className="font-bold text-slate-800">{unit.coveragePercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${unit.coveragePercentage}%` }}
                      className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {unit.subjectIntegrations.map((sub, i) => (
                    <span key={i} className="text-[9px] font-medium bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-md">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- PANEL 3: ADMINISTRATIVE OVERSIGHT & AI ANALYTICS PIPELINE --- */}
      {activePanelTab === "analytics" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in text-left">
          {/* Active Differentiation tracker */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 text-amber-950">
              <Shield className="w-4 h-4 text-amber-600" /> Active Differentiation Oversight
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              These children have custom cognitive, physical, or sensory accommodations recorded in their learner profiles.
            </p>

            <div className="space-y-3.5 pt-2">
              {students.map((stud) => (
                <div key={stud.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 text-xs text-left">
                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl">
                    <span className="font-bold text-slate-900">{stud.name}</span>
                    <span className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-extrabold">{stud.grade}</span>
                  </div>
                  <p className="text-slate-600 mt-1.5 leading-relaxed line-clamp-2 italic font-sans pl-2 border-l border-indigo-400">
                    {stud.supportAccommodations || stud.neurodiversityNotes || "Healthy progression."}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Core insights panel diagnostics */}
          <div className="lg:col-span-2 bg-indigo-900 text-white rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-indigo-800 pb-3">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <Info className="w-4 h-4" /> Leadership Insights Pipeline
              </h4>

              {/* Internal toggle pipeline diagnostics tabs */}
              <div className="flex bg-indigo-950 p-1 rounded-xl text-[9px] font-black border border-indigo-850">
                <button
                  onClick={() => setInsightTab("narrative")}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    insightTab === "narrative" ? "bg-indigo-600 text-white" : "text-indigo-400"
                  }`}
                  id="insight-narrative-tab-btn"
                >
                  Insights Summary
                </button>
                <button
                  onClick={() => setInsightTab("pipeline")}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-all ${
                    insightTab === "pipeline" ? "bg-indigo-600 text-white" : "text-indigo-450"
                  }`}
                  id="insight-pipeline-tab-btn"
                >
                  Aggregation Link
                </button>
              </div>
            </div>

            {insightTab === "narrative" ? (
              <ul className="space-y-3.5 text-xs text-indigo-100 animate-fade-in text-left">
                <li className="flex gap-2 items-start bg-indigo-950/25 p-3 rounded-2xl border border-indigo-800/40">
                  <CheckCircle className="w-4 h-4 shrink-0 text-indigo-300 mt-0.5" />
                  <span>
                    Aggregate 21st-century skill growth peaks seen in <strong>Collaboration Synergies</strong> (avg: {avgCollab.toFixed(2)}/5) and <strong>Inquiry Skills</strong> (avg: {avgInquiry.toFixed(2)}/5) across IB transdisciplinary themes.
                  </span>
                </li>
                <li className="flex gap-2 items-start bg-indigo-950/25 p-3 rounded-2xl border border-indigo-800/40">
                  <CheckCircle className="w-4 h-4 shrink-0 text-indigo-300 mt-0.5" />
                  <span>
                    Weekly intervention reviews resolved for {studentsNeedingAccommodations.length} identified neurodiversity spelling/literacy pathways using specialized scaffolds.
                  </span>
                </li>
                <li className="flex gap-1.5 items-center font-mono text-[9px] text-indigo-300 bg-indigo-950 p-2.5 rounded-xl border border-indigo-850 mt-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" strokeWidth="2.5" />
                  <span>Metrics dynamically compiled from live student matrix sheets.</span>
                </li>
              </ul>
            ) : (
              <div className="space-y-3 text-xs text-indigo-150 animate-fade-in text-left">
                <p className="text-[10px] text-indigo-300 leading-relaxed font-sans">
                  The executive summaries displayed on the administrative console are generated through a three-stage automated synthesis pipeline:
                </p>

                {/* Sub-Tabs for Pipeline diagnostic */}
                <div className="flex justify-between gap-1.5 bg-indigo-950/70 p-1.5 rounded-xl border border-indigo-850 text-[10px] font-bold">
                  {[
                    { id: "raw", label: "1. Raw Logs", icon: Database },
                    { id: "stats", label: "2. Mean Map", icon: Settings },
                    { id: "action", label: "3. Action Plan", icon: Zap }
                  ].map((st) => {
                    const IconComp = st.icon;
                    return (
                      <button
                        key={st.id}
                        onClick={() => setPipelineStage(st.id as any)}
                        className={`flex-1 py-1 px-1.5 rounded-lg flex items-center justify-center gap-1 transition-all ${
                          pipelineStage === st.id ? "bg-indigo-600 text-white" : "text-indigo-400 hover:text-white"
                        }`}
                        id={`pipeline-stage-${st.id}`}
                      >
                        <IconComp className="w-3.5 h-3.5" />
                        {st.label}
                      </button>
                    );
                  })}
                </div>

                {/* Pipeline active details breakdown */}
                {pipelineStage === "raw" && (
                  <div className="bg-indigo-950 p-3 rounded-2xl border border-indigo-850 space-y-1.5 text-[11px] animate-fade-in">
                    <span className="text-[9px] uppercase font-bold text-indigo-400 block font-mono">⚡ Stage 1: Pupil Evidence Logs</span>
                    <p className="leading-relaxed text-indigo-200">
                      Collects real-time physical check-ins and evidence logs from student rosters. Example: {totalStudents} active student models and {parentLogs.length} verified communications recorded.
                    </p>
                  </div>
                )}

                {/* Mean Map */}
                {pipelineStage === "stats" && (
                  <div className="bg-indigo-950 p-3 rounded-2xl border border-indigo-850 space-y-2 text-[11px] animate-fade-in font-sans">
                    <span className="text-[9px] uppercase font-bold text-indigo-400 block font-mono">📊 Stage 2: Moving Weighted Mean Compilers</span>
                    <p className="leading-relaxed text-indigo-200">
                      Aggregates 21st-century matrix rating values. Verified school-wide averages:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono font-bold bg-indigo-900/60 p-2 rounded-lg text-emerald-300">
                      <span>Collaboration: {avgCollab.toFixed(2)}/5</span>
                      <span>Inquiry: {avgInquiry.toFixed(2)}/5</span>
                      <span>Critical: {avgCritical.toFixed(2)}/5</span>
                      <span>Creativity: {avgCreativity.toFixed(2)}/5</span>
                    </div>
                  </div>
                )}

                {/* Action Trigger */}
                {pipelineStage === "action" && (
                  <div className="bg-indigo-950 p-3 rounded-2xl border border-indigo-850 space-y-1.5 text-[11px] animate-fade-in">
                    <span className="text-[9px] uppercase font-bold text-indigo-400 block font-mono">🚀 Stage 3: Recommendation Executive Synthesis</span>
                    <p className="leading-relaxed text-indigo-200">
                      Filters out noise to form structured bullet digests. Early intervention triggers recommend specific differentiation models when target indicators fall below 3.0.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
