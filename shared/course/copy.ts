/** Exact on-screen copy from LP7 Sales Academy · Module 1. No assessment answer key lives here. */

export const COURSE_SECTIONS = [
  { id: "intro", name: "Introduction" },
  { id: "p1", name: "Part 1 · What is NEPQ?" },
  { id: "p2", name: "Part 2 · The invite-call mindset" },
  { id: "p3", name: "Part 3 · The NEPQ invite-call flow" },
  { id: "p4", name: "Part 4 · Handling registrant objections" },
  { id: "p5", name: "Part 5 · Practice" },
  { id: "assess", name: "Assessment · Check for understanding" },
  { id: "wrap", name: "Key takeaways" },
] as const;

export type CourseSectionId = (typeof COURSE_SECTIONS)[number]["id"];

export const COURSE_SCREEN_IDS = [
  "title",
  "objective",
  "outputs",
  "agenda",
  "howto",
  "s-p1",
  "nepq-def",
  "compare",
  "qc1",
  "s-p2",
  "why-call",
  "mindset",
  "tonality",
  "reflect1",
  "s-p3",
  "flow-overview",
  "flow-1",
  "flow-3",
  "flow-5",
  "flow-7",
  "sample-call",
  "qc2",
  "s-p4",
  "objections",
  "dodont",
  "reflect2",
  "s-p5",
  "practice",
  "assess-intro",
  "quiz1",
  "quiz2",
  "quiz3",
  "quiz4",
  "quiz5",
  "result",
  "takeaways",
] as const;

export type CourseScreenId = (typeof COURSE_SCREEN_IDS)[number];

export const img = (name: string) => `/course/img/${name}.png`;

export const TITLE_COPY = {
  kicker: "LP7 SALES ACADEMY  ·  MODULE 1",
  heading: "NEPQ Selling Foundations",
  subtitle: "Inviting Webinar Registrants with NEPQ",
  based: "Based on the Neuro-Emotional Persuasion Questioning (NEPQ) method by Jeremy Miner",
  start: "Start module  →",
  tagline: "TRAINED HUMANS  ·  WORKING SYSTEMS",
} as const;

export const OBJECTIVE_COPY = {
  kicker: "INTRODUCTION",
  title: "Course objective",
  statement:
    "By the end of this module, LP7 agents will use Jeremy Miner's NEPQ questioning framework to call webinar registrants, reconnect them to why they signed up, and earn a genuine commitment to attend live — without sounding salesy.",
  heading: "Learning objectives — learners will be able to:",
  icon: "ic2_1",
  items: [
    { icon: "ic2_2", title: "Explain NEPQ", body: "Describe what NEPQ is and how it differs from traditional pitch-based selling." },
    { icon: "ic2_3", title: "Run the invite call", body: "Apply the 7 NEPQ stages to a registrant invite call, from connection to commitment." },
    { icon: "ic2_4", title: "Use tonality", body: "Choose the right tone (curious, concerned, playful…) to lower pressure." },
    { icon: "ic2_5", title: "Handle objections", body: 'Respond to "I\'m busy" and "I\'ll watch the replay" with questions, not rebuttals.' },
  ],
} as const;

export const OUTPUTS_COPY = {
  kicker: "INTRODUCTION",
  title: "Expected output by the end of the course",
  items: [
    { icon: "ic3_1", figure: "1", title: "Personalized invite-call script", body: "Your own NEPQ invite-call script for your assigned coach's webinar." },
    { icon: "ic3_2", figure: "3", title: "Recorded practice calls", body: "Three recorded practice calls, self-scored with the NEPQ checklist and sent to your trainer." },
    { icon: "ic3_3", figure: "8/10", title: "Assessment passing score", body: "Minimum score on the 10-item check for understanding at the end of this module." },
    { icon: "ic3_4", figure: "Live", title: "Committed registrants", body: "On live calls, registrants accept a calendar invite and you log their reason in the CRM." },
  ],
} as const;

