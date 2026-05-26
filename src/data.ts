/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, PendingAssessment, ParentCommunicationLog, UnitProgress } from "./types";

export const SUBJECT_TAXONOMY = [
  "English",
  "Mathematics",
  "Science",
  "Social Studies",
  "Unit of Inquiry",
  "Languages",
  "ICT / Digital Literacy",
  "Performing Arts",
  "Visual Arts",
  "Physical Education"
];

export const SKILL_TAXONOMY = [
  "Critical Thinking and Analytical Reasoning",
  "Creative Expression and Cognitive Flexibility",
  "Oral and Written Communication Skills",
  "Collaborative Teamwork and Social Synergy",
  "Analytical Problem Solving and Logic",
  "Digital Literacy and Technology Integration",
  "Media Literacy and Information Synthesis",
  "Global Citizenship and Intercultural Awareness",
  "Leadership and Peer Mentorship",
  "Adaptability and Resilience in Learning",
  "Self-Management and Self-Regulatory Skills",
  "Inquiry-Based Thinking and Curiosity",
  "Academic Research and Investigation",
  "Reflective Thinking and Metacognition",
  "Growth Mindset and Academic Resilience",
  "Emotional Intelligence and Social Empathy",
  "Social-Emotional Learning Competencies",
  "Executive Functioning and Cognitive Control",
  "Innovative Problem-Solving Mindset",
  "Learner Agency, Voice, and Choice"
];

export const SEL_TAXONOMY = [
  "Emotional regulation",
  "Confidence",
  "Peer relationships",
  "Classroom engagement",
  "Self-expression",
  "Anxiety indicators",
  "Participation patterns",
  "Resilience",
  "Motivation",
  "Classroom belonging"
];

export const SKILL_LEVELS = ["Novice", "Emerging", "Developing", "Proficient", "Advanced"];

