/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student, PendingAssessment, ParentCommunicationLog, UnitProgress } from "../types";
import {
  TrendingUp,
  AlertCircle,
  Award,
  Calendar,
  Layers,
  Sparkles,
  Users,
  MessageSquare,
  BookmarkCheck,
  Heart,
  ChevronRight,
  UserCheck
} from "lucide-react";

interface ClassSnapshotProps {
  students: Student[];
  pendingAssessments: PendingAssessment[];
  parentLogs: ParentCommunicationLog[];
  units: UnitProgress[];
  onSelectStudent: (studentId: string) => void;
  onSelectTab: (tabId: 'Teacher' | 'Profiles' | 'VoiceFeed' | 'ParentPortal' | 'Leadership') => void;
  onUpdateUnit?: (unit: UnitProgress) => void;
  onUpdatePendingAssessment?: (pa: PendingAssessment) => void;
  onUpdateParentLog?: (log: ParentCommunicationLog) => void;
}

export default function ClassSnapshot({
  students,
  pendingAssessments,
  parentLogs,
  units,
  onSelectStudent,
  onSelectTab,
  onUpdateUnit,
  onUpdatePendingAssessment,
  onUpdateParentLog
}: ClassSnapshotProps) {
  // Unit of Inquiry manual inline editing state
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedCentralIdea, setEditedCentralIdea] = useState("");
  const [editedLines, setEditedLines] = useState("");
  const [editedStatus, setEditedStatus] = useState<'Planning' | 'Underway' | 'Completed'>('Planning');
  const [editedCoverage, setEditedCoverage] = useState(0);

  // Extract summary stats
  const totalStudents = students.length;

  // Find students needing attention based on red (needs support) or low emotional indicators
  const studentsNeedingAttention = students.filter(s => {
    const hasRedSubject = Object.values(s.subjects).some(sub => sub.mastery === "Support");
    const hasLowSEL = s.wellbeingIndicators.emotionalRegulation <= 3 || s.wellbeingIndicators.belonging <= 3;
    return hasRedSubject || hasLowSEL;
  });

  // Dynamic Weekly suggestions based on class data
  const weeklyFocusSuggestions = [
    { priority: "Spelling Scaffolding", action: "Equip Aarav and other writing fatigued students with Google transcription extensions during ancient civilizations drafts." },
    { priority: "Visual Math Adaptations", action: "Translate algebraic or abstract division sheets into physical tiles and colorful grid layouts for Riya during fractions." },
    { priority: "Sensory & Quiet Pod Breaks", action: "Assure Kabir and other overstimulation-prone students have designated quiet hours and ear-defenders prepared for upcoming school ceremony assemblies." }
  ];

  // Quick stats calculations for skill heatmap averages
  const competenceAverages = [
    { skill: "Collaboration", levels: { Novice: 0, Emerging: 0, Developing: 1, Proficient: 1, Advanced: 1 } },
    { skill: "Critical Thinking", levels: { Novice: 0, Emerging: 0, Developing: 0, Proficient: 2, Advanced: 1 } },
    { skill: "Communication", levels: { Novice: 0, Emerging: 1, Developing: 1, Proficient: 1, Advanced: 0 } },
    { skill: "Self-Management", levels: { Novice: 0, Emerging: 1, Developing: 1, Proficient: 1, Advanced: 0 } }
  ];

  return (
    <div className="space-y-6" id="edu-class-snapshot-panel">
      {/* Visual Header snapshot grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Class Cohort</p>
            <h3 className="text-lg font-bold text-slate-900">{totalStudents} Active Learners</h3>
            <p className="text-[10px] text-indigo-600 font-medium">Grade 4B transdisciplinary</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Heart className="w-5 h-5 text-rose-500 fill-current" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Class Wellbeing Index</p>
            <h3 className="text-lg font-bold text-slate-900">4.1 / 5.0</h3>
            <p className="text-[10px] text-emerald-600 font-medium">● Strong social belonging</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl">
            <BookmarkCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active UDL Inquiries</p>
            <h3 className="text-lg font-bold text-slate-900">2 In Progress</h3>
            <p className="text-[10px] text-slate-500">1 Planning Coverage</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Intervention Monitoring</p>
            <h3 className="text-lg font-bold text-slate-900">{studentsNeedingAttention.length} Accommodations</h3>
            <p className="text-[10px] text-amber-600 font-medium">Early scaffolding aligned</p>
          </div>
        </div>
      </div>

      {/* Main split sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Students Needing Attention, Celebrations & Weekly Focus */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 🚨 STUDENTS NEEDING ATTENTION (AI Highlighted support) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-3">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></span>
              Support & Accommodation Alerts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentsNeedingAttention.map((stud) => (
                <div key={stud.id} className="border border-rose-100 bg-rose-50/20 p-4 rounded-2xl flex items-start gap-3.5 hover:bg-rose-50/40 transition-colors">
                  <img
                    src={stud.photoUrl}
                    alt={stud.name}
                    className="w-10 h-10 rounded-full object-cover border border-rose-200 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex justify-between items-center group">
                      <h4
                        onClick={() => {
                          onSelectStudent(stud.id);
                          onSelectTab('Profiles');
                        }}
                        className="text-xs font-bold text-slate-900 cursor-pointer hover:underline flex items-center gap-1"
                      >
                        {stud.name} <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform text-slate-400" />
                      </h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Accommodations: {stud.learningStyles.join(", ")}</p>
                    <p className="text-[11px] text-rose-800 pt-1 leading-normal italic">
                      {stud.aiInsights?.predictionWarning || "Active cognitive, sensory, or spelling assistance accommodations recorded."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ⭐️ CELEBRATION ZONE (Growth Wins) */}
          <div className="bg-indigo-600 text-white rounded-3xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 opacity-15 flex items-center pr-6 pointer-events-none">
              <Award className="w-24 h-24 text-white" />
            </div>
            <div className="relative z-10 space-y-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-yellow-300 fill-yellow-300/20" /> Celebration Zone & Growth Wins
              </h3>
              <p className="text-xs text-indigo-100 leading-relaxed">
                Recent learner agency, creative inquiries, and peer collaboration milestones across Grade 4B:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="bg-indigo-700/60 p-3.5 rounded-2xl border border-indigo-550 text-xs">
                  <span className="font-bold text-yellow-300">Aarav Mehta</span>
                  <p className="text-indigo-100 mt-0.5 leading-relaxed">Built an exceptional aqueduct clay model, presenting conceptual ancient water distribution verbally to Grade 5 visitors.</p>
                </div>
                <div className="bg-indigo-700/60 p-3.5 rounded-2xl border border-indigo-550 text-xs">
                  <span className="font-bold text-yellow-300">Riya Sen</span>
                  <p className="text-indigo-100 mt-0.5 leading-relaxed font-sans">Watercolor plants illustration featured in school gardens plate, demonstrating beautiful attention to cellular mechanics.</p>
                </div>
              </div>
            </div>
          </div>

          {/* 🎯 WEEKLY FOCUS SUGGESTIONS */}
          <div className="bg-emerald-900 text-white rounded-3xl p-6 shadow-xl space-y-4">
            <div>
              <span className="bg-emerald-400 text-emerald-950 text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full">
                AI CO-TEACHER ANALYTICS
              </span>
              <h3 className="text-sm font-bold text-white mt-1.5 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400 fill-emerald-400/20" /> Weekly Classroom Teaching Priorities
              </h3>
              <p className="text-xs text-emerald-100/80 mt-0.5">EduBloom parsed continuous observations to suggest high-leverage steps for this week:</p>
            </div>

            <div className="space-y-3 pt-1">
              {weeklyFocusSuggestions.map((sug, i) => (
                <div key={i} className="bg-white/10 p-4 rounded-2xl border border-white/5 flex gap-3 text-xs leading-relaxed">
                  <span className="text-emerald-400 font-extrabold text-sm shrink-0">0{i+1}</span>
                  <div>
                    <h4 className="font-bold text-emerald-250">{sug.priority}</h4>
                    <p className="text-emerald-100/90 mt-0.5 leading-relaxed">{sug.action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 📊 SKILL HEATMAP */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-600" /> Class-Wide 21st Century Skills Heatmap
            </h3>
            <p className="text-xs text-slate-500 mb-4">Class-aggregated metrics across cognitive and social-emotional skills levels.</p>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px]">Skill Area</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">🌱 Novice</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">🌿 Emerging</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">🌳 Dev</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">⭐ Prof</th>
                    <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">🚀 Adv</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {competenceAverages.map((cmp) => (
                    <tr key={cmp.skill} className="hover:bg-slate-50/50">
                      <td className="py-3 font-semibold text-slate-900">{cmp.skill}</td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${cmp.levels.Novice ? "bg-amber-100 text-amber-800" : "text-slate-300"}`}>{cmp.levels.Novice}</span>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${cmp.levels.Emerging ? "bg-amber-100 text-amber-800" : "text-slate-300"}`}>{cmp.levels.Emerging}</span>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${cmp.levels.Developing ? "bg-indigo-100 text-indigo-800" : "text-slate-300"}`}>{cmp.levels.Developing}</span>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${cmp.levels.Proficient ? "bg-emerald-100 text-emerald-800" : "text-slate-300"}`}>{cmp.levels.Proficient}</span>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-md font-bold ${cmp.levels.Advanced ? "bg-emerald-200 text-emerald-900" : "text-slate-300"}`}>{cmp.levels.Advanced}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column - Pending Assessments, Units Progress & Communications Tracker */}
        <div className="space-y-6">
          
          {/* 📝 PENDING ASSESSMENTS */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
              <BookmarkCheck className="w-4 h-4 text-indigo-600" /> Pending Assessments ({pendingAssessments.length})
            </h3>
            <p className="text-[10px] text-slate-400">Concept rubrics and student reflections awaiting co-teacher approval.</p>

            <div className="space-y-4 pt-1">
              {pendingAssessments.map((pa) => (
                <div key={pa.id} className="bg-slate-50/75 rounded-2xl p-4 border border-slate-150 text-xs space-y-2 text-left">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-extrabold text-slate-900">{pa.studentName}</span>
                    <input
                      type="text"
                      value={pa.subject}
                      onChange={(e) => {
                        if (onUpdatePendingAssessment) {
                          onUpdatePendingAssessment({
                            ...pa,
                            subject: e.target.value
                          });
                        }
                      }}
                      className="bg-white text-[10px] text-indigo-705 font-bold px-1.5 py-0.5 rounded border border-slate-205 text-right outline-none w-24"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">Task Title</label>
                    <input
                      type="text"
                      value={pa.taskTitle || ""}
                      onChange={(e) => {
                        if (onUpdatePendingAssessment) {
                          onUpdatePendingAssessment({
                            ...pa,
                            taskTitle: e.target.value
                          });
                        }
                      }}
                      className="w-full bg-white text-xs px-2 py-1 rounded-lg border border-slate-200 text-slate-800 font-semibold outline-none focus:border-indigo-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">Draft Refinement Preview</label>
                    <textarea
                      value={pa.previewText || ""}
                      onChange={(e) => {
                        if (onUpdatePendingAssessment) {
                          onUpdatePendingAssessment({
                            ...pa,
                            previewText: e.target.value
                          });
                        }
                      }}
                      className="w-full bg-white text-[10px] px-2 py-1 rounded-lg border border-slate-200 text-slate-600 outline-none focus:border-indigo-400 min-h-[35px] leading-normal"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 📚 UNIT PROGRESS TIMELINE */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" /> Unit of Inquiry coverage (PYP/IB)
              </h3>
            </div>
            <p className="text-[10px] text-slate-450 leading-normal">Manually customize units, Central Ideas, and inquiry milestones below.</p>

            <div className="space-y-4 pt-1">
              {units.map((unit) => {
                const isEditing = editingUnitId === unit.id;
                return (
                  <div key={unit.id} className="bg-slate-50/50 hover:bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3 transition-all">
                    {isEditing ? (
                      <div className="space-y-3 text-xs">
                        <p className="font-bold text-slate-800 text-[11px] mb-1">Edit Unit of Inquiry</p>
                        
                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Unit Title</label>
                          <input 
                            type="text" 
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Status</label>
                            <select 
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                              value={editedStatus}
                              onChange={(e) => setEditedStatus(e.target.value as any)}
                            >
                              <option value="Planning">Planning</option>
                              <option value="Underway">Underway</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Coverage (%)</label>
                            <input 
                              type="number" 
                              min="0"
                              max="100"
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
                              value={editedCoverage}
                              onChange={(e) => setEditedCoverage(parseInt(e.target.value) || 0)}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Central Idea</label>
                          <textarea 
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs min-h-[50px] text-slate-900"
                            value={editedCentralIdea}
                            onChange={(e) => setEditedCentralIdea(e.target.value)}
                            placeholder="e.g. Biological ecosystems contain interdependent relationships..."
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Lines of Inquiry (One per line)</label>
                          <textarea 
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-mono min-h-[60px] text-slate-900"
                            value={editedLines}
                            onChange={(e) => setEditedLines(e.target.value)}
                            placeholder="Interdependence of organisms&#10;Human impacts on flora and fauna"
                          />
                        </div>

                        <div className="flex gap-2 pt-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingUnitId(null)}
                            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg text-[10px] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onUpdateUnit) {
                                onUpdateUnit({
                                  ...unit,
                                  title: editedTitle,
                                  status: editedStatus,
                                  coveragePercentage: editedCoverage,
                                  centralIdea: editedCentralIdea,
                                  linesOfInquiry: editedLines.split('\n').map(l => l.trim()).filter(Boolean)
                                });
                              }
                              setEditingUnitId(null);
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-xs">
                        {/* Header Title with Edit Button */}
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                unit.status === 'Completed' ? "bg-emerald-100 text-emerald-800" :
                                unit.status === 'Underway' ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-600"
                              }`}>
                                {unit.status}
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium font-mono">
                                {unit.duration || "6 Weeks"}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-900 mt-1">{unit.title}</h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingUnitId(unit.id);
                              setEditedTitle(unit.title);
                              setEditedStatus(unit.status);
                              setEditedCoverage(unit.coveragePercentage);
                              setEditedCentralIdea(unit.centralIdea || "");
                              setEditedLines((unit.linesOfInquiry || []).join('\n'));
                            }}
                            className="text-[10px] font-bold text-indigo-600 hover:underline px-1.5 py-0.5 rounded cursor-pointer shrink-0"
                          >
                            Edit
                          </button>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-slate-500 font-bold font-mono">
                            <span>Coverage Progress</span>
                            <span>{unit.coveragePercentage}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${unit.coveragePercentage}%` }}
                              className="bg-emerald-500 h-full rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                            />
                          </div>
                        </div>

                        {/* Central Idea & Inquiry details */}
                        {(unit.centralIdea || (unit.linesOfInquiry && unit.linesOfInquiry.length > 0)) && (
                          <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-2 text-[11px] leading-relaxed select-none">
                            {unit.centralIdea && (
                              <div>
                                <span className="font-extrabold text-[9px] text-indigo-950 uppercase block tracking-wider">Central Idea:</span>
                                <p className="text-slate-600 mt-0.5">{unit.centralIdea}</p>
                              </div>
                            )}

                            {unit.linesOfInquiry && unit.linesOfInquiry.length > 0 && (
                              <div>
                                <span className="font-extrabold text-[9px] text-indigo-950 uppercase block tracking-wider">Lines of Inquiry:</span>
                                <ul className="list-disc pl-3 mt-1 space-y-0.5 text-slate-550">
                                  {unit.linesOfInquiry.map((line, idx) => (
                                    <li key={idx}>{line}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 🔄 PARENT COMMUNICATION TRACKER (Logs) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-indigo-600" /> Parent Communication Tracker ({parentLogs.length})
            </h3>
            <p className="text-[10px] text-slate-400">Logs of child-level conversations around UDL adaptations.</p>

            <div className="space-y-4 pt-1 max-h-[400px] overflow-auto pr-1">
              {parentLogs.map((log) => (
                <div key={log.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0 text-xs text-slate-700 text-left space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-extrabold text-slate-900">{log.studentName}</span>
                    <select
                      value={log.type}
                      onChange={(e) => {
                        if (onUpdateParentLog) {
                          onUpdateParentLog({
                            ...log,
                            type: e.target.value as any
                          });
                        }
                      }}
                      className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.5 rounded outline-none cursor-pointer"
                    >
                      <option value="Email">✉️ Email</option>
                      <option value="In-person">🤝 In-person</option>
                      <option value="Call">📞 Call</option>
                      <option value="Portal Message">💬 Portal Message</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">Focus Parameter</label>
                    <input
                      type="text"
                      value={log.focus}
                      onChange={(e) => {
                        if (onUpdateParentLog) {
                          onUpdateParentLog({
                            ...log,
                            focus: e.target.value
                          });
                        }
                      }}
                      className="w-full bg-white text-xs px-2 py-1 rounded-lg border border-slate-200 text-indigo-950 font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">Summary of Interaction</label>
                    <textarea
                      value={log.summary}
                      onChange={(e) => {
                        if (onUpdateParentLog) {
                          onUpdateParentLog({
                            ...log,
                            summary: e.target.value
                          });
                        }
                      }}
                      className="w-full bg-white text-[10px] px-2 py-1 rounded-lg border border-slate-200 text-slate-600 outline-none focus:border-indigo-400 min-h-[40px] leading-normal"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-0.5">Agreed Active Outcome</label>
                    <input
                      type="text"
                      value={log.outcome}
                      onChange={(e) => {
                        if (onUpdateParentLog) {
                          onUpdateParentLog({
                            ...log,
                            outcome: e.target.value
                          });
                        }
                      }}
                      className="w-full bg-emerald-50 border border-emerald-150 text-[10px] px-2 py-1.5 rounded-lg text-emerald-900 font-semibold outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