export const AGENDA_COPY = {
  kicker: "INTRODUCTION",
  title: "What we'll cover",
  tip: "Tip: select a part to jump to it, or use Next to go in order.",
  items: [
    { title: "What is NEPQ?", detail: "From pitching to questioning  ·  5 min", section: "p1" },
    { title: "The invite-call mindset", detail: "Why we call, detachment, tonality  ·  10 min", section: "p2" },
    { title: "The NEPQ invite-call flow", detail: "7 stages and a sample call  ·  15 min", section: "p3" },
    { title: "Handling registrant objections", detail: "Busy, replay, sales call  ·  7 min", section: "p4" },
    { title: "Practice", detail: "Record and self-score a call  ·  10 min", section: "p5" },
    { title: "Assessment", detail: "10-item check for understanding  ·  5 min", section: "assess" },
  ],
} as const;

export const HOWTO_COPY = {
  kicker: "INTRODUCTION",
  title: "How to take this module",
  items: [
    { icon: "ic5_1", title: "Go at your own pace", body: "Plan for about 50 minutes. You can pause and come back at any time." },
    { icon: "ic5_2", title: "Listen to the narration", body: "Each slide has a short voiceover. Read along and replay any slide you need." },
    { icon: "ic5_3", title: "Do the quick checks", body: "When you see a quick check, pause and answer before moving on." },
    { icon: "ic5_4", title: "Complete the practice", body: "Write your script, record practice calls, and self-score them." },
    { icon: "ic5_5", title: "Pass the assessment", body: "Score at least 8 out of 10 to complete the module." },
    { icon: "ic5_6", title: "Submit your work", body: "Send your script and recordings to your trainer for review." },
  ],
} as const;

export const SECTION_SCREENS = {
  "s-p1": { num: "01", title: "Part 1 · What is NEPQ?", subtitle: "Neuro-Emotional Persuasion Questioning" },
  "s-p2": { num: "02", title: "Part 2 · The invite-call mindset", subtitle: "Why we call registrants, and how we show up on the call" },
  "s-p3": { num: "03", title: "Part 3 · The NEPQ invite-call flow", subtitle: "Seven stages, from first hello to a calendar invite accepted" },
  "s-p4": { num: "04", title: "Part 4 · Handling registrant objections", subtitle: "Respond with questions, not rebuttals" },
  "s-p5": { num: "05", title: "Part 5 · Practice", subtitle: "Write it, record it, and score it until it feels natural" },
} as const;

export const NEPQ_DEF_COPY = {
  kicker: "PART 1 OF 5  ·  WHAT IS NEPQ?",
  title: "NEPQ in one sentence",
  mark: "NEPQ",
  expansion: "Neuro-Emotional Persuasion Questioning",
  definition:
    "A questioning-based approach to selling, created by Jeremy Miner, where the prospect talks themselves into action — because people trust their own conclusions more than a salesperson's claims.",
  principles: [
    { icon: "ic7_1", title: "Questions over pitches", body: "We ask more than we tell. The registrant does most of the talking." },
    { icon: "ic7_2", title: "Self-persuasion", body: "When they say why the webinar matters, they believe it." },
    { icon: "ic7_3", title: "Emotion first, logic second", body: "People act on how they feel, then justify it with logic." },
  ],
} as const;

export const COMPARE_COPY = {
  kicker: "PART 1 OF 5  ·  WHAT IS NEPQ?",
  title: "Old-model selling vs NEPQ",
  left: "Old-model selling",
  right: "NEPQ approach",
  leftIcon: "ic8_1",
  rightIcon: "ic8_2",
  reveal: "Tap to reveal the NEPQ approach",
  revealAll: "Reveal all",
  hideAll: "Hide all",
  rows: [
    ["Talks about the coach and the offer", "Asks about the registrant's situation"],
    ['Pushes: "You have to be there!"', 'Pulls: "How important is it for you to be there?"'],
    ["Creates pressure and urgency", "Stays calm and detached from the outcome"],
    ["Treats objections as battles", "Treats objections as questions to explore"],
    ['Ends with "I\'ll try to make it"', "Ends with a specific, self-owned commitment"],
  ],
} as const;