// Raw real class list from PDF
const RAW_STUDENTS_LIST = [
  { id: "s-3053", name: "Amyra Rout", preferred: "Amyra", pronouns: "she/her", dob: "09.10.2015", house: "BLUE", sl: "Spanish", cultural: "Keyboard", sports: "Lawn Tennis", father: "Prem Prakash Rout", mother: "Bijeta Pattanaik", email: "amyrarout3053@kiitis.ac.in", address: "HIG-20, Phase-7, Sailashree Vihar, Bhubaneswar", points: 820, optIn: true },
  { id: "s-4814", name: "Adarsh Panda", preferred: "Adarsh", pronouns: "he/him", dob: "27.11.2015", house: "RED", sl: "French", cultural: "Guitar", sports: "Football", father: "Mrinaal Panda", mother: "Nibedita Khandai", email: "adarshpanda4814@kiitis.ac.in", address: "Plot no - 1113, Mahanadi vihar, Cuttack - 753004", points: 640, optIn: true },
  { id: "s-5240", name: "Khyatishree Samal", preferred: "Khyati", pronouns: "she/her", dob: "12.01.2016", house: "BLUE", sl: "French", cultural: "Hip Hop", sports: "Archery", father: "Subhabrata Samal", mother: "Vijay laxmi Samal", email: "khyatishreesamal5240@kiitis.ac.in", address: "Flat 365, Northern hights, Nandan vihar, Patiyah", points: 710, optIn: false },
  { id: "s-5246", name: "Shivank Nayak", preferred: "Shivank", pronouns: "he/him", dob: "21.07.2016", house: "RED", sl: "Spanish", cultural: "Drum", sports: "Football", father: "Sumanta Nayak", mother: "Bijayani Das", email: "shivanknayak5246@kiitis.ac.in", address: "1201, Tower B, Z1 apartment, Patia, Bbsr 751024", points: 490, optIn: true },
  { id: "s-5446", name: "Anwesha Tetarave", preferred: "Anwesha", pronouns: "she/her", dob: "19.06.2016", house: "GREEN", sl: "Spanish", cultural: "Hip Hop", sports: "Chess", father: "Dr. Sumit Kumar Tetarave", mother: "Dr. Anshika Srivastava", email: "anweshatetarave5446@kiitis.ac.in", address: "Flat no - 301, Aparajita Castle, Sampark Vihar Lane 1, Patia", points: 910, optIn: true },
  { id: "s-5577", name: "B.B. Nakshatra Reddy", preferred: "Nakshatra", pronouns: "she/her", dob: "24.06.2016", house: "RED", sl: "Hindi", cultural: "Hip Hop", sports: "Archery", father: "B. Sambi Reddy", mother: "Dr. Dr. Sangeetha Sriram", email: "bbnakshatrareddy5577@kiitis.ac.in", address: "G-201, Ratna Life Style Apartment, Kiit Square, Patia", points: 580, optIn: true },
  { id: "s-5700", name: "Aaira Manji", preferred: "Aaira", pronouns: "she/her", dob: "11.06.2016", house: "GREEN", sl: "Spanish", cultural: "Modern Dance", sports: "Swimming", father: "Hussain Hasan Ali", mother: "Gultaz", email: "aairamanji5700@kiitis.ac.in", address: "Platinum Group of Housing Society, Flat A2, Junus Patna Road, Cuttack", points: 850, optIn: true },
  { id: "s-6272", name: "Dishant Ojha", preferred: "Dishant", pronouns: "he/him", dob: "25.05.2016", house: "RED", sl: "Hindi", cultural: "Piano", sports: "Swimming", father: "Rohit Ojha", mother: "Smitaprada Maharana", email: "dishantojha6272@kiitis.ac.in", address: "Near Hanuman Temple, Kathagada Sahi, Cuttack", points: 310, optIn: true },
  { id: "s-6405", name: "Sayed Hamza Faraz", preferred: "Hamza", pronouns: "he/him", dob: "06.08.2015", house: "BLUE", sl: "Hindi", cultural: "Drums", sports: "Football", father: "Faraz zabi", mother: "Shireen faraz", email: "sayedhamzafaraz6405@kiitis.ac.in", address: "B-471, FARAZ ENTERPRISES, DARGHA BAZAAR, CUTTACK", points: 720, optIn: true },
  { id: "s-6428", name: "Aahan Routray", preferred: "Aahan", pronouns: "he/him", dob: "15.10.2015", house: "YELLOW", sl: "Hindi", cultural: "Drums", sports: "Football", father: "Akhilesh Rautray", mother: "Priyanka Pattanaik", email: "aahanroutray6428@kiitis.ac.in", address: "House no-2, Pokhariput, Kokila Garden, Khandagiri", points: 610, optIn: true },
  { id: "s-6666", name: "Nysa Dash", preferred: "Nysa", pronouns: "she/her", dob: "07.02.2016", house: "GREEN", sl: "Hindi", cultural: "Hip Hop", sports: "Archery", father: "Sushovan Dash", mother: "Prangya Acharya", email: "nysadash6666@kiitis.ac.in", address: "Plot No - 330/2973, Lingaraj Nagar, Old Town, Bhubaneswar", points: 770, optIn: false },
  { id: "s-6945", name: "Adhvik Anand Golyan", preferred: "Adhvik", pronouns: "he/him", dob: "30.05.2016", house: "BLUE", sl: "Spanish", cultural: "Drum", sports: "Basketball", father: "Dr. Amrit Anand", mother: "Proshish Golyan", email: "adhvikanandgolyan6945@kiitis.ac.in", address: "Plot-516/1702, Adarsha Vihar, Lane-2, Patia", points: 430, optIn: true },
  { id: "s-7098", name: "Olivia Halder", preferred: "Olivia", pronouns: "she/her", dob: "27.09.2013", house: "RED", sl: "Hindi", cultural: "Modern Dance", sports: "Basketball", father: "Gouranga Halder", mother: "Kanika Halder", email: "oliviahalder7098@kiitis.ac.in", address: "Vill/PO-Kashinagar, PS-Raidighi, Dist- South 24 Parganas", points: 890, optIn: true },
  { id: "s-7179", name: "Reyaansh Khaitan", preferred: "Reyaansh", pronouns: "he/him", dob: "24.05.2016", house: "GREEN", sl: "Hindi", cultural: "Drum", sports: "Swimming", father: "Chirag Khaitan", mother: "Sripriya Khaitan", email: "reyaanshkhaitan7179@kiitis.ac.in", address: "T1-1003, Z1 Apt., Patia, Bhubaneswar", points: 520, optIn: true },
  { id: "s-7226", name: "Aidan Jaiswal", preferred: "Aidan", pronouns: "he/him", dob: "10.02.2016", house: "BLUE", sl: "Spanish", cultural: "Keyboard", sports: "Table Tennis", father: "Sunil Jaiswal", mother: "Taiyaba Ishrat", email: "aidanjaiswal7226@kiitis.ac.in", address: "808 North View Apt., Patia, Bhubaneswar", points: 650, optIn: true },
  { id: "s-7242", name: "Racheet Ranjan Rout", preferred: "Racheet", pronouns: "he/him", dob: "16.11.2015", house: "RED", sl: "Hindi", cultural: "Drum", sports: "Football", father: "Bitu Rout", mother: "Rasmita Rout", email: "racheetranjanrout7242@kiitis.ac.in", address: "Near Hanuman Temple, At/PO-Raghunathpur, Khordha", points: 590, optIn: true },
  { id: "s-7250", name: "Priyali Nayak", preferred: "Priyali", pronouns: "she/her", dob: "10.07.2014", house: "BLUE", sl: "Hindi", cultural: "Piano", sports: "Basketball", father: "Pradeep Kumar Nayak", mother: "Suchismita Padhi", email: "priyalinayak7250@kiitis.ac.in", address: "Jagannath Vihar IB Road, Jagatpur, Cuttack-21", points: 740, optIn: true },
  { id: "s-7257", name: "Sai Vardhan Patnaik", preferred: "Sai", pronouns: "he/him", dob: "04.09.2015", house: "RED", sl: "French", cultural: "Piano", sports: "Basketball", father: "Ram Praveen Patnaik", mother: "Priyanka Bhargava", email: "saivardhanpatnaik7257@kiitis.ac.in", address: "T 7-803, Z1 Apt., Patia, Bhubaneswar", points: 880, optIn: true },
  { id: "s-7337", name: "Subhrajeet Mohanta", preferred: "Subhrajeet", pronouns: "he/him", dob: "02.05.2015", house: "GREEN", sl: "Hindi", cultural: "Drum", sports: "Basketball", father: "Dhaneswar Mohanta", mother: "Hemangini Mohanta", email: "subhrajeetmohanta7337@kiitis.ac.in", address: "At/PO-Ransol, PS-Kaliapani, Jajpur", points: 410, optIn: false },
  { id: "s-7637", name: "Prince Garain", preferred: "Prince", pronouns: "he/him", dob: "24.10.2015", house: "GREEN", sl: "Spanish", cultural: "Guitar", sports: "Football", father: "Purnendu Garain", mother: "Pinki Garain", email: "princegarain7637@kiitis.ac.in", address: "Lambodarpur, PO-Suri, Dist-Birbhum", points: 790, optIn: true },
  { id: "s-7769", name: "Stavya Priya Mohanty", preferred: "Stavya", pronouns: "he/him", dob: "28.03.2015", house: "BLUE", sl: "Hindi", cultural: "Keyboard", sports: "Lawn Tennis", father: "Sudip Mohanty", mother: "Nibedita Mohanty", email: "stavyapriyamohanty7769@kiitis.ac.in", address: "Flat no - 605, Saptarshi Apt., Patia, Bbsr", points: 350, optIn: true },
  { id: "s-7834", name: "Arush Dash", preferred: "Arush", pronouns: "he/him", dob: "27.04.2015", house: "YELLOW", sl: "Spanish", cultural: "Piano", sports: "Swimming", father: "A. K. Dash", mother: "S. Dash", email: "arushdash7834@kiitis.ac.in", address: "Flat no - 519, B Block, Rajendra Vihar, Forst Park", points: 480, optIn: true },
  { id: "s-7964", name: "Sanaya Mohanty", preferred: "Sanaya", pronouns: "she/her", dob: "17.11.2015", house: "BLUE", sl: "French", cultural: "Modern Dance", sports: "Swimming", father: "Sunil Kumar Mohanty", mother: "Swastika Mohanty", email: "sanayamohanty7964@kiitis.ac.in", address: "New Colony, Sriram Nagar, Madhpatna", points: 680, optIn: true },
  { id: "s-7983", name: "Sanidya K", preferred: "Sanidya", pronouns: "she/her", dob: "27.09.2015", house: "GREEN", sl: "French", cultural: "Modern Dance", sports: "Tennis", father: "Ranjan K", mother: "Sujata K", email: "sanidyak7983@kiitis.ac.in", address: "Door no - 1303, Shreekhetra Greenhood Apartment, Patrapada", points: 550, optIn: true }
];

