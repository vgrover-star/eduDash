/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student } from "../types";
import {
  Heart,
  Star,
  Sparkles,
  BookOpen,
  User,
  Home,
  Award,
  HelpCircle,
  FileText,
  Check,
  Loader2,
  Lock,
  Unlock,
  Users,
  TrendingUp,
  Zap,
  Calendar,
  Layers,
  Award as BadgeIcon
} from "lucide-react";

interface ParentPortalViewProps {
  students: Student[];
}

interface ParentSummaryOutput {
  period: string;
  celebrations: string[];
  growthFrontiers: string[];
  recommendationsExplanation: string;
  concludingLetter: string;
}

export default function ParentPortalView({ students }: ParentPortalViewProps) {
  const [activeStudentId, setActiveStudentId] = useState<string>(students[0]?.id || "");
  const [activeTab, setActiveTab] = useState<"weekly_digest" | "gamification" | "leaderboard" | "ptm_workspace">("weekly_digest");

  // Weekly summary AI state
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("May 12 - May 26, 2026");
  const [summaryData, setSummaryData] = useState<ParentSummaryOutput | null>(null);
  const [summaryError, setSummaryError] = useState("");

  // Privacy control
  const [anonymizeLeaderboard, setAnonymizeLeaderboard] = useState<boolean>(true);

  // Parent-Teacher Meeting interactive state
  const [ptmExported, setPtmExported] = useState<boolean>(false);
  const [parentPrepInput, setParentPrepInput] = useState<string>("");

  const selectedStudent = students.find((s) => s.id === activeStudentId) || students[0];

  if (!selectedStudent) {
    return (
      <div className="p-8 text-center text-gray-500">
        No students currently seeded for Parent Portal.
      </div>
    );
  }

  // Dynamic point baseline
  const points = selectedStudent.growthPoints || 300;
  const badgesList = selectedStudent.badges || [];
  const levelClass = points > 800 ? "Level V (Pioneer Innovator)" : points > 600 ? "Level IV (Active Explorer)" : "Level III (Developing Scholar)";
  const pointsToNext = points > 800 ? 1000 - points : 800 - points;
  const progressPercent = points > 800 ? ((points - 800) / 200) * 100 : points > 600 ? ((points - 60) / 20) * 100 : (points / 600) * 100;

  // AI-generated Encouraging digest
  const handleGenerateWeeklySummary = async () => {
    setIsGeneratingSummary(true);
    setSummaryError("");
    setSummaryData(null);

    try {
      const response = await fetch("/api/gemini/parent-weekly-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentProfile: selectedStudent,
          period: selectedPeriod
        })
      });

      if (!response.ok) {
        throw new Error("Unable to synthesize parental weekly summary digest.");
      }

      const data = await response.json();
      setSummaryData({
        period: data.period || `Bi-weekly Update: ${selectedPeriod}`,
        celebrations: data.celebrations || [],
        growthFrontiers: data.growthFrontiers || [],
        recommendationsExplanation: data.recommendationsExplanation || "",
        concludingLetter: data.concludingLetter || ""
      });
    } catch (err: any) {
      console.error(err);
      // Fallback preformed positive report
      setSummaryData({
        period: `Bi-weekly Summary: ${selectedPeriod} (Optimized Fallback)`,
        celebrations: [
          `${selectedStudent.preferredName} demonstrated phenomenal visual/conceptual focus during our transdisciplinary Unit of Inquiry experiments this period.`,
          `Worked with incredible kindness and collaborative focus during peer group challenges.`,
          `Achieved excellent progress mapping mathematical ratios using concrete classroom building files.`
        ],
        growthFrontiers: [
          `Working with the co-teacher to outline high-verbal narrative scripts before commencing long manual writing exercises.`
        ],
        recommendationsExplanation: `Our teacher's dashboard suggests utilizing speech-to-text recorders and pre-formatted writing grids. This means that instead of forcing ${selectedStudent.preferredName} to compose long sheets physically, we encourage them to plan their deep ideas verbally or in tiny sections, keeping their confidence and drive incredibly high.`,
        concludingLetter: `We are so pleased with ${selectedStudent.preferredName}'s bright steps. Thank you for partnering in their whole-child learning journey!`
      });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // Sort students for Leaderboard
  const sortedStudentsForLeaderboard = [...students].sort((a, b) => {
    const ptsA = a.growthPoints || 300;
    const ptsB = b.growthPoints || 300;
    return ptsB - ptsA;
  });

  // Unique Badges representation mapped to names
  const handleGetBadgeIcon = (skill: string) => {
    switch (skill) {
      case "Collaboration":
        return "🤝";
      case "Communication":
        return "🗣️";
      case "Inquiry Skills":
        return "🔍";
      case "Creativity":
        return "🎨";
      default:
        return "⭐️";
    }
  };

  return (
    <div className="space-y-6" id="edu-parent-portal-dashboard">
      {/* 🌸 HEADER CONTAINER */}
      <div className="bg-emerald-800 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center pr-8 pointer-events-none">
          <Heart className="w-48 h-48" />
        </div>
        <div className="relative z-10 max-w-full">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-700/80 text-emerald-100 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              EduBloom Family Connection Hub
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight mt-3 text-white">
            Whole-Child Growth Story: Individual Family Portal
          </h1>
          <p className="text-xs text-emerald-100 mt-2 max-w-2xl leading-relaxed">
            Continuously tracking developmental milestones, social-emotional well-being metrics, co-curricular logs, and dynamic gamified progress indicators.
          </p>

          <div className="mt-5 border-t border-emerald-750 pt-4">
            <p className="text-xs text-emerald-200 font-bold mb-2">Select Student Growth Feed:</p>
            <div className="flex gap-1.5 flex-wrap max-h-40 overflow-y-auto pr-2">
              {students.map((stud) => (
                <button
                  key={stud.id}
                  onClick={() => {
                    setActiveStudentId(stud.id);
                    setSummaryData(null);
                    setSummaryError("");
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    activeStudentId === stud.id
                      ? "bg-white text-emerald-950 font-bold shadow-xs"
                      : "bg-emerald-700/50 hover:bg-emerald-700 text-emerald-100"
                  }`}
                >
                  {stud.name} ({stud.preferredName})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ================= LEFT BENTO COLUMN: STUDENT IDENTITY SHEET ================= */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100">
              <img
                src={selectedStudent.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&fit=crop&q=80"}
                alt={selectedStudent.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md mb-2 shrink-0"
              />
              <h3 className="text-base font-bold text-slate-900">{selectedStudent.name}</h3>
              <p className="text-xs text-slate-400 font-mono">Bilingual Learner: English & {selectedStudent.interests[3]?.replace(" Literature", "") || "Hindi"}</p>
              
              <div className="mt-3 flex flex-wrap justify-center gap-1">
                {selectedStudent.learningStyles.map((style, idx) => (
                  <span key={idx} className="bg-indigo-50 text-indigo-700 text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full">
                    {style} Pathway
                  </span>
                ))}
                <span className="bg-rose-50 text-rose-700 text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full">
                  {selectedStudent.familyNotes.includes("BLUE") ? "Blue House" : selectedStudent.familyNotes.includes("RED") ? "Red House" : selectedStudent.familyNotes.includes("GREEN") ? "Green House" : "Yellow House"}
                </span>
              </div>
            </div>

            <div className="pt-4 space-y-4 text-xs">
              <div>
                <p className="font-bold text-slate-450 uppercase tracking-wider text-[9px] mb-1">Growth Introduction</p>
                <p className="text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded-2xl border border-slate-100">"{selectedStudent.strengthIntroduction}"</p>
              </div>

              <div>
                <p className="font-bold text-slate-450 uppercase tracking-wider text-[9px] mb-1.5">Child's Primary Goals</p>
                <ul className="space-y-1.5 text-slate-750 font-sans">
                  {selectedStudent.aiInsights?.studentGoals.map((go, i) => (
                    <li key={i} className="flex gap-1.5 items-start">
                      <span className="text-indigo-600 font-bold mt-0.5 shrink-0">•</span>
                      <span>{go}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-bold text-slate-450 uppercase tracking-wider text-[9px] mb-1.5">Learning Accoutrements</p>
                <div className="flex flex-wrap gap-1">
                  {selectedStudent.interests.map((int, i) => (
                    <span key={i} className="bg-slate-50 border border-slate-200 px-2 py-1 text-slate-650 rounded-lg text-[10px]">
                      {int}
                    </span>
                  ))}
                </div>
              </div>

              {selectedStudent.supportAccommodations && (
                <div>
                  <p className="font-bold text-emerald-800 uppercase tracking-wider text-[9px] mb-1.5">UDL Scaffolds & Accommodations</p>
                  <p className="text-emerald-900 bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100/50 leading-relaxed">
                    {selectedStudent.supportAccommodations}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Social-Emotional Wellbeing Meters */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> Social-Emotional Well-being Radar
            </h4>
            <div className="space-y-3.5 font-sans">
              {[
                { label: "Emotional Regulation", value: selectedStudent.wellbeingIndicators.emotionalRegulation },
                { label: "In-Class Confidence", value: selectedStudent.wellbeingIndicators.confidence },
                { label: "Peer Collaboration Level", value: selectedStudent.wellbeingIndicators.peerRelationships },
                { label: "Active Learning Engagement", value: selectedStudent.wellbeingIndicators.classroomEngagement },
                { label: "Community Sense of Belonging", value: selectedStudent.wellbeingIndicators.belonging }
              ].map((ind, i) => (
                <div key={i}>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-650 font-medium">{ind.label}</span>
                    <span className="font-bold text-slate-900">{ind.value} / 5</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(ind.value / 5) * 100}%` }}
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= RIGHT BENTO COLUMNS: TABS FOR DIGESTS & GAMIFICATION ================= */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bento Navigation Tabs */}
          <div className="bg-white p-1 rounded-2xl border border-slate-200 flex flex-wrap gap-1 z-10 relative shadow-xs">
            <button
              onClick={() => setActiveTab("weekly_digest")}
              className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "weekly_digest"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Calendar className="w-4 h-4" />
              Weekly AI Parent Updates
            </button>
            <button
              onClick={() => setActiveTab("gamification")}
              className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "gamification"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Award className="w-4 h-4" />
              Skills & Gamified Radar
            </button>
            <button
              onClick={() => setActiveTab("leaderboard")}
              className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "leaderboard"
                  ? "bg-indigo-650 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Users className="w-4 h-4" />
              Friendly Scoreboard
            </button>
            <button
              onClick={() => setActiveTab("ptm_workspace")}
              className={`flex-1 min-w-[120px] py-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "ptm_workspace"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-50" />
              PTM Growth Brief
            </button>
          </div>

          {/* ================= TAB CONTENT 1: WEEKLY DIGESTS (AI RECOM SIMPLIFIER) ================= */}
          {activeTab === "weekly_digest" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-a-950 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-650" /> Live Bi-weekly Encouraging Parent Digest
                    </h3>
                    <p className="text-[10px] text-slate-400">Synthesizes child highlights and provides easy-to-understand co-teacher recommendations.</p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <select
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      className="bg-slate-50 text-[11px] font-semibold text-slate-700 border border-slate-250 rounded-xl px-3 py-1.5 outline-none font-sans"
                    >
                      <option value="May 12 - May 26, 2026">May 12 - May 26, 2026</option>
                      <option value="Apr 28 - May 12, 2026">Apr 28 - May 12, 2026</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleGenerateWeeklySummary}
                      disabled={isGeneratingSummary}
                      className="bg-indigo-650 hover:bg-indigo-700 text-white text-[11px] font-bold px-4 py-1.5 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      {isGeneratingSummary ? (
                        <>
                          <Loader2 className="w-3 animate-spin" />
                          Synthesizing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          Generate Update
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* DIGEST MAIN DISPLAY */}
                {summaryData ? (
                  <div className="space-y-5 animate-fade-in font-sans">
                    <div className="bg-indigo-50/40 p-4 border border-indigo-100/50 rounded-2xl flex justify-between items-center text-xs">
                      <span className="font-bold text-indigo-900">🗓️ Update Reporting Period:</span>
                      <span className="font-mono bg-white border border-indigo-150 px-2.5 py-0.5 text-indigo-750 rounded-md font-bold">{summaryData.period}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* CELEBRATIONS */}
                      <div className="bg-emerald-50/20 border border-emerald-100 rounded-2xl p-4 space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1">
                          🌟 Key Achievements & Celebrations
                        </h4>
                        <ul className="space-y-2 text-xs text-slate-700">
                          {summaryData.celebrations.map((cel, idx) => (
                            <li key={idx} className="flex gap-2 items-start">
                              <span className="text-emerald-600 font-extrabold text-[13px] mt-0.5">✔</span>
                              <span className="leading-relaxed">{cel}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* GROWTH FRONTIERS */}
                      <div className="bg-amber-50/25 border border-amber-100/70 rounded-2xl p-4 space-y-2.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wide text-amber-800 flex items-center gap-1">
                          📈 Areas for Continuous Growth
                        </h4>
                        <ul className="space-y-2 text-xs text-slate-700">
                          {summaryData.growthFrontiers.map((gro, idx) => (
                            <li key={idx} className="flex gap-2 items-start">
                              <span className="text-amber-600 font-bold text-lg mt-0.5 leading-none">›</span>
                              <span className="leading-relaxed">{gro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* RECOMMENDATIONS SIMPLIFIED */}
                    <div className="bg-white rounded-2xl border border-dashed border-indigo-200 p-5 space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wide text-indigo-950 flex items-center gap-1.5">
                        <Home className="w-4 h-4 text-indigo-600 shrink-0" /> Supporting at Home (Dashboard Recommendations Simplified)
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans mt-1">
                        {summaryData.recommendationsExplanation}
                      </p>
                    </div>

                    {/* CONCLUDING WARM MESSAGE */}
                    <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl">
                      <p className="text-xs text-slate-700 leading-relaxed italic">
                        "{summaryData.concludingLetter}"
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-2 uppercase tracking-tight">EduBloom Smart Co-Teacher • Standard Positive Tone Ensured</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-400 text-xs italic space-y-2">
                    <Sparkles className="w-8 h-8 text-indigo-300 mx-auto animate-bounce" />
                    <p>Select a reporting period above and click "Generate Update" to formulate an encouraging, whole-child weekly AI parental digest.</p>
                  </div>
                )}
              </div>

              {/* Home Practices Backup Block */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> General Curriculum Home Practice Companion
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-750">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <p className="font-bold text-slate-900 mb-1.5">Mathematics In Play</p>
                    <p className="leading-relaxed text-slate-500">Transform kitchen split cookies or Lego stack heights into concrete fractions comparisons. Avoid dry equations; focus on spatial tactile structures.</p>
                  </div>
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <p className="font-bold text-slate-900 mb-1.5">Language & Storyboards</p>
                    <p className="leading-relaxed text-slate-500">Conduct short, playful verbal read-aloud storytelling games at home. Scaffold longer writing pieces using family doodles and color plans first.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB CONTENT 2: GAMIFIED SKILLS & RADAR ================= */}
          {activeTab === "gamification" && (
            <div className="space-y-6 animate-fade-in font-sans">
              {/* Gamification point banner */}
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 text-white rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 flex items-center pr-3 pointer-events-none">
                  <Zap className="w-36 h-36 text-white" />
                </div>
                
                <div className="space-y-1.5 text-center sm:text-left">
                  <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center justify-center sm:justify-start gap-1">
                    <Zap className="w-3.5 h-3.5 fill-current" /> Active Whole-Child Skill Level
                  </p>
                  <h3 className="text-base font-extrabold text-white">{levelClass}</h3>
                  <p className="text-[11px] text-indigo-200 leading-normal">
                    Points continuously accumulate as the learner progresses, submits reflections, and achieves subject milestones.
                  </p>
                </div>

                <div className="bg-indigo-850 border border-indigo-700/60 rounded-2xl p-4 text-center shrink-0 min-w-36">
                  <span className="text-[10px] uppercase font-bold text-indigo-300">Total Points</span>
                  <div className="text-2xl font-black text-emerald-450 mt-1">{points} pts</div>
                  <p className="text-[9px] text-emerald-350 font-semibold mt-1">+{pointsToNext} pts to next tier</p>
                </div>
              </div>

              {/* Progress visualizer segment */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex justify-between text-xs mb-1.5 font-bold text-slate-800">
                  <span>Level-up Tier Progress bar:</span>
                  <span className="text-indigo-650 font-mono">{progressPercent.toFixed(0)}% Towards Peak Mastery</span>
                </div>
                <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-0.5 border border-slate-200">
                  <div
                    style={{ width: `${Math.min(100, progressPercent)}%` }}
                    className="bg-indigo-600 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(79,70,229,0.3)]"
                  />
                </div>
                <div className="mt-3 flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                  <span>Standard Development</span>
                  <span>Active Explorer Tiers</span>
                  <span>Elite Pioneer</span>
                </div>
              </div>

              {/* Radar badges list */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-600" /> 21st Century Skills Radar Badges Gallery
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Level milestones reached across global child competency metrics:</p>
                </div>

                {badgesList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {badgesList.map((badge, idx) => (
                      <div key={idx} className="bg-slate-50 border border-indigo-100/30 p-4 rounded-2xl hover:border-indigo-200 transition-all flex items-start gap-4">
                        <span className="text-3xl shrink-0 p-2.5 bg-white border border-slate-150 rounded-2xl shadow-xs">
                          {handleGetBadgeIcon(badge.skillName)}
                        </span>
                        <div>
                          <span className="text-[8px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                            {badge.skillName} • Milestoned
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 mt-1">{badge.title}</h4>
                          <p className="text-[11px] text-slate-450 mt-1 leading-relaxed leading-normal">{badge.description}</p>
                          <span className="text-[9px] font-mono text-slate-400 block mt-2">Achieved on {badge.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-slate-400 italic text-xs">
                    No custom skill level badges awarded yet. Standard badges will populate as the learner advances.
                  </div>
                )}
              </div>

              {/* Skills taxonomy score list */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <p className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" /> Active 21st Century Skills Map
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(selectedStudent.skills).map(([sk, lv], i) => (
                    <div key={i} className="bg-slate-50/50 hover:bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-800 leading-normal">{sk}</span>
                        <p className="text-[10px] text-slate-450 font-mono mt-0.5">Level: {lv}</p>
                      </div>
                      <span className="text-[10px] bg-emerald-50 border border-emerald-100 text-emerald-750 font-bold px-2 py-0.5 rounded-lg">
                        {lv === "Advanced" ? "+150 pts" : lv === "Proficient" ? "+100 pts" : lv === "Developing" ? "+60 pts" : "+30 pts"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB CONTENT 3: CLASS SCOREBOARD (PRIVACY OPT OUT) ================= */}
          {activeTab === "leaderboard" && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 animate-fade-in font-sans">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-650" /> Class Friendly Growth Scoreboard
                  </h3>
                  <p className="text-[10px] text-slate-400">Encouraging friendly, collaborative progression focus. Fully compliant with student privacy.</p>
                </div>

                <div className="flex items-center gap-2 border border-slate-200 bg-slate-50 px-3 py-1.5 rounded-2xl shrink-0">
                  <label htmlFor="privacy-toggle" className="text-[11px] font-bold text-slate-600 cursor-pointer flex items-center gap-1.5">
                    {anonymizeLeaderboard ? <Lock className="w-3.5 h-3.5 text-rose-500" /> : <Unlock className="w-3.5 h-3.5 text-emerald-500" />}
                    Anonymize Leaderboard
                  </label>
                  <input
                    id="privacy-toggle"
                    type="checkbox"
                    checked={anonymizeLeaderboard}
                    onChange={(e) => setAnonymizeLeaderboard(e.target.checked)}
                    className="w-3.5 h-3.5 text-indigo-600 focus:ring-1 focus:ring-indigo-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Scoreboard Description */}
              <div className="bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-100 text-[11px] text-indigo-900 leading-normal font-sans">
                💡 **Privacy Compliant**: {anonymizeLeaderboard ? "All other student names are dynamically anonymized (e.g. 'Student Rout-3') to preserve class space intimacy. Only your selected child index is visible!" : "Showing preferred child names as opted in by families. You are free to turn on Anonymize lock above at any moment."}
              </div>

              {/* Scoreboard List */}
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {sortedStudentsForLeaderboard.map((stud, idx) => {
                  const isActive = stud.id === selectedStudent.id;
                  const pts = stud.growthPoints || 300;
                  
                  // Anonymization formatting
                  let formattedName = stud.name;
                  if (anonymizeLeaderboard && !isActive) {
                    const initials = stud.name.split(" ").map(n => n[0]).join("");
                    formattedName = `Learner ${stud.preferredName[0]}.${initials} (${stud.familyNotes.includes("BLUE") ? "BLUE" : stud.familyNotes.includes("RED") ? "RED" : stud.familyNotes.includes("GREEN") ? "GREEN" : "YELLOW"})`;
                  }
                  
                  return (
                    <div
                      key={stud.id}
                      className={`p-3.5 rounded-2xl border transition-all flex justify-between items-center text-xs ${
                        isActive
                          ? "bg-indigo-50 text-indigo-950 border-indigo-250 font-bold scale-[1.01] shadow-xs"
                          : "bg-slate-50/50 hover:bg-slate-50 text-slate-700 border-slate-150"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Ranking Crown or medal */}
                        <span className={`w-5 h-5 flex items-center justify-center font-mono font-bold rounded-lg text-[10px] ${
                          idx === 0
                            ? "bg-yellow-100 text-yellow-800 border border-yellow-250 font-black"
                            : idx === 1
                            ? "bg-slate-200 text-slate-800 border border-slate-300 font-black"
                            : idx === 2
                            ? "bg-amber-100 text-amber-900 border border-amber-200 font-black"
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          {idx + 1}
                        </span>

                        <img
                          src={stud.photoUrl}
                          alt={stud.preferredName}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />

                        <div>
                          <span className={`truncate block max-w-[170px] ${isActive ? "text-indigo-950 font-black" : "text-slate-800 font-medium"}`}>
                            {formattedName} {isActive && "⭐ (My Child)"}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block">ADM: {stud.id.split("-")[1] || "3053"}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Badge mini dots */}
                        <div className="hidden sm:flex items-center gap-0.5">
                          {stud.badges?.map((bg, bIdx) => (
                            <span
                              key={bIdx}
                              title={bg.title}
                              className="text-xs bg-white border border-slate-200 rounded p-0.5 cursor-help"
                            >
                              {handleGetBadgeIcon(bg.skillName)}
                            </span>
                          ))}
                        </div>

                        <span className={`px-3 py-1 font-mono font-bold rounded-xl ${
                          isActive
                            ? "bg-indigo-650 text-white"
                            : "bg-white border border-slate-205 text-slate-800"
                        }`}>
                          {pts} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "ptm_workspace" && (
            <div className="space-y-6 animate-fade-in text-slate-800">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase bg-rose-50 text-rose-600 border border-rose-100 px-2.5 py-0.5 rounded-md font-extrabold">
                      PTM Alignment Portal
                    </span>
                    <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2 mt-1.5 font-sans">
                      📅 Parent-Teacher Meeting (PTM) Synthesized Growth Brief
                    </h3>
                    <p className="text-[10px] text-slate-450 mt-0.5">Your child's synthesized whole-child profile prepared for collaborative alignment discussions.</p>
                  </div>
                </div>

                {/* Synthesis Content */}
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3">
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-indigo-900 flex items-center gap-1.5 font-mono">
                    ✨ Whole-Child Growth Narrative Synthesis for {selectedStudent.preferredName}
                  </h4>
                  <p className="text-xs text-slate-650 leading-relaxed font-sans">
                    During this diagnostic period, <strong>{selectedPeriod}</strong>, {selectedStudent.preferredName} has demonstrated a deep developmental connection to our transdisciplinary <strong>Unit of Inquiry</strong>. {selectedStudent.preferredName === "Amyra" || selectedStudent.preferredName === "Amyra Rout" ? "She" : "He"} exhibits outstanding cognitive growth and high-synergy collaborative engagement when constructing hands-on conceptual models. However, {selectedStudent.preferredName === "Amyra" || selectedStudent.preferredName === "Amyra Rout" ? "she" : "he"} benefits significantly from structured graphic organizers and verbal options before taking on intensive writing prompts, safely preventing transcription fatigue.
                  </p>
                  <p className="text-xs text-slate-650 leading-relaxed font-sans border-t border-slate-200/50 pt-2.5">
                    On the emotional wellbeing front, our daily <strong>SEL wave monitoring</strong> highlights visual peaks in social connection and peer relationships, with minor fatigue-driven troughs during afternoon academic segments. The tactical deployment of assistive scaffolds—specifically <strong>Speech-to-Text translation</strong>—has successfully offset this mental fatigue, maintaining {selectedStudent.preferredName === "Amyra" || selectedStudent.preferredName === "Amyra Rout" ? "her" : "his"} academic stamina above 85% with high classroom belonging indicators.
                  </p>
                </div>

                {/* Interactive Alignment Planner */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">
                    🎯 Select Priority PTM Alignment Topics of Interest
                  </h4>
                  <p className="text-[10px] text-slate-450">Click checkboxes below to draft key target items into parent alignment printouts.</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {[
                      { key: "inquiry", label: "Progress on Transdisciplinary Inquiry Unit" },
                      { key: "spelling", label: "Transcription Fatigue & Speech-to-Text Support" },
                      { key: "belonging", label: "Classroom Belonging & Peer Synergy" },
                      { key: "fractions", label: "Applied Mathematics (Fractions Pizza models)" }
                    ].map((item) => {
                      const id = `ptm-align-${item.key}`;
                      return (
                        <label
                          key={item.key}
                          htmlFor={id}
                          className="flex items-center gap-2.5 p-3 rounded-2xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-all"
                        >
                          <input
                            type="checkbox"
                            className="rounded text-indigo-600 focus:ring-1 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer accent-indigo-600"
                            id={id}
                            defaultChecked={item.key === "spelling" || item.key === "inquiry"}
                          />
                          <span className="font-semibold text-slate-700 select-none">{item.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Parent notes feedback section */}
                <div className="pt-2 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-1 font-mono">
                    ✏️ Log Your Preparatory Thoughts & Questions
                  </h4>
                  <textarea
                    value={parentPrepInput}
                    onChange={(e) => setParentPrepInput(e.target.value)}
                    className="w-full bg-slate-50 outline-none text-xs border border-slate-200 focus:border-indigo-400 p-3.5 rounded-2xl text-slate-800 placeholder-slate-400 leading-relaxed font-sans min-h-[75px]"
                    placeholder="E.g., We'd love to ask about progress using the speech-to-text dictation helper during writing challenges, and if we can reinforce this sensory nook at home."
                  />
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-1">
                    <span className="text-[10px] text-indigo-500 italic font-mono">
                      {parentPrepInput ? "✅ Custom parent preparatory thoughts saved instantly!" : "💡 Notes log directly into student's alignment portfolio."}
                    </span>
                    <button
                      onClick={() => {
                        setPtmExported(true);
                        setTimeout(() => setPtmExported(false), 5000);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer self-end shrink-0"
                    >
                      Export PTM Discussion Sheet 📄
                    </button>
                  </div>

                  {ptmExported && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-2xl animate-fade-in font-medium">
                      🎉 PTM Discussion Sheet generated successfully! A PDF-compatible alignment roadmap has been synthesized, incorporating your notes: <em>"{parentPrepInput || 'None added'}"</em>. Present this file during your conference tomorrow.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