export const QC1_COPY = {
  kicker: "PART 1 OF 5  ·  WHAT IS NEPQ?",
  title: "Quick check: true or false",
  lead: "Decide whether each statement is true or false.",
  options: ["True", "False"],
  items: [
    { prompt: "NEPQ stands for Neuro-Emotional Persuasion Questioning.", answer: 0 },
    { prompt: "In NEPQ, the agent should do most of the talking.", answer: 1 },
    { prompt: "People trust conclusions they reach themselves more than what a salesperson tells them.", answer: 0 },
    { prompt: "Creating pressure and urgency is a core part of NEPQ.", answer: 1 },
  ],
  review: "Review the slides again for any you missed.",
} as const;

export const WHY_CALL_COPY = {
  kicker: "PART 2 OF 5  ·  THE INVITE-CALL MINDSET",
  title: "Why we call webinar registrants",
  registered: "Registered",
  neq: "≠",
  showing: "Showing up",
  gap: "Signing up takes 30 seconds. Showing up live takes an hour of their evening. Our call closes that gap.",
  goalsHeading: "The 3 goals of every invite call",
  goals: [
    { title: 'Reconnect them to their "why"', body: "Get them to say, in their own words, why they registered." },
    { title: "Surface the problem", body: "Help them see the gap the webinar can help close — and what it costs to leave it open." },
    { title: "Secure a specific commitment", body: "Date, time, and calendar invite accepted while you are still on the call." },
  ],
} as const;

export const MINDSET_COPY = {
  kicker: "PART 2 OF 5  ·  THE INVITE-CALL MINDSET",
  title: "The NEPQ mindset",
  items: [
    { icon: "ic13_1", title: "Be the doctor, not the salesperson", body: "A good doctor diagnoses before prescribing. Ask about their situation before mentioning the webinar's content." },
    { icon: "ic13_2", title: "Detached from the outcome", body: 'You\'re not trying to "get" them to attend. You\'re helping them decide if attending is right for them.' },
    { icon: "ic13_3", title: "Listen more than you talk", body: "Aim for the registrant to speak most of the call. Ask, pause, and let silence work." },
  ],
} as const;

export const TONALITY_COPY = {
  kicker: "PART 2 OF 5  ·  THE INVITE-CALL MINDSET",
  title: "Tonality: how you say it matters",
  hint: "Select each tone to see an example line.",
  tap: "Tap to hear the example",
  tones: [
    { name: "Curious", body: "Genuinely wanting to understand.", example: '"What made you sign up?"' },
    { name: "Confused", body: "Gently asking them to clarify.", example: '"Hmm… what do you mean by stuck?"' },
    { name: "Concerned", body: "Showing you care about the impact.", example: '"How long has that been going on?"' },
    { name: "Challenging", body: "Calmly testing how serious they are.", example: '"Is that really a priority for you right now?"' },
    { name: "Playful", body: "Lightening the mood, lowering guard.", example: '"Be honest… how many replays have you actually watched?"' },
  ],
} as const;

export const REFLECT1_COPY = {
  kicker: "PART 2 OF 5  ·  THE INVITE-CALL MINDSET",
  title: "Reflect: you on the call",
  heading: "Pause and reflect",
  intro: "Think about the last time a salesperson called you. Then think about how you sound on your own calls. Write your answers in your notes.",
  icon: "ic15_1",
  prompts: [
    "How did that salesperson make you feel — and why?",
    "Which tone do you use most on your calls today?",
    "Which tone will you practice this week?",
  ],
} as const;

export const STAGES = [
  { name: "Connect", detail: "Lower their guard and ask why they registered", screen: "flow-1" },
  { name: "Situation", detail: "Understand where they are today", screen: "flow-1" },
  { name: "Problem awareness", detail: "Help them name what's not working", screen: "flow-3" },
  { name: "Solution awareness", detail: "Let them picture life with it fixed", screen: "flow-3" },
  { name: "Consequence", detail: "Feel the cost of nothing changing", screen: "flow-5" },
  { name: "Qualify", detail: "Confirm attending live matters to them", screen: "flow-5" },
  { name: "Commit", detail: "Lock in date, time, and calendar invite", screen: "flow-7" },
] as const;

