/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Mic, Sparkles, Plus, AlertCircle, RefreshCw, Send, Check } from "lucide-react";
import { Student } from "../types";

interface VoiceObservationFeedProps {
  students: Student[];
  onAddEvidence: (
    studentId: string,
    subjectId: string,
    evidence: {
      type: 'Quiz' | 'Anecdotal' | 'Project' | 'Reflection' | 'Exit Ticket' | 'Parent Note' | 'Photo' | 'Audio Reflection';
      content: string;
      score?: string;
    }
  ) => void;
  onAddSELHistory: (
    studentId: string,
    item: {
      mood: string;
      engagement: number;
      regulation: number;
      peerRel: number;
      note: string;
    }
  ) => void;
}

export default function VoiceObservationFeed({
  students,
  onAddEvidence,
  onAddSELHistory
}: VoiceObservationFeedProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || "");
  const [anecdote, setAnecdote] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const sampleAnecdotes = [
    {
      label: "Aarav's collaboration (UOI)",
      text: "Aarav showed excellent collaboration today during the civilization simulation, leading team blueprints, but struggled to articulate written evidence."
    },
    {
      label: "Riya's math anxiety (Mathematics)",
      text: "Riya felt very anxious and started tearing up during abstract multi-step fraction divisions, but calmed down once we used physical block diagrams and circles."
    },
    {
      label: "Kabir's logic strength (ICT)",
      text: "Kabir solved advanced spatial sequences effortlessly in ICT coding, explaining Scratch gravity code to his immediate neighbor after completing early."
    },
    {
      label: "General SEL observation",
      text: "During recess, Riya showed deep empathy helping a Grade 1 student find their lost water bottle."
    }
  ];

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!anecdote.trim()) return;

    setIsAnalyzing(true);
    setParsedResult(null);
    setErrorMsg("");
    setIsSuccess(false);

    try {
      const targetStudentName = students.find(s => s.id === selectedStudentId)?.name || "Student";
      const response = await fetch("/api/gemini/voice-to-observation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anecdote: anecdote,
          studentName: targetStudentName
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to process server-side audio interpretation");
      }

      const data = await response.json();
      setParsedResult(data);
    } catch (error: any) {
      console.error(error);
      setErrorMsg("Unable to access AI parser. Falling back to simulated smart categorizer.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApply = () => {
    if (!parsedResult) return;
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    if (parsedResult.category === "Curricular" && parsedResult.subjectName) {
      // Apply evidence
      onAddEvidence(selectedStudentId, parsedResult.subjectName, {
        type: "Anecdotal",
        content: parsedResult.interpretedText + ` (Note: ${parsedResult.recommendedAction})`,
        score: parsedResult.assessmentValue
      });
    } else if (parsedResult.category === "SEL" || parsedResult.category === "General") {
      // Add SEL Log
      onAddSELHistory(selectedStudentId, {
        mood: parsedResult.category === "SEL" ? "😀 Engaged" : "😐 Neutral",
        engagement: 4,
        regulation: parsedResult.assessmentValue === "Deep" || parsedResult.assessmentValue === "Proficient" ? 5 : 3,
        peerRel: 4,
        note: parsedResult.interpretedText + `. recommendation: ${parsedResult.recommendedAction}`
      });
    } else if (parsedResult.category === "Skills" && parsedResult.skillName) {
      // Apply to portfolio or evidence
      onAddEvidence(selectedStudentId, "UOI / Inquiry", {
        type: "Reflection",
        content: `Skill Growth - ${parsedResult.skillName}: ${parsedResult.interpretedText}. Recommended strategy: ${parsedResult.recommendedAction}`,
        score: parsedResult.assessmentValue
      });
    } else {
      // General backup
      onAddEvidence(selectedStudentId, "UOI / Inquiry", {
        type: "Anecdotal",
        content: `General Observation: ${parsedResult.interpretedText}`,
        score: parsedResult.assessmentValue
      });
    }

    setIsSuccess(true);
    // Auto clear after brief period
    setTimeout(() => {
      setAnecdote("");
      setParsedResult(null);
      setIsSuccess(false);
    }, 2500);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8" id="edu-voice-obs-panel">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
          <Mic className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">Voice & Observation AI Co-Teacher</h2>
          <p className="text-xs text-slate-500">Dictate raw classroom findings; let AI organize alignment</p>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select Student Profile
            </label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              id="voice-select-student"
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.grade})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Quick Dictation Samples
            </label>
            <div className="flex flex-wrap gap-1.5">
              {sampleAnecdotes.map((samp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnecdote(samp.text)}
                  className="px-2.5 py-1.5 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg text-xs font-semibold text-slate-600 border border-slate-150 transition-colors"
                >
                  {samp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Dictation Anecdote / Oral Recording (Text Input)
          </label>
          <div className="relative">
            <textarea
              value={anecdote}
              onChange={(e) => setAnecdote(e.target.value)}
              placeholder="e.g. Aarav was focused and worked well with Riya in the biology plant observation today, but needed support staying on task during narrative writes..."
              className="w-full min-h-[110px] bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-10 leading-relaxed font-sans"
              id="voice-anecdote-input"
            />
            <button
              type="button"
              onClick={() => {
                const sampleText = "Riya demonstrated incredible self-management today, carefully setting up her botanical watercolor grid independent of teacher assistance.";
                setAnecdote(sampleText);
              }}
              className="absolute bottom-3 right-3 p-1.5 text-slate-400 hover:text-emerald-600 bg-white hover:bg-slate-50 rounded-xl transition-colors border border-slate-150"
              title="Simulate Voice Input"
            >
              <Mic className="w-4 h-4 animate-pulse text-emerald-600" />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center pt-1.5">
          <span className="text-xs text-slate-400 flex items-center gap-1 font-sans">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            Empowered by Gemini-3.5-Flash
          </span>
          <button
            type="submit"
            disabled={isAnalyzing || !anecdote.trim()}
            className="flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
            id="voice-analyze-btn"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Analyze & Align ✨
              </>
            )}
          </button>
        </div>
      </form>

      {/* Real-time Parsed Result Block */}
      {parsedResult && (
        <div className="mt-6 border-t border-slate-150 pt-5 space-y-4 animate-fade-in">
          <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  {parsedResult.category}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-2">
                  Alignment: {parsedResult.subjectName || parsedResult.skillName || parsedResult.selIndicator || "Whole-Child Development"}
                </h3>
              </div>
              <span className="bg-white px-2.5 py-1 text-xs font-semibold rounded-lg text-emerald-800 border border-emerald-100 shadow-xs shrink-0 font-mono">
                {parsedResult.assessmentValue || "Captured"}
              </span>
            </div>

            <div className="text-xs text-slate-705 leading-relaxed bg-white/70 p-3.5 rounded-2xl border border-emerald-50">
              <p className="font-bold text-emerald-950 mb-1 uppercase tracking-wider text-[9px]">AI Teacher Digest</p>
              {parsedResult.interpretedText}
            </div>

            <div className="text-xs text-slate-705 leading-relaxed bg-amber-50/40 p-3.5 rounded-2xl border border-amber-100">
              <p className="font-bold text-amber-950 mb-1 uppercase tracking-wider text-[9px]">Pedagogical Recommendation</p>
              {parsedResult.recommendedAction}
            </div>

            {parsedResult.isSimulated && (
              <p className="text-[10px] text-slate-400 italic">
                * Simulated response fallback logic used due to non-active API key.
              </p>
            )}

            <div className="flex justify-end pt-2">
              {isSuccess ? (
                <div className="flex items-center justify-center gap-1.5 bg-emerald-600 text-white text-xs font-semibold py-2.5 px-4 rounded-xl shadow-xs">
                  <Check className="w-4 h-4" /> Applied to Student Record
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleApply}
                  className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-905 text-white text-xs font-bold py-2.5 px-4   rounded-xl transition-all shadow-sm cursor-pointer"
                  id="voice-apply-obs-btn"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Commit to {students.find(s => s.id === selectedStudentId)?.preferredName}'s Evolving File
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 p-3.5 bg-rose-50 rounded-xl flex items-start gap-2 text-xs text-rose-800 border border-rose-100">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <p>{errorMsg}</p>
        </div>
      )}
    </div>
  );
}
