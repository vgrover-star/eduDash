/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Student,
  PendingAssessment,
  ParentCommunicationLog,
  UnitProgress,
  AIInsights
} from "./types";
import {
  initialStudents,
  initialPendingAssessments,
  initialParentLogs,
  initialUnitProgress
} from "./data";
import ClassSnapshot from "./components/ClassSnapshot";
import StudentProfileView from "./components/StudentProfileView";
import VoiceObservationFeed from "./components/VoiceObservationFeed";
import ParentPortalView from "./components/ParentPortalView";
import LeadershipDashboardView from "./components/LeadershipDashboardView";
import {
  Sparkles,
  Users,
  Mic,
  Calendar,
  Heart,
  Home,
  UserCheck,
  Shield,
  HelpCircle,
  FileText,
  BookmarkCheck,
  MessageSquare,
  Activity
} from "lucide-react";

export default function App() {
  // Navigation & Role State
  const [activeTab, setActiveTab] = useState<'Teacher' | 'Profiles' | 'VoiceFeed' | 'ParentPortal' | 'Leadership'>('Teacher');
  const [selectedStudentId, setSelectedStudentId] = useState<string>("a-1");

  // Main Live Application State
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem("edubloom_students");
    return saved ? JSON.parse(saved) : initialStudents;
  });
  const [pendingAssessments, setPendingAssessments] = useState<PendingAssessment[]>(() => {
    const saved = localStorage.getItem("edubloom_pending_assessments");
    return saved ? JSON.parse(saved) : initialPendingAssessments;
  });
  const [parentLogs, setParentLogs] = useState<ParentCommunicationLog[]>(() => {
    const saved = localStorage.getItem("edubloom_parent_logs");
    return saved ? JSON.parse(saved) : initialParentLogs;
  });
  const [units, setUnits] = useState<UnitProgress[]>(() => {
    const saved = localStorage.getItem("edubloom_units");
    return saved ? JSON.parse(saved) : initialUnitProgress;
  });

  // Automatically save to localStorage on any state changes
  React.useEffect(() => {
    localStorage.setItem("edubloom_students", JSON.stringify(students));
  }, [students]);

  React.useEffect(() => {
    localStorage.setItem("edubloom_pending_assessments", JSON.stringify(pendingAssessments));
  }, [pendingAssessments]);

  React.useEffect(() => {
    localStorage.setItem("edubloom_parent_logs", JSON.stringify(parentLogs));
  }, [parentLogs]);

  React.useEffect(() => {
    localStorage.setItem("edubloom_units", JSON.stringify(units));
  }, [units]);

  // Core callback: Add conceptual learning evidence to a student profile subject
  const handleAddEvidence = (
    studentId: string,
    subjectId: string,
    evidenceData: {
      type: 'Quiz' | 'Anecdotal' | 'Project' | 'Reflection' | 'Exit Ticket' | 'Parent Note' | 'Photo' | 'Audio Reflection';
      content: string;
      score?: string;
    }
  ) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;

        const subject = student.subjects[subjectId] || {
          name: subjectId,
          mastery: "Partial",
          evidence: [],
          timeline: []
        };

        const newEvidenceEntry = {
          id: `e-new-${Date.now()}`,
          type: evidenceData.type,
          content: evidenceData.content,
          score: evidenceData.score,
          date: new Date().toISOString().split("T")[0],
          author: "Mr. Thomas"
        };

        // Determine new mastery rating if scores or observations indicates it
        let newMastery = subject.mastery;
        const noteLower = evidenceData.content.toLowerCase();
        if (evidenceData.score?.includes("🟢") || noteLower.includes("deep") || noteLower.includes("exceed") || noteLower.includes("outstanding") || evidenceData.score === "99/100") {
          newMastery = "Deep";
        } else if (evidenceData.score?.includes("🔴") || noteLower.includes("struggle") || noteLower.includes("anxious") || noteLower.includes("needs help") || noteLower.includes("fatigue")) {
          newMastery = "Support";
        } else if (evidenceData.score?.includes("🟡") || noteLower.includes("partial") || noteLower.includes("developing")) {
          newMastery = "Partial";
        }

        const updatedSubject = {
          ...subject,
          mastery: newMastery,
          evidence: [newEvidenceEntry, ...subject.evidence],
          timeline: [
            ...subject.timeline,
            {
              period: `${new Date().toLocaleString("en-US", { month: "short" })} Update`,
              growth: `Recorded ${evidenceData.type} showing ${newMastery} understanding progression.`,
              level: newMastery === "Deep" ? "Mastered" : "Developing" as 'Beginning' | 'Developing' | 'Mastered'
            }
          ]
        };

        return {
          ...student,
          subjects: {
            ...student.subjects,
            [subjectId]: updatedSubject
          }
        };
      })
    );
  };

  // Add SEL History record dynamically when voice note categorizes to SEL
  const handleAddSELHistory = (
    studentId: string,
    item: {
      mood: string;
      engagement: number;
      regulation: number;
      peerRel: number;
      note: string;
    }
  ) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;

        const newSelItem = {
          date: new Date().toISOString().split("T")[0],
          ...item
        };

        return {
          ...student,
          selHistory: [newSelItem, ...student.selHistory],
          wellbeingIndicators: {
            ...student.wellbeingIndicators,
            emotionalRegulation: Math.min(5, Math.max(1, item.regulation)),
            peerRelationships: Math.min(5, Math.max(1, item.peerRel))
          }
        };
      })
    );
  };

  // Update student AI insights from API responses
  const handleRefreshStudentAI = (studentId: string, aiResult: AIInsights) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        return {
          ...student,
          aiInsights: aiResult
        };
      })
    );
  };

  // Live student property updating (gender, photo, comments)
  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((student) => (student.id === updatedStudent.id ? updatedStudent : student))
    );
  };

  // Live Unit of Inquiry updating (central ideas, coverage, status)
  const handleUpdateUnit = (updatedUnit: UnitProgress) => {
    setUnits((prev) =>
      prev.map((u) => (u.id === updatedUnit.id ? updatedUnit : u))
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* Primary Top Header Navigation & Identity */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Vision Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md font-semibold font-display">
              🌱
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">EduBlooming Visionaries</h1>
                <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                  Nexus v2.5
                </span>
              </div>
              <p className="text-xs text-slate-500">Student Success Intelligence &amp; Whole-Child Growth Ecosystem</p>
            </div>
          </div>

          {/* Central Module Tabs switch */}
          <nav className="flex flex-wrap items-center gap-1.5 bg-slate-100/85 p-1.5 rounded-2xl border border-slate-200/50">
            {[
              { id: 'Teacher', label: 'Dashboard', icon: Home },
              { id: 'Profiles', label: 'Student Sheets', icon: UserCheck },
              { id: 'VoiceFeed', label: 'Observation AI', icon: Mic },
              { id: 'ParentPortal', label: 'Parent Portal', icon: Heart },
              { id: 'Leadership', label: 'Leadership Tracker', icon: Shield }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    if (tab.id === 'Profiles' && !selectedStudentId) {
                      setSelectedStudentId(students[0]?.id || "");
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    activeTab === tab.id
                      ? "bg-white text-slate-900 shadow-sm font-bold border border-slate-200/60"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  id={`nav-link-${tab.id.toLowerCase()}`}
                >
                  <Icon className={`w-3.5 h-3.5 ${activeTab === tab.id ? "text-emerald-500" : "text-slate-400"}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Container Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Render active interface based on toggle roles */}
        {activeTab === 'Teacher' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 text-white p-8 rounded-3xl relative overflow-hidden shadow-sm">
              <div className="absolute right-0 bottom-0 top-0 opacity-15 flex items-center pr-10 pointer-events-none">
                <Sparkles className="w-64 h-64 text-indigo-400 animate-pulse" />
              </div>
              <div className="relative z-10 max-w-xl">
                <span className="bg-indigo-700/60 border border-indigo-500/30 text-indigo-100 text-[10px] uppercase font-bold px-2.5 py-1 rounded-xl">
                  Whole-Child Education Ecosystem 🌸
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold mt-3 leading-snug tracking-tight font-display text-white">
                  Notice, nurture, and help every child bloom.
                </h1>
                <p className="text-xs text-indigo-100/90 mt-2 leading-relaxed">
                  EduBlooming Visionaries continuously tracks, maps, and visualizes conceptual subjects, co-curricular passions, 21st century skill radars, and daily mental wellbeing logs to provide a warm, inclusive portrait of human potential.
                </p>
                <div className="mt-4 flex gap-3 text-[11px] font-mono text-indigo-250">
                  <span className="flex items-center gap-1"><Activity className="w-3.5 h-3.5 text-emerald-400" /> Real-time active mapping • Individualized dashboards</span>
                </div>
              </div>
            </div>

            <ClassSnapshot
              students={students}
              pendingAssessments={pendingAssessments}
              parentLogs={parentLogs}
              units={units}
              onSelectStudent={(id) => {
                setSelectedStudentId(id);
                setActiveTab('Profiles');
              }}
              onSelectTab={setActiveTab}
              onUpdateUnit={handleUpdateUnit}
              onUpdatePendingAssessment={(updatedPa) => {
                setPendingAssessments(prev => prev.map(pa => pa.id === updatedPa.id ? updatedPa : pa));
              }}
              onUpdateParentLog={(updatedLog) => {
                setParentLogs(prev => prev.map(log => log.id === updatedLog.id ? updatedLog : log));
              }}
            />
          </div>
        )}

        {activeTab === 'Profiles' && (
          <StudentProfileView
            students={students}
            defaultStudentId={selectedStudentId}
            onAddEvidence={handleAddEvidence}
            onRefreshStudentAI={handleRefreshStudentAI}
            onUpdateStudent={handleUpdateStudent}
          />
        )}

        {activeTab === 'VoiceFeed' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Intelligent Dictation Hub</h2>
              <p className="text-xs text-slate-500 mt-1">
                Speak or type natural notes directly as you notice behaviors. EduBloom automatically maps observations to exact subject levels, skills, or developmental parameters using our server-side co-teacher logic.
              </p>
            </div>
            
            <VoiceObservationFeed
              students={students}
              onAddEvidence={handleAddEvidence}
              onAddSELHistory={handleAddSELHistory}
            />
          </div>
        )}

        {activeTab === 'ParentPortal' && (
          <ParentPortalView students={students} />
        )}

        {activeTab === 'Leadership' && (
          <LeadershipDashboardView
            students={students}
            units={units}
            parentLogs={parentLogs}
            onUpdateStudent={handleUpdateStudent}
          />
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 EduBlooming Visionaries — Whole Child Success Intelligence and 21st Century Skills Tracking.</p>
          <p className="mt-1 font-mono text-[9px] text-slate-300 font-bold">IB IPYP Framework Integration • Gender Pronoun-Accurate Analytics Engine • Bento Grid Layout Pattern</p>
        </div>
      </footer>
    </div>
  );
}