export const STAGE_QUESTIONS = {
  Connect: [
    '"Hi [Name], it\'s [Agent] from [Coach]\'s team. You registered for [Webinar] on [Day], right?"',
    '"I\'m just reaching out because I was curious… what was it about the training that made you want to sign up?"',
    '"What were you hoping to get out of it?"',
  ],
  Situation: [
    '"What are you currently doing to [get clients / grow your business]?"',
    '"How long have you been doing it that way?"',
    '"How\'s that been working for you?"',
  ],
  "Problem awareness": [
    '"What do you feel is holding you back from [goal] right now?"',
    '"How long has that been going on?"',
    '"Has that affected you in other ways — your income, your time, your confidence?"',
  ],
  "Solution awareness": [
    '"If you could solve that, what would be different for you over the next six months?"',
    '"Why is that important to you?"',
    '"What would that mean for you personally?"',
  ],
  Consequence: [
    '"What happens if nothing changes — where does that leave you a year from now?"',
    '"Have you thought about what it costs you to keep doing it the same way?"',
  ],
  Qualify: [
    '"How important is it for you to actually be there live — and why?"',
    '"Is there anything that could get in the way of you joining on [Day] at [Time]?"',
    '"What would you need to move around to make that work?"',
  ],
  Commit: [
    '"Based on what you shared about [their problem, in their words], that\'s exactly what [Coach] is covering on [Day]. Would it make sense to block that time right now while we\'re on the phone?"',
    '"Do you feel this training could help you with [their goal]? Why do you feel that way?"',
  ],
} as const;

export const FLOW_OVERVIEW_COPY = {
  kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
  title: "The 7-stage invite-call flow",
  hint: "Select a stage to open its sample questions.",
  ruleLead: "Rule of thumb: ",
  rule: "never mention the coach's paid offer or price on an invite call. Your only goal is a confident commitment to show up live.",
} as const;

export const FLOW_CARDS = {
  "flow-1": {
    kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
    title: "Stages 1–2: Connect and Situation",
    cards: [
      { num: 1, name: "Connect", sub: 'Disarm them. Skip "How are you today?"', questions: STAGE_QUESTIONS.Connect },
      { num: 2, name: "Situation", sub: "Understand where they are now", questions: STAGE_QUESTIONS.Situation },
    ],
  },
  "flow-3": {
    kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
    title: "Stages 3–4: Problem and Solution Awareness",
    cards: [
      { num: 3, name: "Problem awareness", sub: "Help them name what's not working", questions: STAGE_QUESTIONS["Problem awareness"] },
      { num: 4, name: "Solution awareness", sub: "Let them picture it fixed", questions: STAGE_QUESTIONS["Solution awareness"] },
    ],
  },
  "flow-5": {
    kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
    title: "Stages 5–6: Consequence and Qualify",
    cards: [
      { num: 5, name: "Consequence", sub: "Feel the cost of nothing changing", questions: STAGE_QUESTIONS.Consequence },
      { num: 6, name: "Qualify", sub: "Confirm attending live matters to them", questions: STAGE_QUESTIONS.Qualify },
    ],
  },
} as const;

export const FLOW7_COPY = {
  kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
  title: "Stage 7: Commit — lock it in",
  stage: "Commit",
  transition: "Transition",
  committing: "Committing question",
  transitionQ:
    '"Based on what you shared about [their problem, in their words], that\'s exactly what [Coach] is covering on [Day]. Would it make sense to block that time right now while we\'re on the phone?"',
  committingQ: '"Do you feel this training could help you with [their goal]? Why do you feel that way?"',
  confirm: "Before you hang up, confirm:",
  items: [
    { icon: "ic21_1", text: "Calendar invite sent and accepted on the call" },
    { icon: "ic21_2", text: "Reminder channel confirmed (SMS, email, WhatsApp)" },
    { icon: "ic21_3", text: 'Their "why" repeated back in their own words' },
    { icon: "ic21_4", text: 'Outcome and their "why" logged in the CRM' },
  ],
} as const;