export const initialStudents: Student[] = RAW_STUDENTS_LIST.map((raw, idx) => {
  // Determine skill milestones based on points levels
  const skillLv1 = raw.points > 800 ? "Advanced" : raw.points > 600 ? "Proficient" : "Developing";
  const skillLv2 = raw.points > 700 ? "Advanced" : raw.points > 500 ? "Proficient" : "Developing";
  const skillLv3 = raw.points > 900 ? "Advanced" : raw.points > 400 ? "Developing" : "Emerging";
  const skillLv4 = raw.points > 600 ? "Proficient" : "Developing";

  // Pre-generate custom badges based on their high skills and progression!
  const badges = [];
  if (skillLv1 === "Advanced" || skillLv1 === "Proficient") {
    badges.push({
      title: "Collaborative Master",
      date: "2026-05-18",
      description: `Awarded for exceptional coordination and empathy in group projects.`,
      skillName: "Collaborative Teamwork and Social Synergy"
    });
  } else {
    badges.push({
      title: "Emerging Communicator",
      date: "2026-05-12",
      description: "Demonstrated positive focus and emerging public sharing during class reflections.",
      skillName: "Oral and Written Communication Skills"
    });
  }

  if (raw.points > 700) {
    badges.push({
      title: "Inquiring Scholar",
      date: "2026-05-20",
      description: "Posed deep, highly specific conceptual questions during transdisciplinary inquiries.",
      skillName: "Inquiry-Based Thinking and Curiosity"
    });
  }
  if (raw.points > 850) {
    badges.push({
      title: "Creativity Champion",
      date: "2026-05-22",
      description: `Excellence in forming custom transdisciplinary watercolor or model expressions.`,
      skillName: "Creative Expression and Cognitive Flexibility"
    });
  }

  // Preformed custom interests & strengths
  const styleStr = idx % 3 === 0 ? "Visual & Social" : idx % 3 === 1 ? "Kinesthetic & Reflective" : "Auditory & Social";
  const strengthIntro = `${raw.preferred} is a highly engaged ${raw.house} House learner with fantastic ${styleStr} processing intuition. They demonstrate stellar commitment to co-curricular ${raw.sports} and ${raw.cultural} activities, and excel when applying transdisciplinary Inquiry skills.`;

  return {
    id: raw.id,
    name: raw.name,
    preferredName: raw.preferred,
    pronouns: raw.pronouns,
    gender: raw.pronouns === "she/her" ? "Female" : raw.pronouns === "he/him" ? "Male" : "Non-Binary",
    teacherContextualInput: `Preformed great engagement during our transdisciplinary Unit of Inquiry. ${raw.preferred} has shown stellar commitment to co-curricular ${raw.sports} and ${raw.cultural} activities, and works extremely well inside peer collaboration groups. Benefit from continuous visual scaffolding.`,
    grade: "Grade V (IPYP)",
    photoUrl: idx % 2 === 0 
      ? `https://images.unsplash.com/photo-${idx % 4 === 0 ? "1544005313-94ddf0286df2" : "1534528741775-53994a69daeb"}?w=150&fit=crop&q=80`
      : `https://images.unsplash.com/photo-${idx % 3 === 0 ? "1539571696357-5a69c17a67c6" : "1507003211169-0a1dd7228f2d"}?w=150&fit=crop&q=80`,
    learningStyles: idx % 3 === 0 ? ["Visual", "Social"] : idx % 3 === 1 ? ["Kinesthetic", "Reflective"] : ["Auditory", "Social"],
    interests: [raw.sports, raw.cultural, "Inquiry Science", `${raw.sl} Literature`],
    aspirations: idx % 4 === 0 ? "Environmental Scientist" : idx % 4 === 1 ? "Creative Architect" : idx % 4 === 2 ? "Game Developer" : "Diplomat",
    languageProfile: `Bilingual (English & ${raw.sl})`,
    strengthIntroduction: strengthIntro,
    familyNotes: `Parents (${raw.father} & ${raw.mother}) are highly collaborative. Preferred child email: ${raw.email}. House details: ${raw.house}.`,
    supportAccommodations: idx % 3 === 0 
      ? "Allow audio-based planning drafts; chunk writing tasks into 15-minute segments." 
      : idx % 3 === 1 
      ? "Provide tactile building grids during math representations; permit quiet pod breaks."
      : "Incorporate graphic templates; use printed vocabulary scaffolds.",
    neurodiversityNotes: idx % 5 === 0 
      ? "Phenomenal deep spatial and systemic illustration capabilities with mild kinetic writing exhaustion." 
      : idx % 5 === 2 
      ? "Sensory-sensitive profile thriving inside predictable classroom structures." 
      : "Evolving learner, highly responsive to differentiated assistive structures.",
    growthPoints: raw.points,
    badges: badges,
    leaderboardOptIn: raw.optIn,
    wellbeingIndicators: {
      emotionalRegulation: Math.min(5, Math.max(2, 3 + (idx % 3))),
      confidence: Math.min(5, Math.max(2, 2 + (idx % 4))),
      peerRelationships: Math.min(5, Math.max(3, 3 + (idx % 3))),
      classroomEngagement: Math.min(5, Math.max(3, 2 + (idx % 4))),
      belonging: Math.min(5, Math.max(3, 3 + (idx % 2)))
    },
    subjects: {
      "Mathematics": {
        name: "Mathematics",
        mastery: idx % 3 === 0 ? "Partial" : idx % 3 === 1 ? "Deep" : "Support",
        evidence: [
          { id: `e-m-${raw.id}-1`, type: "Exit Ticket", score: idx % 3 === 1 ? "92/100" : "74/100", content: `Demonstrates evolving capability in fractional denominators. Prefers using hands-on block arrays.`, date: "2026-05-18", author: "Mr. Thomas" }
        ],
        timeline: [
          { period: "Beginning of Year", growth: "Initial stress during timed math math sheets.", level: "Beginning" },
          { period: "May Update", growth: "Improved confidence using visual color cards and layout organizers.", level: "Developing" }
        ]
      },
      "English": {
        name: "English",
        mastery: idx % 3 === 0 ? "Support" : "Deep",
        evidence: [
          { id: `e-e-${raw.id}-2`, type: "Reflection", content: `Exhibits gorgeous verbal processing and immense vocabulary. Drafting beautiful narrative sentences with the co-teacher's writing templates.`, date: "2026-05-12", author: "Mr. Thomas" }
        ],
        timeline: [
          { period: "Beginning of Year", growth: "Hesitant to organize spelling manually.", level: "Beginning" },
          { period: "May Checkpoint", growth: "Writing continuous paragraphs with speech-to-text aids.", level: "Developing" }
        ]
      },
      "Unit of Inquiry": {
        name: "Unit of Inquiry",
        mastery: "Deep",
        evidence: [
          { id: `e-u-${raw.id}-3`, type: "Project", score: "Outstanding", content: `Designed a brilliant mini-presentation card describing environmental adaptation links in ${raw.sports}.`, date: "2026-05-22", author: "Mr. Thomas" }
        ],
        timeline: [
          { period: "Beginning of Year", growth: "Enthusiastic but passive in groups.", level: "Developing" },
          { period: "May Peak", growth: "Led inquiry-sharing presentation flawlessly.", level: "Mastered" }
        ]
      }
    },
    skills: {
      "Collaborative Teamwork and Social Synergy": skillLv1 as any,
      "Critical Thinking and Analytical Reasoning": skillLv2 as any,
      "Creative Expression and Cognitive Flexibility": skillLv3 as any,
      "Oral and Written Communication Skills": skillLv4 as any,
      "Self-Management and Self-Regulatory Skills": idx % 2 === 0 ? "Proficient" : "Developing",
      "Inquiry-Based Thinking and Curiosity": raw.points > 600 ? "Advanced" : "Developing"
    },
    selHistory: [
      { date: "2026-05-12", mood: "😀 Calm", engagement: 4, regulation: 4, peerRel: 5, note: "Thrived during the transdisciplinary presentation, receiving warm support from peers." },
      { date: "2026-05-19", mood: "😐 Neutral", engagement: 3, regulation: 3, peerRel: 4, note: "Slight spelling fatigue recorded. Needed sensory cushion support in quiet nook." }
    ],
    coCurricular: [
      { area: `Sports (${raw.sports})`, participation: "Active Representative", passionLevel: "High", confidenceGrowth: "Excellent", notes: "Shows fabulous team coordination and encouraging leadership traits." },
      { area: `Arts & Culture (${raw.cultural})`, participation: "Enthusiastic Performer", passionLevel: "High", confidenceGrowth: "Great", notes: "Loves expressing narratives through audio and creative modeling." }
    ],
    portfolio: [
      { id: `port-${raw.id}-1`, title: `${raw.sports} Adaptive Concept Sketch`, category: "UOI / Inquiry", type: "image", url: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=400&fit=crop&q=80", description: `A creative botanical or vector illustration connecting natural biological ecosystems to ${raw.sports} tactics.`, date: "2026-05-19" }
    ],
    aiInsights: {
      summary: `${raw.preferred} showcases immense developmental potential and high inquiry intelligence. They benefit heavily from verbal and structural planning organizers before tackling continuous written tasks, preventing performance anxiety and boosting self-management.`,
      differentiationStrategies: [
        `Incorporate visual block models, color codes, or storyboards to map out tasks before digits or spelling.`,
        `Allow use of speech-to-text dictation tools or verbal check-ins for complex transdisciplinary assessments.`,
        `Equip with sensory break permissions (3 mins) when noisy group discussions cause spatial distress.`
      ],
      extensionTasks: [
        `Invite ${raw.preferred} to design a digital gravity code simulator representing ${raw.sports} friction rules.`,
        `Incorporate advanced peer tutoring roles to guide younger grades.`
      ],
      studentGoals: [
        `Pre-order at least 4 key concepts on cards before commencing independent spelling folders.`,
        `Ask for a designated quiet nook pause whenever surroundings get overstimulating.`
      ],
      parentHomeSupport: [
        `Engage in lighthearted kitchen fractions (e.g., decorating split biscuit cookies).`,
        `Brainstorm storyline outlines or read-aloud book plots together verbally before typing.`,
        `Celebrate their deep developmental questions, validating effort over mark completions.`
      ]
    }
  };
});

export const initialPendingAssessments: PendingAssessment[] = [
  { id: "pa-1", studentName: "Amyra Rout", subject: "English", taskTitle: "Narrative Writing: 'The Aqueduct Journey'", submittedDate: "2026-05-24", previewText: "A verbal audio file outline paired with 3 written sentences. Needs spelling/structure and narrative rubric review." },
  { id: "pa-2", studentName: "Adarsh Panda", subject: "Mathematics", taskTitle: "Fraction Visual Models Design", submittedDate: "2026-05-25", previewText: "A series of watercolor-designed pizza slice configurations showing fractions. Creative but lacks standard equations." },
  { id: "pa-3", studentName: "Khyatishree Samal", subject: "English", taskTitle: "Critical Analysis: Metaphor Interpretation", submittedDate: "2026-05-23", previewText: "Literal, brief essay. Describes literal actions of characters but completely glosses over artistic metaphor. Check comprehension support." }
];

export const initialParentLogs: ParentCommunicationLog[] = [
  { id: "pl-1", studentName: "Amyra Rout", date: "2026-05-18", type: "Call", focus: "Dysgraphia accommodations feedback", summary: "Discussed using speech-to-text scaffold permissions during English lessons. Mother extremely supportive and thrilled with progress.", outcome: "Mother will configure Google Keyboard voice typing at home on her learning tablet." },
  { id: "pl-2", studentName: "Adarsh Panda", date: "2026-05-22", type: "In-person", focus: "PTM Review & Homework Stress", summary: "Met father regarding arithmetic homework stress. Gave tips on visual grids used in class.", outcome: "Father will use visual groupings (e.g., Lego or coins) at home and avoid abstract speed drill sheets." },
  { id: "pl-3", studentName: "Khyatishree Samal", date: "2026-05-15", type: "Portal Message", focus: "Quiet Area Accommodations", summary: "Father expressed high gratitude for providing ear-defenders and quiet nook permissions.", outcome: "Agreed to continue using ear-defenders during loud school ceremonies and transitions." }
];

export const initialUnitProgress: UnitProgress[] = [
  { id: "u-1", title: "Where We Are in Place and Time: Ancient Civilizations", transdisciplinaryTheme: "Who We Are & Where We Are in Place and Time", subjectIntegrations: ["Social Studies", "Language", "Science", "Visual Arts"], duration: "6 Weeks (Apr-May)", status: "Underway", coveragePercentage: 85 },
  { id: "u-2", title: "How We Express Ourselves: Biological Ecosystems", transdisciplinaryTheme: "How We Express Ourselves", subjectIntegrations: ["Science", "Visual Arts", "Bilingual Literacy"], duration: "5 Weeks (May-Jun)", status: "Underway", coveragePercentage: 65 },
  { id: "u-3", title: "How the World Works: Computational Logic & Automation", transdisciplinaryTheme: "How the World Works", subjectIntegrations: ["Mathematics", "ICT / Digital Literacy", "Inquiry Skills"], duration: "5 Weeks (Jun-Jul)", status: "Planning", coveragePercentage: 15 }
];
