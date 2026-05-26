/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Student } from "../types";
import { 
  TrendingUp, 
  Activity, 
  Settings, 
  HelpCircle, 
  Eye, 
  Brain, 
  Sparkles, 
  Sliders, 
  Inbox, 
  Zap, 
  Users, 
  Filter,
  CheckCircle,
  Clock
} from "lucide-react";

interface InteractiveAnalyticsDashboardProps {
  student: Student;
  onUpdateStudent?: (student: Student) => void;
}

// Helper types
interface SkillNode {
  name: string;
  key: string;
  value: number;
  max: number;
  color: string;
  metric: string;
  descriptor: string;
}

interface SELPulsePoint {
  date: string;
  mood: string;
  regulation: number; // Curve 1: Mood/Regulation
  stamina: number;    // Curve 2: Academic Stamina/Energy
  engagement: number;
  incident: string;
}

interface AccommodationItem {
  id: string;
  tool: string;
  sessions: number;
  fatigueImpact: string; // e.g. "Reduced by 35%"
  percentage: number;
  color: string;
  benefit: string;
  log: string[];
}

export default function InteractiveAnalyticsDashboard({ student, onUpdateStudent }: InteractiveAnalyticsDashboardProps) {
  // --- SUB-MENU STATE ---
  const [activeTab, setActiveTab] = useState<"skills" | "sel" | "accommodations">("skills");
  
  // --- INTERACTIONS STATE ---
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [hoveredSkillNode, setHoveredSkillNode] = useState<SkillNode | null>(null);
  
  const [selectedDuration, setSelectedDuration] = useState<string>("May 12 - May 26");
  const [selectedPulseIndex, setSelectedPulseIndex] = useState<number | null>(null);
  const [hoveredPulse, setHoveredPulse] = useState<SELPulsePoint | null>(null);
  const [hoveredPulseIndex, setHoveredPulseIndex] = useState<number | null>(null);
  
  const [selectedAccomId, setSelectedAccomId] = useState<string | null>(null);
  const [hoveredAccom, setHoveredAccom] = useState<AccommodationItem | null>(null);

  // --- 1. SKILLS MATRIX DATA MAPPING ---
  const skillLvMap: Record<string, number> = {
    "Novice": 1,
    "Emerging": 2,
    "Developing": 3,
    "Proficient": 4,
    "Advanced": 5
  };

  const getSkillValue = (key: string): number => {
    return skillLvMap[student.skills[key]] || 3;
  };

  const skillsData: SkillNode[] = [
    {
      name: "Collaboration",
      key: "Collaborative Teamwork and Social Synergy",
      value: getSkillValue("Collaborative Teamwork and Social Synergy"),
      max: 5,
      color: "#10b981", // Emerald
      metric: "Social Synergy & Teamwork",
      descriptor: "Ability to coordinate goals, negotiate solutions, and listen to peers constructively in multi-disciplinary groups."
    },
    {
      name: "Inquiry Skills",
      key: "Inquiry-Based Thinking and Curiosity",
      value: getSkillValue("Inquiry-Based Thinking and Curiosity"),
      max: 5,
      color: "#fbbf24", // Amber
      metric: "Curiosity & Experimentation",
      descriptor: "Developing proactive scientific propositions and mapping multi-layered transdisciplinary connections."
    },
    {
      name: "Critical Thinking",
      key: "Critical Thinking and Analytical Reasoning",
      value: getSkillValue("Critical Thinking and Analytical Reasoning"),
      max: 5,
      color: "#4f46e5", // Indigo
      metric: "Analytical Inquiry & Judgement",
      descriptor: "Deconstructs complex word lists or fractional concepts to form unbiased logical strategies."
    },
    {
      name: "Creativity",
      key: "Creative Expression and Cognitive Flexibility",
      value: getSkillValue("Creative Expression and Cognitive Flexibility"),
      max: 5,
      color: "#ec4899", // Pink
      metric: "Intellectual Flexibility & Expressiveness",
      descriptor: "Willingness to draft auditory, graphical, or physical prototypes before committing to standard outputs."
    }
  ];

  // Radar math helper (size 240x240, center at x=120, y=120)
  const center = 125;
  const maxRadius = 80;

  const getCoordinates = (index: number, val: number) => {
    // 4 cardinal directions: Up, Right, Down, Left
    // 0: top (0 rad / -90 deg), 1: right (PI/2 rad / 0 deg), 2: bottom (PI rad / 90 deg), 3: left (3PI/2 rad / 180 deg)
    const angle = (index * Math.PI) / 2 - Math.PI / 2;
    const currentRadius = (val / 5) * maxRadius;
    const x = center + currentRadius * Math.cos(angle);
    const y = center + currentRadius * Math.sin(angle);
    return { x, y };
  };

  // Build polygon points for Radar path
  const radarPoints = skillsData.map((node, idx) => {
    const coords = getCoordinates(idx, node.value);
    return `${coords.x},${coords.y}`;
  }).join(" ");

  // --- 2. SEL & ENERGY HISTORICAL SEEDING ---
  // Seed distinct values per student to make it personal
  const getSELPulseData = (): SELPulsePoint[] => {
    const isEven = student.id.includes("2") || student.id.includes("4");
    if (isEven) {
      return [
        { date: "May 12", mood: "😀 Calm", regulation: 4, stamina: 5, engagement: 5, incident: "Initiated a group puzzle session; sustained energy and kept peers highly motivated and collaborative." },
        { date: "May 15", mood: "😐 Neutral", engagement: 3, regulation: 3, stamina: 4, incident: "Assigned silent long-writing. Experienced slight spatial spelling anxiety. Standard spelling scaffold provided." },
        { date: "May 18", mood: "🥱 Tired", regulation: 3, stamina: 2, engagement: 3, incident: "Noticeable afternoon writing fatigue. Adapted spelling assessment to use verbal helper, restoring confidence." },
        { date: "May 21", mood: "😀 Calm", regulation: 5, stamina: 4, engagement: 5, incident: "Leveraged graphic organizers to outline history presentation. High satisfaction and verbal contribution." },
        { date: "May 24", mood: "😐 Neutral", engagement: 4, regulation: 4, stamina: 3, incident: "Heavy arithmetic fractions session. Slower pacing adopted to support conceptual mapping." },
        { date: "May 26", mood: "😀 Calm", regulation: 5, stamina: 5, engagement: 5, incident: "Completed hands-on science build. Fully regularized, showing deep pride in transdisciplinary skills." }
      ];
    } else {
      return [
        { date: "May 12", mood: "😐 Neutral", regulation: 3, stamina: 4, engagement: 4, incident: "Worked with incredible focus during the inquiry project but expressed spelling insecurity." },
        { date: "May 15", mood: "😀 Calm", regulation: 4, stamina: 5, engagement: 4, incident: "Spontaneously assisted a peer at the fraction board, indicating high confidence and peer regulation." },
        { date: "May 18", mood: "🥱 Tired", regulation: 2, stamina: 3, engagement: 2, incident: "Heavy conceptual overload in literature matching. Rested in spelling nook. Engagement rebounded quickly." },
        { date: "May 21", mood: "😀 Calm", regulation: 4, stamina: 4, engagement: 5, incident: "Highly vocal during the digital presentation mode, utilizing text-to-speech option effectively." },
        { date: "May 24", mood: "😀 Calm", regulation: 5, stamina: 5, engagement: 4, incident: "Created stunning botanical art. Maintained superb, self-directed stamina for 45 minutes." },
        { date: "May 26", mood: "😐 Neutral", engagement: 4, regulation: 3, stamina: 4, incident: "Final validation checkpoints. Focused, regularized, and excited to share growth on parent portal." }
      ];
    }
  };

  const selHistory = getSELPulseData();

  // Draw smooth wave helper paths (width=460, height=140)
  const waveWidth = 440;
  const waveHeight = 120;
  const getWaveCoords = (idx: number, score: number) => {
    const x = 20 + (idx * (waveWidth / (selHistory.length - 1)));
    const y = 10 + (waveHeight - (score / 5) * waveHeight);
    return { x, y };
  };

  // Construct line points
  const moodPoints = selHistory.map((pt, i) => {
    const coords = getWaveCoords(i, pt.regulation);
    return `${coords.x},${coords.y}`;
  }).join(" ");

  const staminaPoints = selHistory.map((pt, i) => {
    const coords = getWaveCoords(i, pt.stamina);
    return `${coords.x},${coords.y}`;
  }).join(" ");

  // Build curve descriptor points
  const getCurvePath = (pointsArray: {x: number, y: number}[]) => {
    if (pointsArray.length === 0) return "";
    let d = `M ${pointsArray[0].x} ${pointsArray[0].y}`;
    for (let i = 0; i < pointsArray.length - 1; i++) {
      const p0 = pointsArray[i];
      const p1 = pointsArray[i+1];
      const cpX1 = p0.x + (p1.x - p0.x) / 3;
      const cpY1 = p0.y;
      const cpX2 = p0.x + 2 * (p1.x - p0.x) / 3;
      const cpY2 = p1.y;
      d += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const moodPointsObj = selHistory.map((pt, i) => getWaveCoords(i, pt.regulation));
  const staminaPointsObj = selHistory.map((pt, i) => getWaveCoords(i, pt.stamina));

  const moodWavePath = getCurvePath(moodPointsObj);
  const staminaWavePath = getCurvePath(staminaPointsObj);

  // --- 3. ADAPTIVE ACCOMMODATIONS LOG DONUT CHART ---
  const accommodationsData: AccommodationItem[] = [
    {
      id: "speech",
      tool: "Speech-to-Text Dictator",
      sessions: 14,
      percentage: 35,
      fatigueImpact: "Reduces fatigue by 40%",
      color: "stroke-emerald-500 text-emerald-600",
      benefit: "Bypasses mechanical spelling stress, sustaining verbal creativity focus for longer paragraphs.",
      log: [
        "May 24: Dictated full paragraph about ancient aqueducts. Stamina stayed at 90%.",
        "May 19: Dictated spelling list check-in. Avoided handwriting anxiety ticks.",
        "May 12: Used for English creative draft. Synthesized 4 complex compound sentences."
      ]
    },
    {
      id: "immersive",
      tool: "Immersive Audio Reader",
      sessions: 10,
      percentage: 25,
      fatigueImpact: "Reduces focus fatigue by 30%",
      color: "stroke-indigo-500 text-indigo-600",
      benefit: "Highlights texts line-by-line using soothing audio pacing, improving comprehension of fraction instructions.",
      log: [
        "May 22: Read math ratio sheet. Completed all 5 problems without visual tiredness.",
        "May 15: Read transdisciplinary prompt. Retained key instructions without tutor help.",
        "May 13: Read UOI research paragraph. Highlighted 3 main nouns independently."
      ]
    },
    {
      id: "sensory",
      tool: "Sensory Quiet Nook & Pad",
      sessions: 9,
      percentage: 22,
      fatigueImpact: "Prevents sensory overload entirely",
      color: "stroke-amber-500 text-amber-600",
      benefit: "Enables independent 3-minute neural pauses, mitigating auditory noise clutter in busy team classrooms.",
      log: [
        "May 26: Recalibrated for 3 minutes during chaotic group project. Prevented visual shutdown.",
        "May 18: Used wiggle cushion during spelling circle. Kept focus regularized throughout."
      ]
    },
    {
      id: "organizer",
      tool: "Visual Storyboards",
      sessions: 7,
      percentage: 18,
      fatigueImpact: "Saves 25% cognitive load",
      color: "stroke-pink-500 text-pink-600",
      benefit: "Provides high-contrast block outlines to preview sentence tasks before committing to manual entry.",
      log: [
        "May 21: Planned presentation steps visually first. Achieved clear sequence logic.",
        "May 14: Structured homework math template. Erased layout confusion completely."
      ]
    }
  ];

  const clickedAccom = selectedAccomId ? accommodationsData.find(a => a.id === selectedAccomId) : null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5" id="interactive-growth-analytics-dashboard">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="text-[9px] font-mono uppercase bg-indigo-50 border border-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded font-black">
            Nexus Metrics v2.5 Interactive Visual Panel
          </span>
          <h3 className="text-base font-bold text-slate-950 mt-1.5 flex items-center gap-2">
            📊 Interactive Success Analytics Dashboards
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Custom visual models charting {student.preferredName}'s high-synergy 21st-century growth markers.</p>
        </div>

        {/* Dashboard Sub-Tabs switcher */}
        <div className="flex gap-1 bg-slate-150 p-1.5 rounded-2xl border border-slate-200 text-xs shrink-0 self-start sm:self-center">
          {[
            { id: "skills", label: "Skills Radar" },
            { id: "sel", label: "SEL & Stamina" },
            { id: "accommodations", label: "Accommodations Log" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                activeTab === tab.id
                  ? "bg-white text-indigo-950 shadow-xs border border-slate-250/20"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= 1. 21ST CENTURY SKILLS MATRIX TAB ================= */}
      {activeTab === "skills" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in font-sans">
          {/* Radar Visualization */}
          <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50 p-6 rounded-3xl border border-slate-100 relative min-h-[280px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute top-3">
              Transdisciplinary Spider Matrix
            </p>

            <svg width="250" height="250" className="mt-4 drop-shadow-sm select-none">
              {/* Concentric rings/grid lines representing 1 to 5 levels */}
              {[1, 2, 3, 4, 5].map((level) => (
                <polygon
                  key={level}
                  points={skillsData.map((_, i) => {
                    const coords = getCoordinates(i, level);
                    return `${coords.x},${coords.y}`;
                  }).join(" ")}
                  fill="none"
                  className="stroke-slate-200"
                  strokeWidth="0.75"
                  strokeDasharray={level === 5 ? "none" : "3,3"}
                />
              ))}

              {/* Angle axis lines */}
              {skillsData.map((_, idx) => {
                const outer = getCoordinates(idx, 5);
                return (
                  <line
                    key={idx}
                    x1={center}
                    y1={center}
                    x2={outer.x}
                    y2={outer.y}
                    className="stroke-slate-200"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Data polygon filled area */}
              <polygon
                points={radarPoints}
                fill="rgba(99, 102, 241, 0.15)"
                stroke="#6366f1"
                strokeWidth="2.5"
                className="transition-all duration-500 cursor-pointer"
              />

              {/* Vertices/Nodes mapping */}
              {skillsData.map((node, idx) => {
                const coords = getCoordinates(idx, node.value);
                const isHovered = hoveredSkillNode?.name === node.name;
                const isSelected = selectedSkill === node.name;
                return (
                  <g key={idx}>
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isHovered ? 7.5 : isSelected ? 6.5 : 4.5}
                      fill={node.color}
                      className="transition-all cursor-pointer stroke-white hover:scale-125"
                      strokeWidth="1.5"
                      onMouseEnter={() => setHoveredSkillNode(node)}
                      onMouseLeave={() => setHoveredSkillNode(null)}
                      onClick={() => {
                        setSelectedSkill(selectedSkill === node.name ? null : node.name);
                      }}
                    />
                  </g>
                );
              })}

              {/* Labels on terminals */}
              {skillsData.map((node, idx) => {
                const terminal = getCoordinates(idx, 5.8);
                const anchorMap = ["middle", "start", "middle", "end"];
                return (
                  <text
                    key={idx}
                    x={terminal.x}
                    y={terminal.y + 4}
                    textAnchor={anchorMap[idx]}
                    className="text-[9px] font-extrabold uppercase fill-slate-450 tracking-wider"
                  >
                    {node.name}
                  </text>
                );
              })}
            </svg>

            <span className="text-[9px] text-slate-400 mt-4 leading-normal italic">
              💡 Hover nodes to see rating milestones. Click node to review classroom evidence.
            </span>
          </div>

          {/* Detailed Skill Analysis & Interactive Checklist */}
          <div className="md:col-span-7 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-500" /> Competency Matrix Metrics Grid
            </h4>

            <div className="space-y-2.5">
              {skillsData.map((node) => {
                const isSelected = selectedSkill === node.name;
                const score = student.skills[node.key] || "Developing";
                return (
                  <div
                    key={node.name}
                    onClick={() => setSelectedSkill(selectedSkill === node.name ? null : node.name)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex justify-between items-center text-xs ${
                      isSelected
                        ? "bg-indigo-50/70 border-indigo-200 shadow-xs"
                        : "bg-slate-50/50 hover:bg-slate-50 border-slate-100"
                    }`}
                  >
                    <div className="space-y-1 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: node.color }} />
                        <span className="font-extrabold text-slate-900">{node.name}</span>
                        <select
                          value={score}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const newVal = e.target.value as 'Novice' | 'Emerging' | 'Developing' | 'Proficient' | 'Advanced';
                            if (onUpdateStudent) {
                              onUpdateStudent({
                                ...student,
                                skills: {
                                  ...student.skills,
                                  [node.key]: newVal
                                }
                              });
                            }
                          }}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold bg-white border border-slate-200 text-slate-700 outline-none cursor-pointer focus:ring-1 focus:ring-indigo-500 font-sans uppercase"
                        >
                          <option value="Novice">Novice</option>
                          <option value="Emerging">Emerging</option>
                          <option value="Developing">Developing</option>
                          <option value="Proficient">Proficient</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-normal font-sans line-clamp-1">
                        {node.descriptor}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-extrabold text-slate-950 font-mono">
                        {node.value} <span className="text-[9px] text-slate-400">/ 5</span>
                      </span>
                      <p className="text-[8px] font-mono uppercase text-slate-400 mt-0.5">Rating Weight</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simulated Filtering Output based on selection */}
            {selectedSkill ? (
              <div className="bg-indigo-50/40 p-4 border border-indigo-150 rounded-2xl animate-fade-in text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-bold text-indigo-700">🔎 Highlight Inspection Details: {selectedSkill}</span>
                  <button 
                    onClick={() => setSelectedSkill(null)} 
                    className="text-[10px] text-slate-400 hover:text-slate-650 font-bold"
                  >
                    Clear Filter
                  </button>
                </div>
                <p className="font-bold text-indigo-900 leading-normal">{skillsData.find(s => s.name === selectedSkill)?.metric}</p>
                <p className="text-slate-650 leading-relaxed font-sans text-[11px]">
                  {skillsData.find(s => s.name === selectedSkill)?.descriptor}
                </p>
                <div className="border-t border-indigo-100/60 pt-2 text-[10px] text-slate-500 flex gap-2 items-center">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Seeded curriculum files indicate {student.preferredName} demonstrated <strong>{student.skills[skillsData.find(s => s.name === selectedSkill)?.key || ""]}</strong> mastery during peer challenges.</span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-center text-xs italic text-slate-400">
                Click any skill bar or spider matrix cell above to filter active transdisciplinary portfolio evidence.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= 2. SEL & ENERGY HISTORICAL PULSE TAB ================= */}
      {activeTab === "sel" && (
        <div className="space-y-4 animate-fade-in font-sans">
          <div className="bg-slate-50 rounded-3xl p-4 border border-slate-100 relative min-h-[220px]">
            <div className="flex justify-between items-center mb-4">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400">Active Timeline Matrix (May 12 - May 26)</span>
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
                  📈 Daily Social-Emotional Crests & Stamina Troughs
                </h4>
              </div>

              {/* Legends */}
              <div className="flex gap-4 text-[10px] font-semibold">
                <span className="flex items-center gap-1.5 text-emerald-600">
                  <span className="w-3 h-1 bg-emerald-500 rounded-full" /> Mood Regulation
                </span>
                <span className="flex items-center gap-1.5 text-indigo-650">
                  <span className="w-3 h-1 bg-indigo-500 rounded-full" /> Academic Stamina (Energy)
                </span>
              </div>
            </div>

            {/* Responsive Line Wave Chart */}
            <div className="overflow-x-auto select-none">
              <svg width="480" height="150" className="mx-auto block overflow-visible">
                {/* Y-axis grid dashes */}
                {[1, 2, 3, 4, 5].map((level) => {
                  const y = 10 + (waveHeight - (level / 5) * waveHeight);
                  return (
                    <g key={level}>
                      <line
                        x1="20"
                        y1={y}
                        x2="460"
                        y2={y}
                        className="stroke-slate-200"
                        strokeWidth="0.5"
                        strokeDasharray="4,4"
                      />
                      <text x="5" y={y + 3} className="text-[8px] font-bold fill-slate-300 font-mono">
                        Lv{level}
                      </text>
                    </g>
                  );
                })}

                {/* Drawn smooth waves curves */}
                <path d={moodWavePath} fill="none" className="stroke-emerald-400/30" strokeWidth="4" />
                <path d={staminaWavePath} fill="none" className="stroke-indigo-400/20" strokeWidth="4" />

                <path d={moodWavePath} fill="none" className="stroke-emerald-500" strokeWidth="2.25" />
                <path d={staminaWavePath} fill="none" className="stroke-indigo-600" strokeWidth="2.25" />

                {/* Nodes mapping */}
                {selHistory.map((pt, i) => {
                  const moodCoords = getWaveCoords(i, pt.regulation);
                  const staminaCoords = getWaveCoords(i, pt.stamina);
                  const isHoveredNode = hoveredPulseIndex === i;
                  const isPointSelected = selectedPulseIndex === i;

                  return (
                    <g key={i}>
                      {/* Vertical highlight bar on hover */}
                      {(isHoveredNode || isPointSelected) && (
                        <line
                          x1={moodCoords.x}
                          y1="10"
                          x2={moodCoords.x}
                          y2="135"
                          className="stroke-indigo-300/40"
                          strokeWidth="1.5"
                          strokeDasharray="2,2"
                        />
                      )}

                      {/* Mood circle node */}
                      <circle
                        cx={moodCoords.x}
                        cy={moodCoords.y}
                        r={isHoveredNode ? 7 : isPointSelected ? 6 : 4}
                        fill="#10b981"
                        className="stroke-white stroke-1 hover:scale-130 cursor-pointer transition-all"
                        onMouseEnter={() => {
                          setHoveredPulse(pt);
                          setHoveredPulseIndex(i);
                        }}
                        onMouseLeave={() => {
                          setHoveredPulse(null);
                          setHoveredPulseIndex(null);
                        }}
                        onClick={() => setSelectedPulseIndex(selectedPulseIndex === i ? null : i)}
                      />

                      {/* Stamina circle node */}
                      <circle
                        cx={staminaCoords.x}
                        cy={staminaCoords.y}
                        r={isHoveredNode ? 7 : isPointSelected ? 6 : 4}
                        fill="#4f46e5"
                        className="stroke-white stroke-1 hover:scale-130 cursor-pointer transition-all"
                        onMouseEnter={() => {
                          setHoveredPulse(pt);
                          setHoveredPulseIndex(i);
                        }}
                        onMouseLeave={() => {
                          setHoveredPulse(null);
                          setHoveredPulseIndex(null);
                        }}
                        onClick={() => setSelectedPulseIndex(selectedPulseIndex === i ? null : i)}
                      />

                      {/* X-axis date labels */}
                      <text
                        x={moodCoords.x}
                        y="145"
                        textAnchor="middle"
                        className={`text-[8px] font-bold fill-slate-400 font-mono transition-all ${
                          isPointSelected ? "fill-indigo-900 font-black scale-105" : ""
                        }`}
                      >
                        {pt.date}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Instant Floating Hover Tooltip */}
            {(hoveredPulse || hoveredPulseIndex !== null) && (
              <div 
                className="absolute bg-slate-900 text-white p-3 rounded-xl border border-slate-850 text-[10px] shadow-lg max-w-[200px] z-10 pointer-events-none space-y-1"
                style={{ 
                  left: `${Math.min(300, Math.max(10, getWaveCoords(hoveredPulseIndex ?? 0, 3).x - 90))}px`,
                  top: "30px"
                }}
              >
                <div className="flex justify-between font-bold border-b border-white/10 pb-1">
                  <span>🗓️ {hoveredPulse?.date || "Check-in"}</span>
                  <span className="text-emerald-400">{hoveredPulse?.mood || "😀"}</span>
                </div>
                <p className="flex justify-between">
                  <span className="text-slate-400">Mood Regulation:</span>
                  <span className="font-bold font-mono text-emerald-300">{hoveredPulse?.regulation || 1}/5</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-slate-400">Class Stamina:</span>
                  <span className="font-bold font-mono text-indigo-300">{hoveredPulse?.stamina || 1}/5</span>
                </p>
              </div>
            )}
          </div>

          {/* Drill-down of selected pulse checkpoint */}
          {selectedPulseIndex !== null ? (
            <div className="bg-emerald-50/30 p-4 border border-emerald-100 rounded-2xl animate-fade-in space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold uppercase text-emerald-800">🎯 Crest/Trough Event Deep-Dive Analysis</span>
                <button
                  onClick={() => setSelectedPulseIndex(null)}
                  className="text-[10px] text-slate-400 hover:text-slate-650"
                >
                  Clear Selection
                </button>
              </div>
              <div className="flex justify-between flex-wrap gap-2 items-center bg-white border border-slate-100 p-2 text-[10px] rounded-lg">
                <span className="font-bold font-mono text-slate-700">🗓️ Date: {selHistory[selectedPulseIndex].date}</span>
                <span className="font-bold font-mono text-slate-700">Mood: {selHistory[selectedPulseIndex].mood}</span>
                <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded font-bold font-mono">Regulation: {selHistory[selectedPulseIndex].regulation}/5</span>
                <span className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded font-bold font-mono">Stamina: {selHistory[selectedPulseIndex].stamina}/5</span>
              </div>
              <p className="text-slate-700 leading-relaxed font-sans text-[11px] pt-1">
                <strong>Observation details:</strong> "{selHistory[selectedPulseIndex].incident}"
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center text-xs text-slate-400 italic">
              💡 Hover peaks/troughs to check logs instantly. Click a node to open the detailed student classroom incident log.
            </div>
          )}
        </div>
      )}

      {/* ================= 3. ADAPTIVE ACCOMMODATIONS LOG DONUT TAB ================= */}
      {activeTab === "accommodations" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in font-sans">
          {/* Interactive Donut Visualization */}
          <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50 p-6 rounded-3xl border border-slate-100 relative min-h-[250px]">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest absolute top-3">
              Fatigue Offset Distribution
            </p>

            {/* Simulated Clean Donut via SVG CSS dashboard */}
            <div className="relative mt-2 flex items-center justify-center">
              <svg className="w-40 h-40 transform -rotate-90 select-none" viewBox="0 0 42 42">
                {/* Underlay layer base */}
                <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4.5" />

                {/* Drawn interactive SVG segments */}
                {/* Total percent cumulative offset mapping */}
                {accommodationsData.map((item, idx) => {
                  // Calculate previous percentages to find starting point
                  const previousSum = accommodationsData.slice(0, idx).reduce((acc, a) => acc + a.percentage, 0);
                  const isHoveredAccomNode = hoveredAccom?.id === item.id;
                  const isAccomSelected = selectedAccomId === item.id;
                  
                  return (
                    <circle
                      key={item.id}
                      cx="21"
                      cy="21"
                      r="15.915"
                      fill="transparent"
                      className={`cursor-pointer transition-all ${item.color}`}
                      strokeWidth={isHoveredAccomNode || isAccomSelected ? "5.5" : "4"}
                      strokeDasharray={`${item.percentage} ${100 - item.percentage}`}
                      strokeDashoffset={100 - previousSum + idx * 0.5 /* soft gaps */}
                      onMouseEnter={() => setHoveredAccom(item)}
                      onMouseLeave={() => setHoveredAccom(null)}
                      onClick={() => setSelectedAccomId(selectedAccomId === item.id ? null : item.id)}
                    />
                  );
                })}
              </svg>

              {/* Central text read analytics */}
              <div className="absolute text-center select-none pt-1">
                <span className="block text-[8px] uppercase tracking-wider font-extrabold text-slate-400 leading-none">
                  Total Uses
                </span>
                <span className="block text-2xl font-black text-slate-900 leading-normal font-mono">
                  {hoveredAccom ? hoveredAccom.sessions : accommodationsData.reduce((acc, a) => acc + a.sessions, 0)}
                </span>
                <span className="block text-[9px] text-emerald-600 font-bold leading-none">
                  {hoveredAccom ? hoveredAccom.percentage + "% weight" : "High Impact"}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-450 italic mt-3 text-center">
              {hoveredAccom ? `🏷️ Spotting: ${hoveredAccom.tool}` : "Interactive Donut: Hover slices to review fatigue reductions."}
            </p>
          </div>

          {/* Accommodation distribution and details */}
          <div className="md:col-span-7 space-y-3.5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-indigo-500" /> Assistive Scaffold Allocations
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {accommodationsData.map((accom) => {
                const isSelected = selectedAccomId === accom.id;
                return (
                  <div
                    key={accom.id}
                    onClick={() => setSelectedAccomId(selectedAccomId === accom.id ? null : accom.id)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all text-xs flex flex-col justify-between ${
                      isSelected
                        ? "bg-indigo-50/70 border-indigo-200"
                        : "bg-slate-50/70 hover:bg-slate-50 border-slate-100"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold text-slate-900 leading-normal block">{accom.tool}</span>
                      <span className="text-[10px] font-mono font-bold text-indigo-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded shrink-0">
                        {accom.percentage}%
                      </span>
                    </div>

                    <div className="mt-2 text-slate-500 text-[10px] font-mono leading-none flex justify-between">
                      <span>Uses: {accom.sessions} times</span>
                      <span className="text-emerald-600 font-bold font-sans">{accom.fatigueImpact}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Accommodation drill-down logs */}
            {clickedAccom ? (
              <div className="bg-indigo-50/40 p-4 border border-indigo-150 rounded-2xl animate-fade-in space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-bold text-indigo-700">📑 Fatigue Audit Trial details: {clickedAccom.tool}</span>
                  <button
                    onClick={() => setSelectedAccomId(null)}
                    className="text-[10px] text-slate-400 hover:text-slate-650"
                  >
                    Clear Filter
                  </button>
                </div>
                <p className="font-semibold text-slate-700 text-[11px] leading-relaxed">
                  <strong>Cognitive Benefit:</strong> "{clickedAccom.benefit}"
                </p>
                <div className="space-y-1 pt-1 border-t border-indigo-100/50 mt-1">
                  <span className="text-[9px] font-mono text-indigo-900 uppercase font-bold block">Seeded Session Records:</span>
                  <ul className="list-disc pl-3 text-[10px] text-slate-500 space-y-1 font-sans">
                    {clickedAccom.log.map((logLine, idx) => (
                      <li key={idx}>{logLine}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-center text-xs text-slate-400 italic">
                Click any slice of the Donut chart or grid card above to inspect the specific fatigue audit records.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