export const SAMPLE_CALL_COPY = {
  kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
  title: "Sample invite call (about 3 minutes)",
  next: "Next line  ▸",
  end: "End of call",
  showAll: "Show whole call",
  replay: "Replay from start",
  lines: [
    { speaker: "Agent", text: "Hi Maria, it's Jay from Coach Sam's team. You registered for Thursday's Scale Your Coaching training, right?", tag: "Connect" },
    { speaker: "Registrant", text: "Oh yeah, I did." },
    { speaker: "Agent", text: "Great. I was just curious… what made you sign up?", tag: "Connect" },
    { speaker: "Registrant", text: "I'm stuck at about five clients and can't seem to get more." },
    { speaker: "Agent", text: "Hmm. How long has it been like that?", tag: "Problem" },
    { speaker: "Registrant", text: "Almost a year now." },
    { speaker: "Agent", text: "And how has that been affecting you?", tag: "Problem" },
    { speaker: "Registrant", text: "Honestly? I'm thinking about going back to a job." },
    { speaker: "Agent", text: "If nothing changes, where does that leave you?", tag: "Consequence" },
    { speaker: "Registrant", text: "Probably back in corporate by summer." },
    { speaker: "Agent", text: "Sam covers exactly that on Thursday. How important is it for you to be there live?", tag: "Qualify" },
    { speaker: "Registrant", text: "Pretty important, actually." },
    { speaker: "Agent", text: "Let's lock it in. I'm sending the calendar invite now — anything that could stop you joining at 8 PM?", tag: "Commit" },
  ],
} as const;

export const QC2_COPY = {
  kicker: "PART 3 OF 5  ·  THE NEPQ INVITE-CALL FLOW",
  title: "Quick check: name that stage",
  lead: "Read each line from an invite call. Which NEPQ stage is it?",
  options: STAGES.map((stage) => stage.name),
  items: [
    { prompt: '"What are you currently doing to get more clients?"', answer: 1 },
    { prompt: '"If nothing changes, where does that leave you a year from now?"', answer: 4 },
    { prompt: '"Just curious, what made you sign up for the training?"', answer: 0 },
    { prompt: '"What do you feel is holding you back right now?"', answer: 2 },
    { prompt: '"Would it make sense to block that time right now while we\'re on the phone?"', answer: 6 },
  ],
  review: "Review the slides again for any you missed.",
} as const;

export const OBJECTIONS_COPY = {
  kicker: "PART 4 OF 5  ·  HANDLING REGISTRANT OBJECTIONS",
  title: "Common registrant objections",
  front: "When they say…",
  back: "You ask…",
  tap: "Tap to flip and see what you ask  ↻",
  flipAll: "Flip all",
  reset: "Reset",
  cards: [
    {
      say: '"I\'m really busy. Not sure I can make it."',
      tone: null,
      ask: [
        '"Totally understand. Just so I know, when you registered, what were you hoping it would help you with?"',
        '"If you missed it, how would that affect [their goal]?"',
      ],
    },
    {
      say: '"I\'ll just watch the replay."',
      tone: "(playful)",
      ask: [
        '"That\'s fair… be honest, how many replays have you saved and actually gone back to?"',
        '"What would be different if you were there live and could ask [Coach] your question?"',
      ],
    },
    {
      say: '"Is this a sales call?"',
      tone: null,
      ask: ['"Ha, fair question. No — I\'m calling to make sure you actually get value from the training you signed up for. Can I ask what made you register?"'],
    },
    {
      say: '"I don\'t remember signing up."',
      tone: null,
      ask: ['"No worries. It was for [Webinar] on [Day], about [topic]. Is [problem] something you\'re working on right now?"'],
    },
  ],
} as const;

export const DODONT_COPY = {
  kicker: "PART 4 OF 5  ·  HANDLING REGISTRANT OBJECTIONS",
  title: "Do's and don'ts on the invite call",
  doIcon: "ic27_1",
  dontIcon: "ic27_2",
  dos: [
    "Ask, then pause and actually listen",
    "Use their exact words when you recap",
    "Keep a calm, curious, unhurried tone",
    "Get a specific commitment: date, time, calendar",
    'Log the outcome and their "why" in the CRM',
  ],
  donts: [
    'Open with "How are you today?"',
    "Pitch the coach's offer or price",
    "Rush to fill silence — let them think",
    'Accept a vague "I\'ll try to make it"',
    "Mention other coaches' offers to a lead",
  ],
} as const;

