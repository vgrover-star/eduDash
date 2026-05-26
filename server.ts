import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to prevent crashes if key is initially empty
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API client successfully initialized.");
    } else {
      console.warn("GEMINI_API_KEY environment variable is not configured. Running in simulated growth analysis mode.");
    }
  }
  return aiClient;
}

// REST endpoints FIRST

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV });
});

// 1. Voice-to-Observation Auto-categorization
app.post("/api/gemini/voice-to-observation", async (req, res) => {
  const { anecdote, studentName } = req.body;
  if (!anecdote || anecdote.trim() === "") {
    return res.status(400).json({ error: "Anecdote content is required." });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant simulation fallback for local development without key configured
    console.log("Simulating voice-to-observation analysis...");
    const textLower = anecdote.toLowerCase();
    let category = "General";
    let subjectName: string | null = null;
    let skillName: string | null = null;
    let selIndicator: string | null = null;
    let assessmentValue = "Proficient";
    let interpretedText = anecdote;
    let recommendedAction = "Observe in free-play or reflection circles to see if these patterns persist.";

    if (textLower.includes("math") || textLower.includes("fraction") || textLower.includes("sum")) {
      category = "Curricular";
      subjectName = "Mathematics";
      assessmentValue = textLower.includes("struggle") || textLower.includes("needs") ? "🔴 Needs Support" : "🟢 Deep";
    } else if (textLower.includes("write") || textLower.includes("essay") || textLower.includes("reflection")) {
      category = "Curricular";
      subjectName = "English";
      assessmentValue = textLower.includes("struggle") ? "🔴 Needs Support" : "🟡 Partial";
    } else if (textLower.includes("collaborat") || textLower.includes("group") || textLower.includes("team")) {
      category = "Skills";
      skillName = "Collaboration";
      assessmentValue = "⭐ Proficient";
    } else if (textLower.includes("concept") || textLower.includes("inquir") || textLower.includes("question")) {
      category = "Skills";
      skillName = "Inquiry Skills";
      assessmentValue = "🌳 Developing";
    } else if (textLower.includes("feel") || textLower.includes("anxious") || textLower.includes("emotion") || textLower.includes("mood") || textLower.includes("peer")) {
      category = "SEL";
      selIndicator = "Emotional regulation";
      assessmentValue = "Developing";
    }

    interpretedText = `[Simulated AI Interpretation for ${studentName || "student"}]: ${anecdote}`;
    recommendedAction = `Provide 3-5 minutes of guided transition support before the next high-focus session depending on their interest area.`;

    return res.json({
      category,
      subjectName,
      skillName,
      selIndicator,
      assessmentValue,
      interpretedText,
      recommendedAction,
      isSimulated: true
    });
  }

  try {
    const systemPrompt = `You are the EduBloom AI Co-Teacher. You receive verbal or written teaching notes/anecdotes of classroom behavior/observations. 
Your task is to parse, analyze, and structure this anecdote.
Categorize the observation into one of: 'Curricular', 'Skills', 'SEL', 'General'.
Match appropriate subjects, 21st century skills, or SEL indicators exactly.
Provide an interpreted strength-based summary and a practical, actionable recommendation for the teacher.
Target Student Name Context (if provided): ${studentName || "the student"}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: anecdote,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Category of observation. One of: 'Curricular', 'Skills', 'SEL', 'General'" },
            subjectName: { type: Type.STRING, description: "If Curricular: exactly 'English', 'Mathematics', 'Science', 'Social Studies', 'UOI / Inquiry', 'Languages', 'ICT / Digital Literacy', 'Performing Arts', 'Visual Arts', 'Physical Education'. Web UI requires exact spelling. Otherwise null." },
            skillName: { type: Type.STRING, description: "If Skills: exactly 'Critical Thinking', 'Creativity', 'Communication', 'Collaboration', 'Problem Solving', 'Digital Literacy', 'Media Literacy', 'Global Citizenship', 'Leadership', 'Adaptability', 'Self-Management', 'Inquiry Skills', 'Research Skills', 'Reflection Skills', 'Growth Mindset', 'Emotional Intelligence', 'SEL Competencies', 'Executive Functioning', 'Innovation Mindset', 'Agency & Voice'. Otherwise null." },
            selIndicator: { type: Type.STRING, description: "If SEL: exactly 'Emotional regulation', 'Confidence', 'Peer relationships', 'Classroom engagement', 'Self-expression', 'Anxiety indicators', 'Participation patterns', 'Resilience', 'Motivation', 'Classroom belonging'. Otherwise null." },
            assessmentValue: { type: Type.STRING, description: "Interpreted mastery level or rating, e.g., '🟢 Deep', '🟡 Partial', '🔴 Needs Support', 'Proficient', 'Emerging', 'Novice', 'Developing', 'Advanced'." },
            interpretedText: { type: Type.STRING, description: "A beautifully synthesized, professional, strength-based teacher digest summarizing what this anecdote shows." },
            recommendedAction: { type: Type.STRING, description: "An actionable, precise pedagogical recommended next step for the educator to support or stretch this pupil." }
          },
          required: ["category", "subjectName", "skillName", "selIndicator", "assessmentValue", "interpretedText", "recommendedAction"]
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error("Error calling Gemini API for voice-to-observation:", error);
    return res.status(500).json({ error: error.message || "Gemini processing failed." });
  }
});

// 2. Generate Detailed Whole-Child Growth Analytics & Intelligence Insights
app.post("/api/gemini/generate-insights", async (req, res) => {
  const { student } = req.body;
  if (!student) {
    return res.status(400).json({ error: "Student profile data is required." });
  }

  const ai = getGeminiClient();
  const genderProfile = student.gender || (student.pronouns === "she/her" ? "Female" : student.pronouns === "he/him" ? "Male" : "Non-Binary");
  const sub = genderProfile === "Female" ? "she" : genderProfile === "Male" ? "he" : "they";
  const possessive = genderProfile === "Female" ? "her" : genderProfile === "Male" ? "his" : "their";
  const rawSub = genderProfile === "Female" ? "She" : genderProfile === "Male" ? "He" : "They";

  if (!ai) {
    console.log("Simulating student insights generation for:", student.name);
    const isAarav = student.name.toLowerCase().includes("aarav");
    
    // Dynamically blend the teacher's manual observation in the simulated output to prioritize client entries
    const blendedReport = student.teacherContextualInput 
      ? `Based on active teacher observations, ${student.name} ${student.teacherContextualInput.replaceAll("They", rawSub).replaceAll("they", sub).replaceAll("their", possessive).replaceAll("Them", rawSub).replaceAll("them", possessive)}`
      : `${student.name} matches excellent transdisciplinary standards under our Unit of Inquiry modules, demonstrating wonderful cognitive curiosity.`;
    
    return res.json({
      summary: `${blendedReport} ${rawSub} possesses remarkable strengths in oral communication and peer collaboration, while written spelling mechanics remain ${possessive} primary growth frontier for deep focus.`,
      differentiationStrategies: [
        `Incorporate visual block models, color codes, or storyboards to map out tasks before ${sub} begins spelling or draft lines.`,
        `Allow use of speech-to-text dictation tools or verbal check-ins for complex transdisciplinary assessments to showcase ${possessive} high inquiry understanding.`,
        isAarav ? "Anchor narrative writing prompts around historical civilizations or engineering design which captures Aarav's deep interests." : `Provide structured writing framing cards to help ${sub} organize paragraphs sequentially.`
      ],
      extensionTasks: [
        `Invite ${student.preferredName || student.name} to design a digital gravity code simulator representing computational friction rules.`,
        "Incorporate advanced peer coaching during collaborative STEM inquiry."
      ],
      studentGoals: [
        "Draft writing blueprints before commencing independently.",
        "Reflect on collaboration wins during weekly check-ins."
      ],
      parentHomeSupport: [
        "Engage in verbal brainstorming sessions about reading books or historical facts.",
        "Praise problem-solving persistence and effort rather than perfect grades."
      ],
      predictionWarning: student.wellbeingIndicators?.emotionalRegulation < 3 
        ? `🚨 [Early Intervention Advisory] Minor frustration fatigue is visible during challenging written work. Early intervention with sensory breaks or chunking tasks is highly advised to support ${possessive} mental wellness.`
        : undefined,
      isSimulated: true
    });
  }

  try {
    const prompt = `Analyze this comprehensive student profile and generate highly personalized strength-based whole-child AI Insights & support pathways.
Student Details:
${JSON.stringify(student, null, 2)}

Requirements for Generation:
1. Rebranding: The platform name is "EduBlooming Visionaries". Always refer to this system as such.
2. Gender & Singular Pronoun Accuracy:
   The selected student's gender profile is: ${genderProfile}.
   You MUST replace all generic, plural or non-binary identifiers (e.g. "they", "them", "their") with specific, gender-accurate conditional logic matching:
   - For Female/she/her: use specific, singular pronouns "she", "her", "hers" and capitalized "She", "Her".
   - For Male/he/him: use specific, singular pronouns "he", "him", "his" and capitalized "He", "Him", "His".
   - For Non-Binary: use client-supplied pronouns (they/them/their).
   Never refer to the student as "they/them/their" if their profile is Male or Female.
3. Blend Teacher Input Priority: Read the "teacherContextualInput" field in the student object. You MUST directly blend this manual observation and prioritize the teacher's specific student anecdotes, spelling out goals and pathways that trace back to this real-life evidence.
4. Curricular Terminology: Always write out skill areas and subject areas completely without truncation or abbreviations (e.g., write "Unit of Inquiry" instead of "UOI", and write full formal skill names like "Collaborative Teamwork and Social Synergy").

Strictly output a JSON payload fitting the requested schema. Provide deep, specific recommendations. Check well-being, SEL indicators, and mastery gaps. Highlight emerging talents and disengagement risks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A beautifully phrased strength-based pedagogical summary (3-4 paragraphs of whole-child insight) adhering to gender pronouns and blending teacher contextual inputs." },
            differentiationStrategies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 highly customized, practical classroom differentiation strategies modeled around their learning styles."
            },
            extensionTasks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 custom inquiry or learning depth extension tasks for gifted subjects or talent spikes."
            },
            studentGoals: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2 personalized, student-friendly growth goals."
            },
            parentHomeSupport: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 home-based compassion learning exercises or supportive suggestions for parents."
            },
            predictionWarning: {
              type: Type.STRING,
              description: "Keep it blank or null if all is steady. If any warning signs (high anxiety, falling grades, written mastery gaps, disengagement, burnout indicator) are present, generate a '🚨 [Early Intervention Advisory] description of risks & predictions'."
            }
          },
          required: ["summary", "differentiationStrategies", "extensionTasks", "studentGoals", "parentHomeSupport"]
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error("Error generating insights via Gemini:", error);
    return res.status(500).json({ error: error.message || "Failed to generate student insights." });
  }
});

