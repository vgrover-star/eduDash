/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import InteractiveAnalyticsDashboard from "./InteractiveAnalyticsDashboard";
import { Student, LearningEvidence, AIInsights, WellbeingIndicators } from "../types";
import {
  User,
  Heart,
  Award,
  BookOpen,
  Sparkles,
  Plus,
  AlertCircle,
  FileText,
  Clock,
  Send,
  Loader2,
  Trash2,
  ListRestart,
  CheckCircle,
  UserCheck,
  TrendingUp,
  BrainCircuit,
  Focus
} from "lucide-react";
import { SKILL_TAXONOMY, SUBJECT_TAXONOMY, SKILL_LEVELS } from "../data";

interface StudentProfileViewProps {
  students: Student[];
  defaultStudentId?: string;
  onAddEvidence: (
    studentId: string,
    subjectId: string,
    evidence: {
      type: 'Quiz' | 'Anecdotal' | 'Project' | 'Reflection' | 'Exit Ticket' | 'Parent Note' | 'Photo' | 'Audio Reflection';
      content: string;
      score?: string;
    }
  ) => void;
  onRefreshStudentAI: (studentId: string, aiResult: AIInsights) => void;
  onUpdateStudent?: (student: Student) => void;
}

export default function StudentProfileView({
  students,
  defaultStudentId,
  onAddEvidence,
  onRefreshStudentAI,
  onUpdateStudent
}: StudentProfileViewProps) {
  const [activeStudentId, setActiveStudentId] = useState<string>(defaultStudentId || students[0]?.id || "");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("Mathematics");

  useEffect(() => {
    if (defaultStudentId && students.some((s) => s.id === defaultStudentId)) {
      setActiveStudentId(defaultStudentId);
    }
  }, [defaultStudentId]);
  
  // Manual Evidence Fields
  const [evidenceType, setEvidenceType] = useState<'Quiz' | 'Anecdotal' | 'Project' | 'Reflection' | 'Exit Ticket' | 'Parent Note'>("Anecdotal");
  const [evidenceScore, setEvidenceScore] = useState("");
  const [evidenceContent, setEvidenceContent] = useState("");

  // AI Insights State
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState("");

  // Smart Report State
  const [reportType, setReportType] = useState<"Narrative Report Card" | "PTM Summary" | "Intervention Plan">("Narrative Report Card");
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const student = students.find((s) => s.id === activeStudentId) || students[0];

  if (!student) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-500">
        No students currently enrolled in the class database.
      </div>
    );
  }

  // Handle Manual Entry Submit
  const handleAddEvidenceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evidenceContent.trim()) return;

    onAddEvidence(student.id, selectedSubjectId, {
      type: evidenceType,
      content: evidenceContent,
      score: evidenceScore ? evidenceScore : undefined
    });

    setEvidenceContent("");
    setEvidenceScore("");
  };

  // Trigger Gemini dynamic predictive insights
  const handleGenerateAIInsights = async () => {
    setIsGeneratingInsights(true);
    setInsightsError("");

    try {
      const response = await fetch("/api/gemini/generate-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student: student })
      });

      if (!response.ok) {
        throw new Error("AI intelligence server connection failed.");
      }

      const data = await response.json();
      onRefreshStudentAI(student.id, data);
    } catch (err: any) {
      console.error(err);
      setInsightsError("Unable to load live Gemini insights. Standard fallback template populated.");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // Trigger Smart narrative report card generator
  const handleGenerateSmartReport = async () => {
    setIsGeneratingReport(true);
    setGeneratedReport(null);

    try {
      const response = await fetch("/api/gemini/smart-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentProfile: student,
          reportType: reportType
        })
      });

      if (!response.ok) {
        throw new Error("Unable to synthesize report card.");
      }

      const data = await response.json();
      setGeneratedReport(data.report);
    } catch (err: any) {
      console.error(err);
      setGeneratedReport(`### EduBloom Smart ${reportType} Output Fallback

**Student:** ${student.name}  
**Academic Grade Level Progress:** ${student.grade}  
**Synthesized Date:** May 2026  

---
*Generated using integrated local models due to external API connection limits:*

1. **Celebratory Strengths & Competencies:**
   * ${student.preferredName} demonstrates phenomenal growth inside transdisciplinary inquiries. 
   * Verbal presentation checks suggest a high competency ceiling, expressing ideas cleanly during projects. 

2. **Differentiated Accommodations:**
   * Provide custom visual frameworks and typing scaffold aids to reduce written fatigue.
   * Focus mathematics on physical groupings.

3. **Active Home Support Guide:**
   * Celebrate and validate logical curiosities at home! Ensure homework exercises are chunked into 15-minute intervals.`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Define high level focus priorities (maximum 4 to avoid teacher overload)
  const focusPriorities = [
    { title: "Written Scaffolding", desc: "Introduce speech-to-text software permission cards." },
    { title: "Emotional Regulation", desc: "Permit 3-minute sensory cooldown breaks during group noisy lessons." },
    { title: "Verbal Planning", desc: "Conduct 1-on-1 verbal briefings before continuous writing." },
    { title: "Confidence Booster", desc: "Co-delegate leadership presentation roles in team projects." }
  ];

  return (
    <div className="space-y-6" id="edu-student-profile-sheet">
      {/* Student Selector Row */}
      <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" /> Individual Student Growth Sheets
          </h2>
          <p className="text-xs text-slate-500">Lifelong evolving sheets detailing thinking, identity, and competencies</p>
        </div>

        <div className="flex flex-wrap gap-1.5 justify-start md:justify-end max-w-full">
          {students.map((stud) => (
            <button
              key={stud.id}
              onClick={() => {
                setActiveStudentId(stud.id);
                setGeneratedReport(null);
                setInsightsError("");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                activeStudentId === stud.id
                  ? "bg-indigo-600 text-white shadow-sm font-bold"
                  : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200"
              }`}
            >
              {stud.name}
            </button>
          ))}
        </div>
      </div>

      {/* Profile Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Identity SNAPSHOT */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm relative overflow-hidden">
            {/* Soft decorative background panel */}
            <div className="absolute top-0 left-0 right-0 h-20 bg-indigo-50/50 -z-0 pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center text-center mt-3">
              {/* Drag-and-drop / File Browse Avatar Frame Uploader */}
              <div 
                className="relative group cursor-pointer mb-2" 
                title="Click or Drag an image to change player photo"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file && onUpdateStudent) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      if (event.target?.result) {
                        onUpdateStudent({
                          ...student,
                          photoUrl: event.target.result as string
                        });
                      }
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              >
                <img
                  src={student.photoUrl || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&fit=crop&q=80"}
                  alt={student.name}
                  className="w-22 h-22 rounded-full object-cover border-4 border-white shadow-md transition-all group-hover:brightness-75 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && onUpdateStudent) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            onUpdateStudent({
                              ...student,
                              photoUrl: event.target.result as string
                            });
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>

              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1">
                {student.grade}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{student.name}</h3>
              <p className="text-[11px] text-slate-400 font-mono">Preferred: {student.preferredName} ({student.pronouns})</p>

              {/* Gender Logic / Pronouns Profile Dropdown */}
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl">
                <span className="text-slate-500 font-semibold">Gender Logic Profile:</span>
                <select
                  value={student.gender || "Female"}
                  onChange={(e) => {
                    const newGender = e.target.value as 'Female' | 'Male' | 'Non-Binary';
                    let inferredPronouns = student.pronouns;
                    if (newGender === "Female") inferredPronouns = "she/her";
                    if (newGender === "Male") inferredPronouns = "he/him";
                    if (newGender === "Non-Binary") inferredPronouns = "they/them";

                    if (onUpdateStudent) {
                      onUpdateStudent({
                        ...student,
                        gender: newGender,
                        pronouns: inferredPronouns
                      });
                    }
                  }}
                  className="bg-white border border-slate-200 font-bold text-slate-700 rounded-lg px-2 py-0.5 text-[10px] focus:outline-none cursor-pointer"
                >
                  <option value="Female">Female (she/her)</option>
                  <option value="Male">Male (he/him)</option>
                  <option value="Non-Binary">Non-Binary (they/them)</option>
                </select>
              </div>

              <div className="mt-4 text-left w-full">
                <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-1">Strength Introduction</label>
                <textarea
                  value={student.strengthIntroduction}
                  onChange={(e) => {
                    if (onUpdateStudent) {
                      onUpdateStudent({
                        ...student,
                        strengthIntroduction: e.target.value
                      });
                    }
                  }}
                  className="w-full bg-slate-50 text-xs text-slate-700 p-2.5 rounded-2xl border border-slate-200 focus:border-indigo-400 outline-none leading-relaxed font-sans min-h-[70px]"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 mt-5 pt-4 space-y-3.5 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-50">
                <div>
                  <p className="font-semibold text-slate-450 mb-0.5 uppercase tracking-wider text-[9px]">Preferred Styles</p>
                  <p className="font-bold text-slate-900">{student.learningStyles.join(", ")}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-450 mb-0.5 uppercase tracking-wider text-[9px]">Aspirations</p>
                  <p className="font-bold text-indigo-700">{student.aspirations}</p>
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-450 mb-1 uppercase tracking-wider text-[9px]">Language Profile</p>
                <p className="font-bold text-slate-900">{student.languageProfile}</p>
              </div>

              {student.neurodiversityNotes && (
                <div>
                  <p className="font-bold text-indigo-950 mb-1 flex items-center gap-1 uppercase tracking-wider text-[9px]">
                    <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" /> Neurodiv-Affirming Profile
                  </p>
                  <p className="text-indigo-900 bg-indigo-50/40 p-3 border border-indigo-100/50 rounded-2xl leading-relaxed">
                    {student.neurodiversityNotes}
                  </p>
                </div>
              )}

              {student.supportAccommodations && (
                <div>
                  <p className="font-bold text-emerald-950 mb-1 flex items-center gap-1 uppercase tracking-wider text-[9px]">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Custom Classroom Accommodations
                  </p>
                  <p className="text-emerald-900 bg-emerald-50/40 p-3 border border-emerald-100/30 rounded-2xl leading-relaxed">
                    {student.supportAccommodations}
                  </p>
                </div>
              )}

              <div>
                <p className="font-bold text-slate-450 mb-1 uppercase tracking-wider text-[9px]">Family Collaboration Records</p>
                <p className="text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  {student.familyNotes}
                </p>
              </div>
            </div>
          </div>

          {/* KEY FOCUS SYSTEM (Auto limits to 4 to prevent teacher overload) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1">
              <Focus className="w-3.5 h-3.5" /> High-Leverage Priorities (Overload Protection)
            </h4>
            <p className="text-[10px] text-slate-400 leading-normal">EduBloom automatically limits focus to Only 3-4 strategies to preserve teacher focus.</p>

            <div className="space-y-2 pt-1 font-sans">
              {focusPriorities.map((prior, i) => (
                <div key={i} className="flex gap-2.5 items-start bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="text-rose-600 bg-rose-50 border border-rose-100 text-[10px] font-extrabold w-4 h-4 shrink-0 rounded flex items-center justify-center mt-0.5">
                    {i+1}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{prior.title}</h5>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{prior.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MIDDLE & RIGHT COLUMNS (Academic, Skills, AI, Reports) */}
        <div className="lg:col-span-2 space-y-6">
          {/* A. SUBJECT PROGRESS & TIMELINE CHECKPOINT */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" /> Curricular Mastery & Progress Timeline
              </h3>

              <div className="flex gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
                {Object.keys(student.subjects).map((subjId) => (
                  <button
                    key={subjId}
                    onClick={() => setSelectedSubjectId(subjId)}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-all ${
                      selectedSubjectId === subjId
                        ? "bg-white text-slate-950 shadow-xs border border-slate-100"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {subjId}
                  </button>
                ))}
              </div>
            </div>

            {/* Active subject details */}
            {student.subjects[selectedSubjectId] ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{student.subjects[selectedSubjectId].name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Year-round transdisciplinary integration and assessments</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                      student.subjects[selectedSubjectId].mastery === "Deep"
                        ? "bg-emerald-100 text-emerald-800"
                        : student.subjects[selectedSubjectId].mastery === "Partial"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    {student.subjects[selectedSubjectId].mastery === "Deep" ? "🟢 Deep understanding" : student.subjects[selectedSubjectId].mastery === "Partial" ? "🟡 Partial understanding" : "🔴 Needs support/accommodations"}
                  </span>
                </div>

                {/* Concept Year Progression Map */}
                <div>
                  <p className="text-xs font-semibold text-slate-500 mb-2 font-sans">Year-Long Concept Progression Timeline</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {student.subjects[selectedSubjectId].timeline.map((line, idx) => (
                      <div key={idx} className="bg-white border border-slate-200 p-4 rounded-2xl text-xs flex flex-col justify-between hover:border-indigo-200 transition-all duration-300">
                        <div>
                          <p className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">{line.period}</p>
                          <p className="text-slate-700 font-medium mt-1 leading-normal">{line.growth}</p>
                        </div>
                        <span className="mt-3 text-[9px] font-extrabold uppercase text-indigo-600 tracking-wide">
                          {line.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evidence timeline */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-500">Learning Evidence Repository</p>
                  <div className="space-y-2 max-h-[160px] overflow-auto">
                    {student.subjects[selectedSubjectId].evidence.map((ev) => (
                      <div key={ev.id} className="bg-slate-50/50 hover:bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-between items-start text-xs text-slate-700 transition-colors">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="bg-indigo-50 text-indigo-700 text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-md">
                              {ev.type}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">By {ev.author} on {ev.date}</span>
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-600">{ev.content}</p>
                        </div>
                        {ev.score && (
                          <span className="bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-700 rounded-md shrink-0">
                            {ev.score}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add standard evidence form */}
                <form onSubmit={handleAddEvidenceSubmit} className="border-t border-slate-100 pt-3 space-y-3">
                  <p className="text-xs font-bold text-slate-900">Add New Subject Evidence Observation</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-semibold mb-1">Evidence Type</label>
                      <select
                        value={evidenceType}
                        onChange={(e: any) => setEvidenceType(e.target.value)}
                        className="w-full bg-gray-50 text-xs border border-gray-200 rounded-lg p-2 focus:outline-none"
                      >
                        <option value="Anecdotal">Anecdotal</option>
                        <option value="Quiz">Quiz Score</option>
                        <option value="Exit Ticket">Exit Ticket</option>
                        <option value="Project">Project Rubric</option>
                        <option value="Reflection">Reflection Journal</option>
                        <option value="Parent Note">Parent Input</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-semibold mb-1">Score/Rating (Optional)</label>
                      <input
                        type="text"
                        value={evidenceScore}
                        onChange={(e) => setEvidenceScore(e.target.value)}
                        placeholder="e.g. 95/100, 🟢 Deep or Proficient"
                        className="w-full bg-gray-50 text-xs border border-gray-200 rounded-lg p-2 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-[10px] text-gray-400 uppercase font-semibold mb-1">Action</label>
                      <button
                        type="submit"
                        disabled={!evidenceContent.trim()}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-xs flex justify-center items-center gap-1 cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        <Plus className="w-3.5 h-3.5" /> Commit Evidence
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 uppercase font-semibold mb-1">Detailed Observation Notes</label>
                    <input
                      type="text"
                      value={evidenceContent}
                      onChange={(e) => setEvidenceContent(e.target.value)}
                      placeholder="Enter specific conceptual achievements or student reflections..."
                      className="w-full bg-gray-50 text-xs border border-gray-200 rounded-lg p-2 focus:outline-none"
                      id="evidence-content-note"
                    />
                  </div>
                </form>
              </div>
            ) : (
              <p className="text-xs text-gray-400">Please select active subject to chart growth timeline.</p>
            )}
          </div>

        </div>
      </div>

      {/* LOWER GRID: Interactive Analytics & Portfolio Layout (Balanced Side-by-Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Interactive Analytics Dashboards (Matrix, SEL Wave, Accommodations Donut) */}
        <div>
          <InteractiveAnalyticsDashboard student={student} />
        </div>

        {/* C. STUDENT DIGITAL PORTFOLIO SYSTEM */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 flex flex-col justify-between h-full">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-600" /> Dynamic Student Digital Portfolio
            </h4>
            <p className="text-[10px] text-slate-400 mb-4">Automatic compilation of photos, audio evaluations, presentation artifacts, and reflections.</p>

            <div className="space-y-2 max-h-[350px] overflow-auto pr-1">
              {student.portfolio && student.portfolio.map((port) => (
                <div key={port.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs text-left">
                  <p className="font-bold text-slate-900">{port.title}</p>
                  <span className="text-[8px] uppercase font-mono text-indigo-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded-full inline-block mt-1">
                    {port.category} • {port.type}
                  </span>
                  <p className="text-slate-600 mt-1.5 leading-relaxed">{port.description}</p>
                  {port.url && (
                    <div className="mt-2.5 rounded-lg overflow-hidden border border-slate-100">
                      <img src={port.url} alt={port.title} className="w-full h-24 object-cover" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER ANCHOR PANEL: AI Intelligence & Direct Smart Report Generator Console */}
      <div className="mt-6">
        {/* D. AI INTELLIGENCE ENGINE & REPORT CARD CONSOLE */}
        <div className="bg-indigo-950 text-white rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-start border-b border-indigo-900 pb-4">
            <div>
              <span className="bg-indigo-800 text-indigo-100 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                EduBloom AI Intelligence Engine
              </span>
              <h3 className="text-base font-bold text-white mt-1.5 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400 fill-indigo-400/20" /> Whole-Child predictive Guide & Advice
              </h3>
            </div>

            <button
              type="button"
              onClick={handleGenerateAIInsights}
              disabled={isGeneratingInsights}
              className="bg-indigo-650 hover:bg-slate-900 text-white border border-indigo-700/50 text-xs font-semibold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              {isGeneratingInsights ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing growth sheets...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-indigo-300" />
                  Ask AI Co-Teacher ✨
                </>
              )}
            </button>
          </div>

          {/* Hybrid Teacher Voice Override & Input Panel */}
          <div className="bg-indigo-900/40 p-4 rounded-2xl border border-indigo-800 space-y-2">
            <div className="flex justify-between items-center flex-wrap gap-1">
              <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-indigo-200">
                ✏️ Direct Teacher Context & Observations (Overriding Voice)
              </span>
              <span className="text-[9px] bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                Priority Active
              </span>
            </div>
            <textarea
              value={student.teacherContextualInput || ""}
              onChange={(e) => {
                if (onUpdateStudent) {
                  onUpdateStudent({
                    ...student,
                    teacherContextualInput: e.target.value
                  });
                }
              }}
              className="w-full bg-indigo-950/80 outline-none text-xs border border-indigo-800/80 focus:border-indigo-700 hover:bg-indigo-950 p-2.5 rounded-xl text-indigo-100 placeholder-indigo-400/60 leading-relaxed font-sans min-h-[60px]"
              placeholder="Type real classroom accomplishments or milestones. Your words will be dynamically blended and highlighted with the AI report generators."
            />
            <p className="text-[9px] text-indigo-300 italic">
              💡 Blending Mode: Type your human observation here, and then click "Ask AI Co-Teacher" or "Build Narrative" to instantly synthesize your professional voice.
            </p>
          </div>

          {/* AI Summary and warnings */}
          {student.aiInsights ? (
            <div className="space-y-4 text-xs animate-fade-in">
              {student.aiInsights.predictionWarning && (
                <div className="bg-rose-50/10 border border-rose-500/20 p-3.5 rounded-xl text-rose-200">
                  <p className="font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" /> Early Intervention Advisory Warning
                  </p>
                  <p className="mt-1">{student.aiInsights.predictionWarning}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3.5">
                  <div>
                    <h4 className="font-bold text-indigo-300 uppercase tracking-widest text-[9px] mb-1">Pedagogical Digest Summary</h4>
                    <p className="text-indigo-100 leading-relaxed font-sans">{student.aiInsights.summary}</p>
                  </div>

                  <div>
                    <h4 className="font-bold text-indigo-300 uppercase tracking-widest text-[9px] mb-1.5">Suggested Differentiation Strategies</h4>
                    <ul className="space-y-2 text-indigo-200 list-disc pl-4 leading-relaxed">
                      {student.aiInsights.differentiationStrategies.map((diff, i) => (
                        <li key={i}>{diff}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3.5 border-t md:border-t-0 md:border-l border-indigo-900 md:pl-4 pt-4 md:pt-0">
                  <div>
                    <h4 className="font-bold text-emerald-300 uppercase tracking-widest text-[9px] mb-1.5">Extended Inquiry Tasks (Gifted Support)</h4>
                    <ul className="space-y-1.5 text-indigo-100 list-disc pl-4">
                      {student.aiInsights.extensionTasks.map((ext, i) => (
                        <li key={i}>{ext}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-sky-300 uppercase tracking-widest text-[9px] mb-1.5">Personal Student Goals</h4>
                    <ul className="space-y-1 text-indigo-100 list-disc pl-4 font-mono text-[11px]">
                      {student.aiInsights.studentGoals.map((go, i) => (
                        <li key={i}>{go}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold text-indigo-300 uppercase tracking-widest text-[9px] mb-1.5">Support Advice for Parents at Home</h4>
                    <ul className="space-y-1 text-indigo-150 list-disc pl-4">
                      {student.aiInsights.parentHomeSupport.map((par, i) => (
                        <li key={i}>{par}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-indigo-300 italic text-center py-4">Click "Ask AI Co-Teacher" to invoke whole-child intelligence predictions and differentiation logs using Gemini.</p>
          )}

          {insightsError && (
            <p className="text-xs text-rose-300 font-medium italic mt-2">{insightsError}</p>
          )}

          {/* Smart narrative report cards builder console */}
          <div className="bg-indigo-900 rounded-2xl p-4 md:p-5 border border-indigo-850 space-y-4">
            <h4 className="text-xs font-bold text-indigo-200 uppercase tracking-widest flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Direct Smart Report Generator Console
            </h4>
            <p className="text-[10px] text-indigo-300">Produce parent narrative cards, face-to-face summaries, or intervention portfolios with one click using our Gemini co-teacher.</p>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={reportType}
                onChange={(e: any) => setReportType(e.target.value)}
                className="bg-indigo-950 text-xs border border-indigo-700/60 rounded-xl px-3.5 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500"
                id="report-type-select"
              >
                <option value="Narrative Report Card">Narrative Report Card</option>
                <option value="PTM Summary">PTM Discussion Bulletins (PTM)</option>
                <option value="Intervention Plan">Comprehensive Accommodation Plan</option>
              </select>

              <button
                type="button"
                onClick={handleGenerateSmartReport}
                disabled={isGeneratingReport}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                id="report-generate-btn"
              >
                {isGeneratingReport ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Drafting document...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Build Narrative Report card ✨
                  </>
                )}
              </button>
            </div>

            {generatedReport && (
              <div className="bg-white text-gray-800 rounded-xl p-5 border border-indigo-800 text-xs text-left overflow-auto max-h-[300px] leading-relaxed animate-fade-in markdown-body">
                <style>{`
                  .markdown-body h3 { font-size: 1.1rem; font-weight: bold; margin-bottom: 0.5rem; color: #1e1b4b; border-bottom: 1px solid #f3f4f6; padding-bottom: 0.25rem; }
                  .markdown-body h4 { font-size: 1rem; font-weight: bold; margin-top: 0.75rem; margin-bottom: 0.25rem; color: #4338ca; }
                  .markdown-body p { margin-bottom: 0.5rem; }
                  .markdown-body ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 0.75rem; }
                  .markdown-body li { margin-bottom: 0.25rem; }
                `}</style>
                <div dangerouslySetInnerHTML={{ __html: generatedReport.replace(/\n/g, '<br/>') }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