export const REFLECT2_COPY = {
  kicker: "PART 4 OF 5  ·  HANDLING REGISTRANT OBJECTIONS",
  title: "Reflect: your toughest objection",
  heading: "Pause and reflect",
  intro: "Think of the objection you hear most from registrants. Use what you learned to plan a question-based response.",
  icon: "ic28_1",
  prompts: [
    "Which objection do you hear most often?",
    "What question could you ask instead of arguing?",
    'How will you bring them back to their "why"?',
  ],
} as const;

export const PRACTICE_COPY = {
  kicker: "PART 5 OF 5  ·  PRACTICE",
  title: "Practice activity: record yourself",
  stepsHeading: "Your steps",
  checklistHeading: "Self-score checklist",
  scenarioId: "nepq-webinar-invite",
  steps: [
    { title: "Write your script", body: "Use the 7 stages for your coach's webinar" },
    { title: "Record 3 practice calls", body: "A teammate plays the registrant, about 5 min each" },
    { title: "Self-score each call", body: "Use the checklist on the right" },
    { title: "Submit your work", body: "Send your script and recordings to your trainer" },
  ],
  checklist: [
    'Opened with curiosity, not "How are you?"',
    "Asked why they registered",
    "Asked at least 2 problem-awareness questions",
    "Asked at least 1 consequence question",
    "Matched tonality to the moment",
    "Did not pitch the offer or price",
    "Secured a specific, calendared commitment",
  ],
} as const;

export const ASSESS_INTRO_COPY = {
  title: "Assessment · Check for understanding",
  subtitle: "10 multiple-choice items  ·  Passing score: 8/10",
  begin: "Begin the assessment  →",
} as const;

export const QUIZ_PAGES = [
  { id: "quiz1", title: "Assessment: questions 1–2", indexes: [0, 1] },
  { id: "quiz2", title: "Assessment: questions 3–4", indexes: [2, 3] },
  { id: "quiz3", title: "Assessment: questions 5–6", indexes: [4, 5] },
  { id: "quiz4", title: "Assessment: questions 7–8", indexes: [6, 7] },
  { id: "quiz5", title: "Assessment: questions 9–10", indexes: [8, 9] },
] as const;

export const RESULT_COPY = {
  kicker: "FINAL ASSESSMENT",
  title: "Your result",
  notSubmitted: "You have not submitted the assessment yet.",
  notSubmittedHint: "Answer all 10 questions, then select Submit assessment. Passing score: 8/10.",
  goToQ1: "Go to question 1",
  scoreLabel: "YOUR SCORE",
  passed: "Passed — well done!",
  failed: "Not passed yet",
  passedHint: "You scored at least 8 out of 10. The module is complete.",
  failedHint: "You need at least 8 out of 10 to complete the module. Check the questions marked below, review those topics, and try again.",
  continue: "Continue  →",
  retry: "Retry the assessment",
  gate: "Pass the assessment (8/10) to continue",
} as const;

export const TAKEAWAYS_COPY = {
  title: "Key takeaways",
  items: [
    { title: "Ask, don't tell", body: "Questions move people. Pitches push them away." },
    { title: "Their why beats your why", body: "Let them say why the webinar matters." },
    { title: "Tone carries the message", body: "Curious and calm beats hyped and pushy." },
    { title: "Commit before you hang up", body: "Calendar invite accepted, reason logged." },
  ],
  next: "Next step: submit your script and practice recordings, then continue to Module 2",
  passed: "✓ Assessment passed — this module is complete.",
  needPass: "Pass the assessment (8/10) to complete this module.",
  goAssess: "Go to the assessment",
  review: "Review the module from the start",
} as const;

export const NOTES_PLACEHOLDER = "Write your notes here…";
export const RESUME_TOAST = "Welcome back — resuming where you left off";
export const QC_CORRECT = "✓ Correct";
export const QC_WRONG = "✗ Not quite — try another answer";
export const QUIZ_WRONG = "✗ Not correct — review this topic and retry the assessment.";
export const QUIZ_SEE_RESULT = "See result";
export const QUIZ_SUBMIT = "Submit assessment";