// 3. One-Click Smart Report Card & PTM Summary Generation
app.post("/api/gemini/smart-report", async (req, res) => {
  const { studentProfile, reportType } = req.body;
  if (!studentProfile) {
    return res.status(400).json({ error: "Student profile is required." });
  }

  const ai = getGeminiClient();
  const formatType = reportType || "Narrative Report Card";
  const genderProfile = studentProfile.gender || (studentProfile.pronouns === "she/her" ? "Female" : studentProfile.pronouns === "he/him" ? "Male" : "Non-Binary");
  const sub = genderProfile === "Female" ? "she" : genderProfile === "Male" ? "he" : "they";
  const possessive = genderProfile === "Female" ? "her" : genderProfile === "Male" ? "his" : "their";
  const capSub = genderProfile === "Female" ? "She" : genderProfile === "Male" ? "He" : "They";

  if (!ai) {
    console.log(`Simulating Smart Report (${formatType}) generation...`);
    
    // Setup beautiful responsive text blending the teacher's voice
    const observationStatement = studentProfile.teacherContextualInput
      ? `\n#### 📝 5. Teacher Contextual Observations & Direct Input\n*Mr. Thomas noted:* "${studentProfile.teacherContextualInput}"`
      : "";

    return res.json({
      report: `### EduBlooming Visionaries — ${formatType}

**Student:** ${studentProfile.name || "Aarav Mehta"}  
**Grade/Class:** ${studentProfile.grade || "Grade V (IPYP)"}  
**Gender Profile:** ${genderProfile}  
**Date Generated:** May 2026  
**Status:** Deep Pedagogical Synthesis  

---

#### 🌟 1. Whole-Child Development & Learner Identity
${studentProfile.name} is a curious, vibrant learner who thrives in collaborative inquiry environments. Displaying significant strength in **verbal reasoning** (${studentProfile.wellbeingIndicators?.confidence > 3 ? "Proficient" : "Emerging"} confidence) and **collaboration**, ${sub} is a valuable asset during transdisciplinary investigations. In team-based scenarios, ${sub} demonstrates great empathy and active listening.

#### 📚 2. Academic Synthesis
* **English Language and Literature**: Currently undergoing development. Needs scaffolded written frameworks to bridge the gap between ${possessive} very high creative ideas and ${possessive} physical written summaries.
* **Mathematical Reasoning and Problem Solving**: Thrives with conceptual problem-solving and inquiry simulations. Deeply understands unit concepts.
* **Unit of Inquiry**: Strong inquiry skills. Continually poses insightful questions.

#### 🎯 3. Co-Curricular & Special Highlights
Participates actively, with strong focus and emerging leadership during project exhibitions. Growth mindset is developing beautifully.

#### 🛠️ 4. Tailored Intervention & Differentiation Pathway
* Provide visual blueprints and vocal recording tools during writing tasks.
* Focus classroom interventions around structured paragraph chunking and sensory-friendly work zones to maximize ${possessive} potential.
${observationStatement}

---
*EduBlooming Visionaries — Empowering teachers, understanding humans.*`,
      isSimulated: true
    });
  }

  try {
    const prompt = `You are the EduBlooming Visionaries AI Co-Teacher. Prepare a highly tailored and professionally written narrative report of type: "${formatType}".
Write a deeply compassionate, strength-based, professional, whole-child narrative based on this student profile context:
${JSON.stringify(studentProfile, null, 2)}

Requirements for Report:
1. Rebranding: The platform name is "EduBlooming Visionaries".
2. Gender & Singular Pronoun Accuracy:
   The selected student's gender profile is: ${genderProfile}.
   You MUST replace all generic, plural or non-binary identifiers (e.g. "they", "them", "their") with specific, gender-accurate conditional logic matching:
   - For Female/she/her: use specific, singular pronouns "she", "her", "hers" and capitalized "She", "Her".
   - For Male/he/him: use specific, singular pronouns "he", "him", "his" and capitalized "He", "Him", "His".
   - For Non-Binary: use client-supplied pronouns (they/them/their).
   Never refer to the student as "they/them/their" if their profile is Male or Female.
3. Blend Teacher Input Priority: Read the "teacherContextualInput" field in the student object. You MUST directly blend this manual observation and prioritize the teacher's specific student anecdotes, spelling out goals and pathways that trace back to this real-life evidence.
4. Standardized Terminology: Spell out all curricular, skill, and subject terms fully (e.g. write "Unit of Inquiry" instead of "UOI", and write full formal skill names).

Write in clear Markdown with headers, bold key terms, and balanced spacing. Use human, warm, literal, and highly professional language.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    return res.json({ report: response.text, isSimulated: false });
  } catch (error: any) {
    console.error("Error calling Gemini API for reports:", error);
    return res.status(500).json({ error: error.message || "Failed to generate report narrative." });
  }
});

// 4. Weekly/Bi-weekly Parent Update Hub Summary
app.post("/api/gemini/parent-weekly-summary", async (req, res) => {
  const { studentProfile } = req.body;
  if (!studentProfile) {
    return res.status(400).json({ error: "Student profile is required." });
  }

  const ai = getGeminiClient();
  const genderProfile = studentProfile.gender || (studentProfile.pronouns === "she/her" ? "Female" : studentProfile.pronouns === "he/him" ? "Male" : "Non-Binary");
  const sub = genderProfile === "Female" ? "she" : genderProfile === "Male" ? "he" : "they";
  const possessive = genderProfile === "Female" ? "her" : genderProfile === "Male" ? "his" : "their";
  const object = genderProfile === "Female" ? "her" : genderProfile === "Male" ? "him" : "them";
  const rawSub = genderProfile === "Female" ? "She" : genderProfile === "Male" ? "He" : "They";

  if (!ai) {
    console.log(`Simulating Parent Weekly Summary progress log...`);
    
    // Setup custom summary bullet incorporating teacher voice
    const teacherAddition = studentProfile.teacherContextualInput
      ? `Classroom observation: ${studentProfile.teacherContextualInput.replaceAll("They", rawSub).replaceAll("they", sub).replaceAll("their", possessive).replaceAll("Them", rawSub).replaceAll("them", possessive)}`
      : `Demonstrated excellent transdisciplinary conceptual engagement inside the current Unit of Inquiry.`;

    return res.json({
      period: "Bi-weekly Update: May 12 - May 26, 2026",
      celebrations: [
        `${studentProfile.preferredName} demonstrated phenomenal visual and conceptual focus during our integrated Unit of Inquiry sessions this week.`,
        `Contributed beautiful, collaborative ideas during small-group peer activities.`,
        teacherAddition
      ],
      growthFrontiers: [
        `Continuing to guide ${studentProfile.preferredName} with written structures, encouraging ${object} to outline ideas verbally first.`
      ],
      recommendationsExplanation: `Our classroom co-teacher recommendations focus on providing structured visual templates and optional voice typing logs. Rather than having ${studentProfile.preferredName} write long sheets from scratch, we chunk tasks and allow ${object} to show ${possessive} high understanding verbally, boosting confidence and engagement.`,
      concludingLetter: `We are incredibly proud of ${studentProfile.preferredName}'s bright engagement! Thank you for partnering in ${possessive} whole-child learning journey.`,
      isSimulated: true
    });
  }

  try {
    const prompt = `You are a supportive, positive, and encouraging EduBlooming Visionaries AI Co-Teacher. 
Prepare a weekly/bi-weekly parent summary for the student named ${studentProfile.name} based on this holistic student profile:
${JSON.stringify(studentProfile, null, 2)}

Requirements:
1. Rebranding: Use "EduBlooming Visionaries" as the portal/platform name.
2. Gender & Singular Pronoun Accuracy:
   The selected student's gender profile is: ${genderProfile}.
   You MUST replace all generic, plural or non-binary identifiers (e.g. "they", "them", "their") with specific, gender-accurate conditional logic matching:
   - For Female/she/her: use specific, singular pronouns "she", "her", "hers" and capitalized "She", "Her".
   - For Male/he/him: use specific, singular pronouns "he", "him", "his" and capitalized "He", "Him", "His".
   - For Non-Binary: use client-supplied pronouns (they/them/their).
   Never refer to the student as "they/them/their" if their profile is Male or Female.
3. Blend Teacher Input Priority: Read the "teacherContextualInput" field in the student object. You MUST directly blend this manual observation and prioritize the teacher's specific student anecdotes, spelling out goals and pathways that trace back to this real-life evidence.
4. Positive Gamification: Frame the "21st Century Skills Radar" badges awarded or progress made as celebrations.
5. Simple Language: Strictly output a JSON payload matching the requested schema. Ensure the tone is warm, optimistic, neurodiversity-affirming, and constructive. Highlights should celebrate real accomplishments in subject areas, and areas for growth should feel positive and support-oriented rather than punitive.
   Critically, simplify any complex classroom recommendations (listed in their aiInsights or general academic indicators) into friendly and action-ready terms for parents.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            period: { type: Type.STRING, description: "The time frame, e.g. 'Bi-weekly Update: May 12 - May 26, 2026'" },
            celebrations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 bullet statements highlighting key strengths, positive milestones, and collaborative wins."
            },
            growthFrontiers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "1-2 bullet statements addressing frontiers for growth, phrased constructively and encouragingly."
            },
            recommendationsExplanation: {
              type: Type.STRING,
              description: "A friendly, jargon-free simplification of the teacher's dashboard AI recommendations explaining what the school does and how parents can align."
            },
            concludingLetter: { type: Type.STRING, description: "A simple, highly encouraging 2-sentence concluding warm letter to the family." }
          },
          required: ["period", "celebrations", "growthFrontiers", "recommendationsExplanation", "concludingLetter"]
        }
      }
    });

    const parsed = JSON.parse(response.text.trim());
    return res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error("Error calling Gemini API for parent weekly summary:", error);
    return res.status(500).json({ error: error.message || "Failed to generate parent summary." });
  }
});

// Configure Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite server middleware in dev mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static folder in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduBlooming Visionaries Server successfully running on http://localhost:${PORT}`);
  });
}

startServer();
