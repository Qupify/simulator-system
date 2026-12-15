/** LP7 Sales Academy content. Add a module to this list; ids are stored on progress rows. */

export type CourseCard = { title: string; body: string; image?: string };

export type CourseBlock =
  | { kind: "text"; text: string }
  | { kind: "callout"; text: string }
  | { kind: "cards"; items: CourseCard[] }
  | { kind: "compare"; left: string; right: string; leftImage?: string; rightImage?: string; rows: [string, string][] }
  | { kind: "stages"; items: { title: string; detail: string; questions?: string[] }[] }
  | { kind: "dialogue"; lines: { speaker: string; text: string; tag?: string }[] }
  | { kind: "checks"; prompt: string; options: string[]; items: { prompt: string; answer: number }[] }
  | { kind: "prompts"; items: string[] }
  | { kind: "steps"; items: { title: string; body: string }[] }
  | { kind: "split"; leftTitle: string; rightTitle: string; leftImage?: string; rightImage?: string; left: string[]; right: string[] };

export type CourseSlide = {
  id: string;
  title: string;
  /** Narration read by Listen. Built on the server; the client does not send this. */
  transcript: string;
  audio: boolean;
  blocks: CourseBlock[];
};

export type CourseLesson = {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  scenarioId?: string;
  slides: CourseSlide[];
};

export type CourseQuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  /** 0-based index of the correct choice. Stripped before the client sees the quiz. */
  answer: number;
  reviewSlideId: string;
};

export type CourseNarration = { id: string; transcript: string; audio: boolean };

export type CourseModule = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  minutes: number;
  /** Correct answers required, out of quiz.length. */
  passCorrect: number;
  lessons: CourseLesson[];
  quizIntro: string;
  quizNarration: CourseNarration[];
  quiz: CourseQuizQuestion[];
};

const img = (name: string) => `/course/img/${name}.png`;

export const courseModules: CourseModule[] = [
  {
    id: "nepq-m1",
    title: "NEPQ Selling Foundations",
    subtitle: "Inviting Webinar Registrants with NEPQ",
    summary:
      "Module 1 of LP7 Sales Academy. Call people who signed up for a coach's webinar and help them commit to showing up live, using Jeremy Miner's Neuro-Emotional Persuasion Questioning method.",
    minutes: 50,
    passCorrect: 8,
    lessons: [
      {
        id: "intro",
        title: "Introduction",
        minutes: 5,
        summary: "What this module is for, what you will produce, and how to take it.",
        slides: [
          {
            id: "title",
            title: "Welcome",
            audio: true,
            transcript:
              "Welcome to NEPQ Selling Foundations, Module 1: Inviting Webinar Registrants with NEPQ. In this module, you'll learn how to call people who signed up for a coach's webinar and help them commit to showing up live, using Jeremy Miner's Neuro-Emotional Persuasion Questioning method. Let's get started.",
            blocks: [
              { kind: "text", text: "LP7 Sales Academy · Module 1" },
              { kind: "callout", text: "Based on the Neuro-Emotional Persuasion Questioning (NEPQ) method by Jeremy Miner." },
            ],
          },
          {
            id: "objective",
            title: "Course objective",
            audio: true,
            transcript:
              "Here's what this module is for. By the end, you'll be able to call webinar registrants, help them reconnect with why they signed up, and earn a real commitment to attend live, without sounding salesy. To get there, you'll learn four things: what NEPQ is, how to run the invite call stage by stage, how to use your tone of voice, and how to handle the most common objections with questions instead of rebuttals.",
            blocks: [
              {
                kind: "callout",
                text: "By the end of this module, LP7 agents will use Jeremy Miner's NEPQ questioning framework to call webinar registrants, reconnect them to why they signed up, and earn a genuine commitment to attend live — without sounding salesy.",
              },
              {
                kind: "cards",
                items: [
                  { title: "Explain NEPQ", body: "Describe what NEPQ is and how it differs from traditional pitch-based selling.", image: img("ic2_2") },
                  { title: "Run the invite call", body: "Apply the 7 NEPQ stages to a registrant invite call, from connection to commitment.", image: img("ic2_3") },
                  { title: "Use tonality", body: "Choose the right tone (curious, concerned, playful) to lower pressure.", image: img("ic2_4") },
                  { title: "Handle objections", body: 'Respond to "I\'m busy" and "I\'ll watch the replay" with questions, not rebuttals.', image: img("ic2_5") },
                ],
              },
            ],
          },
          {
            id: "outputs",
            title: "Expected output",
            audio: true,
            transcript:
              "Here's what you'll produce by the end of this module. First, your own invite-call script for your assigned coach's webinar. Second, three recorded practice calls that you score yourself and send to your trainer. Third, a score of at least 8 out of 10 on the final assessment. And finally, on your live calls, registrants who accept a calendar invite, with their reason for attending logged in the CRM.",
            blocks: [
              {
                kind: "cards",
                items: [
                  { title: "Personalized invite-call script", body: "Your own NEPQ invite-call script for your assigned coach's webinar.", image: img("ic3_1") },
                  { title: "Recorded practice calls", body: "Three recorded practice calls, self-scored with the NEPQ checklist and sent to your trainer.", image: img("ic3_2") },
                  { title: "Assessment passing score", body: "At least 8 out of 10 on the check for understanding at the end of this module.", image: img("ic3_3") },
                  { title: "Committed registrants", body: "On live calls, registrants accept a calendar invite and you log their reason in the CRM.", image: img("ic3_4") },
                ],
              },
            ],
          },
          {
            id: "agenda",
            title: "What we'll cover",
            audio: true,
            transcript:
              "This module has five parts and a final assessment. We'll start with what NEPQ is, then the mindset for invite calls, then the seven-stage call flow, then objection handling. After that you'll practice, and finish with a short assessment. The whole module takes about fifty minutes.",
            blocks: [
              {
                kind: "steps",
                items: [
                  { title: "What is NEPQ?", body: "From pitching to questioning · 5 min" },
                  { title: "The invite-call mindset", body: "Why we call, detachment, tonality · 10 min" },
                  { title: "The NEPQ invite-call flow", body: "7 stages and a sample call · 15 min" },
                  { title: "Handling registrant objections", body: "Busy, replay, sales call · 7 min" },
                  { title: "Practice", body: "Record and self-score a call · 10 min" },
                  { title: "Assessment", body: "10-item check for understanding · 5 min" },
                ],
              },
            ],
          },
          {
            id: "howto",
            title: "How to take this module",
            audio: true,
            transcript:
              "Before we begin, here's how this module works. Go at your own pace, and pause whenever you need to. Each slide has a short narration. Along the way you'll see quick checks and reflection prompts: stop and answer them before moving on. They help the ideas stick. At the end, you'll complete a practice activity, take the assessment, and send your work to your trainer.",
            blocks: [
              {
                kind: "cards",
                items: [
                  { title: "Go at your own pace", body: "Plan for about 50 minutes. You can pause and come back at any time.", image: img("ic5_1") },
                  { title: "Listen to the narration", body: "Each slide has a short voiceover. Read along and replay any slide you need.", image: img("ic5_2") },
                  { title: "Do the quick checks", body: "When you see a quick check, pause and answer before moving on.", image: img("ic5_3") },
                  { title: "Complete the practice", body: "Write your script, record practice calls, and self-score them.", image: img("ic5_4") },
                  { title: "Pass the assessment", body: "Score at least 8 out of 10 to complete the module.", image: img("ic5_5") },
                  { title: "Submit your work", body: "Send your script and recordings to your trainer for review.", image: img("ic5_6") },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "what-is-nepq",
        title: "Part 1 · What is NEPQ?",
        minutes: 5,
        summary: "The method, how it differs from a pitch, and a true-or-false check.",
        slides: [
          {
            id: "s-p1",
            title: "Part 1 · What is NEPQ?",
            audio: true,
            transcript: "Part 1. What is NEPQ? Let's start with the basics of the method and why it works.",
            blocks: [{ kind: "text", text: "Neuro-Emotional Persuasion Questioning" }],
          },
          {
            id: "nepq-def",
            title: "NEPQ in one sentence",
            audio: true,
            transcript:
              "NEPQ stands for Neuro-Emotional Persuasion Questioning. It was created by sales trainer Jeremy Miner. The big idea is simple: people believe what they say much more than what you tell them. So instead of pitching, you ask questions that help the registrant talk themselves into action. Three principles guide everything: questions over pitches, self-persuasion, and emotion first, logic second.",
            blocks: [
              {
                kind: "callout",
                text: "A questioning-based approach to selling, created by Jeremy Miner, where the prospect talks themselves into action — because people trust their own conclusions more than a salesperson's claims.",
              },
              {
                kind: "cards",
                items: [
                  { title: "Questions over pitches", body: "We ask more than we tell. The registrant does most of the talking.", image: img("ic7_1") },
                  { title: "Self-persuasion", body: "When they say why the webinar matters, they believe it.", image: img("ic7_2") },
                  { title: "Emotion first, logic second", body: "People act on how they feel, then justify it with logic.", image: img("ic7_3") },
                ],
              },
            ],
          },
          {
            id: "compare",
            title: "Old-model selling vs NEPQ",
            audio: true,
            transcript:
              "Compare the two columns. On the left is old-model selling: talking about the offer, pushing, creating pressure, and fighting objections. You've probably received calls like that, and you know how they feel. On the right is NEPQ: asking about the registrant's situation, staying calm, exploring objections with questions, and ending with a commitment the registrant owns.",
            blocks: [
              {
                kind: "compare",
                left: "Old-model selling",
                right: "NEPQ approach",
                leftImage: img("ic8_1"),
                rightImage: img("ic8_2"),
                rows: [
                  ["Talks about the coach and the offer", "Asks about the registrant's situation"],
                  ['Pushes: "You have to be there!"', 'Pulls: "How important is it for you to be there?"'],
                  ["Creates pressure and urgency", "Stays calm and detached from the outcome"],
                  ["Treats objections as battles", "Treats objections as questions to explore"],
                  ['Ends with "I\'ll try to make it"', "Ends with a specific, self-owned commitment"],
                ],
              },
            ],
          },
          {
            id: "qc1",
            title: "Quick check: true or false",
            audio: true,
            transcript:
              "Quick check. Decide whether each statement is true or false. Number 1: NEPQ stands for Neuro-Emotional Persuasion Questioning. Number 2: In NEPQ, the agent should do most of the talking. Number 3: People trust conclusions they reach themselves more than what a salesperson tells them. Number 4: Creating pressure and urgency is a core part of NEPQ. Select True or False for each statement to check your answer.",
            blocks: [
              {
                kind: "checks",
                prompt: "Decide whether each statement is true or false.",
                options: ["True", "False"],
                items: [
                  { prompt: "NEPQ stands for Neuro-Emotional Persuasion Questioning.", answer: 0 },
                  { prompt: "In NEPQ, the agent should do most of the talking.", answer: 1 },
                  { prompt: "People trust conclusions they reach themselves more than what a salesperson tells them.", answer: 0 },
                  { prompt: "Creating pressure and urgency is a core part of NEPQ.", answer: 1 },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "mindset",
        title: "Part 2 · The invite-call mindset",
        minutes: 10,
        summary: "Why the call exists, the three mindset shifts, and the five tones.",
        slides: [
          {
            id: "s-p2",
            title: "Part 2 · The invite-call mindset",
            audio: true,
            transcript: "Part 2. The invite-call mindset. Before we talk about what to say, let's talk about why we call, and how to show up on the call.",
            blocks: [{ kind: "text", text: "Why we call registrants, and how we show up on the call." }],
          },
          {
            id: "why-call",
            title: "Why we call webinar registrants",
            audio: true,
            transcript:
              "Signing up for a webinar takes about thirty seconds. Showing up live takes an hour of someone's evening. That's the gap your call closes. Every invite call has three goals. First, reconnect the registrant to why they signed up, in their own words. Second, help them see the problem the webinar can help with. Third, get a specific commitment: a date, a time, and a calendar invite accepted while you're still on the phone.",
            blocks: [
              { kind: "callout", text: "Signing up takes 30 seconds. Showing up live takes an hour of their evening. Our call closes that gap." },
              {
                kind: "steps",
                items: [
                  { title: 'Reconnect them to their "why"', body: "Get them to say, in their own words, why they registered." },
                  { title: "Surface the problem", body: "Help them see the gap the webinar can help close — and what it costs to leave it open." },
                  { title: "Secure a specific commitment", body: "Date, time, and calendar invite accepted while you are still on the call." },
                ],
              },
            ],
          },
          {
            id: "mindset",
            title: "The NEPQ mindset",
            audio: true,
            transcript:
              "Three mindset shifts make NEPQ work. One: be the doctor, not the salesperson. Diagnose before you prescribe. Two: be detached from the outcome. You're not trying to get them to attend; you're helping them decide if attending is right for them. That lowers pressure and keeps them honest. Three: listen more than you talk. Ask a question, then pause and let them think.",
            blocks: [
              {
                kind: "cards",
                items: [
                  { title: "Be the doctor, not the salesperson", body: "A good doctor diagnoses before prescribing. Ask about their situation before mentioning the webinar's content.", image: img("ic13_1") },
                  { title: "Detached from the outcome", body: "You're not trying to get them to attend. You're helping them decide if attending is right for them.", image: img("ic13_2") },
                  { title: "Listen more than you talk", body: "Aim for the registrant to speak most of the call. Ask, pause, and let silence work.", image: img("ic13_3") },
                ],
              },
            ],
          },
          {
            id: "tonality",
            title: "Tonality: how you say it matters",
            audio: true,
            transcript:
              "How you say something matters as much as what you say. There are five tones to practice. Curious, when you genuinely want to understand. Confused, when you gently ask them to clarify. Concerned, when you show you care about the impact. Challenging, when you calmly test how serious they are. And playful, to lighten the mood and lower their guard. Try reading each example out loud in its tone.",
            blocks: [
              {
                kind: "cards",
                items: [
                  { title: "Curious", body: 'Genuinely wanting to understand. "What made you sign up?"' },
                  { title: "Confused", body: '"Hmm… what do you mean by stuck?"' },
                  { title: "Concerned", body: '"How long has that been going on?"' },
                  { title: "Challenging", body: '"Is that really a priority for you right now?"' },
                  { title: "Playful", body: '"Be honest… how many replays have you actually watched?"' },
                ],
              },
            ],
          },
          {
            id: "reflect1",
            title: "Reflect: you on the call",
            audio: true,
            transcript:
              "Let's pause and reflect. Think about the last time a salesperson called you. How did they make you feel, and why? Now think about your own calls. Which tone do you use most today, and which one will you practice this week? Write your answers down before you continue.",
            blocks: [
              { kind: "text", text: "Think about the last time a salesperson called you. Then think about how you sound on your own calls." },
              {
                kind: "prompts",
                items: [
                  "How did that salesperson make you feel — and why?",
                  "Which tone do you use most on your calls today?",
                  "Which tone will you practice this week?",
                ],
              },
            ],
          },
        ],
      },
      {
        id: "call-flow",
        title: "Part 3 · The NEPQ invite-call flow",
        minutes: 15,
        summary: "Seven stages, the sample questions, a three-minute sample call, and a stage quiz.",
        scenarioId: "nepq-webinar-invite",
        slides: [
          {
            id: "s-p3",
            title: "Part 3 · The NEPQ invite-call flow",
            audio: true,
            transcript: "Part 3. The NEPQ invite-call flow. Now let's walk through the call itself, stage by stage.",
            blocks: [{ kind: "text", text: "Seven stages, from first hello to a calendar invite accepted." }],
          },
          {
            id: "flow-overview",
            title: "The 7-stage invite-call flow",
            audio: true,
            transcript:
              "An NEPQ invite call follows seven stages: Connect, Situation, Problem awareness, Solution awareness, Consequence, Qualify, and Commit. A full call usually takes five to ten minutes, and you won't always need every question. One rule of thumb: never mention the coach's paid offer or price on an invite call. Your only goal is a confident commitment to show up live.",
            blocks: [
              {
                kind: "stages",
                items: [
                  { title: "Connect", detail: "Lower their guard and ask why they registered" },
                  { title: "Situation", detail: "Understand where they are today" },
                  { title: "Problem awareness", detail: "Help them name what's not working" },
                  { title: "Solution awareness", detail: "Let them picture life with it fixed" },
                  { title: "Consequence", detail: "Feel the cost of nothing changing" },
                  { title: "Qualify", detail: "Confirm attending live matters to them" },
                  { title: "Commit", detail: "Lock in date, time, and calendar invite" },
                ],
              },
              {
                kind: "callout",
                text: "Rule of thumb: never mention the coach's paid offer or price on an invite call. Your only goal is a confident commitment to show up live.",
              },
            ],
          },
          {
            id: "flow-1",
            title: "Stages 1–2: Connect and Situation",
            audio: true,
            transcript:
              'Stage one is Connect. Skip the scripted "How are you today?" Instead, remind them they registered, then ask, with curiosity, what made them sign up. Stage two is Situation. Ask two or three short questions to understand where they are today, how long they\'ve been doing it that way, and how it\'s working.',
            blocks: [
              {
                kind: "stages",
                items: [
                  {
                    title: "1. Connect",
                    detail: 'Disarm them. Skip "How are you today?"',
                    questions: [
                      "\"Hi [Name], it's [Agent] from [Coach]'s team. You registered for [Webinar] on [Day], right?\"",
                      "\"I'm just reaching out because I was curious… what was it about the training that made you want to sign up?\"",
                      "\"What were you hoping to get out of it?\"",
                    ],
                  },
                  {
                    title: "2. Situation",
                    detail: "Understand where they are now",
                    questions: [
                      "\"What are you currently doing to [get clients / grow your business]?\"",
                      "\"How long have you been doing it that way?\"",
                      "\"How's that been working for you?\"",
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: "flow-3",
            title: "Stages 3–4: Problem and Solution Awareness",
            audio: true,
            transcript:
              "Stage three is Problem awareness. Help them name what's not working, how long it's been going on, and how it affects them. Use a concerned tone. Stage four is Solution awareness. Let them describe what would be different if they solved it. One of the most powerful questions here is: why is that important to you? Ask it, then wait.",
            blocks: [
              {
                kind: "stages",
                items: [
                  {
                    title: "3. Problem awareness",
                    detail: "Help them name what's not working",
                    questions: [
                      "\"What do you feel is holding you back from [goal] right now?\"",
                      "\"How long has that been going on?\"",
                      "\"Has that affected you in other ways — your income, your time, your confidence?\"",
                    ],
                  },
                  {
                    title: "4. Solution awareness",
                    detail: "Let them picture it fixed",
                    questions: [
                      "\"If you could solve that, what would be different for you over the next six months?\"",
                      "\"Why is that important to you?\"",
                      "\"What would that mean for you personally?\"",
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: "flow-5",
            title: "Stages 5–6: Consequence and Qualify",
            audio: true,
            transcript:
              "Stage five is Consequence. Calmly ask what happens if nothing changes. This helps them feel the cost of staying stuck. Stage six is Qualify. Ask how important it is for them to be there live, and whether anything could get in the way. Surfacing obstacles now, like work shifts or time zones, prevents no-shows later.",
            blocks: [
              {
                kind: "stages",
                items: [
                  {
                    title: "5. Consequence",
                    detail: "Feel the cost of nothing changing",
                    questions: [
                      "\"What happens if nothing changes — where does that leave you a year from now?\"",
                      "\"Have you thought about what it costs you to keep doing it the same way?\"",
                    ],
                  },
                  {
                    title: "6. Qualify",
                    detail: "Confirm attending live matters to them",
                    questions: [
                      "\"How important is it for you to actually be there live — and why?\"",
                      "\"Is there anything that could get in the way of you joining on [Day] at [Time]?\"",
                      "\"What would you need to move around to make that work?\"",
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: "flow-7",
            title: "Stage 7: Commit — lock it in",
            audio: true,
            transcript:
              "Stage seven is Commit. Only move here after they've told you why the webinar matters. Connect their problem, in their words, to what the coach will cover, and suggest blocking the time right now. Before you hang up, confirm four things: the calendar invite is sent and accepted, the reminder channel is set, their reason is repeated back in their words, and the outcome is logged in the CRM.",
            blocks: [
              {
                kind: "stages",
                items: [
                  {
                    title: "7. Commit",
                    detail: "Only after they have told you why the webinar matters.",
                    questions: [
                      "\"Based on what you shared about [their problem, in their words], that's exactly what [Coach] is covering on [Day]. Would it make sense to block that time right now while we're on the phone?\"",
                      "\"Do you feel this training could help you with [their goal]? Why do you feel that way?\"",
                    ],
                  },
                ],
              },
              {
                kind: "steps",
                items: [
                  { title: "Calendar invite", body: "Sent and accepted on the call." },
                  { title: "Reminder", body: "Channel confirmed: SMS, email, or WhatsApp." },
                  { title: "Their why", body: "Repeated back in their own words." },
                  { title: "CRM", body: "Outcome and their why logged." },
                ],
              },
            ],
          },
          {
            id: "sample-call",
            title: "Sample invite call (about 3 minutes)",
            audio: true,
            transcript:
              "Here's a short sample call. Read it through and notice the stage tags beside each agent line. See how the agent asks short questions, lets the registrant do most of the talking, and only mentions the training after the registrant has described their problem and its cost. The names and details here are examples only.",
            blocks: [
              {
                kind: "dialogue",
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
              },
            ],
          },
          {
            id: "qc2",
            title: "Quick check: name that stage",
            audio: true,
            transcript:
              'Quick check. Read each line from an invite call. Which NEPQ stage is it? Number 1: "What are you currently doing to get more clients?" Number 2: "If nothing changes, where does that leave you a year from now?" Number 3: "Just curious, what made you sign up for the training?" Number 4: "What do you feel is holding you back right now?" Number 5: "Would it make sense to block that time right now while we\'re on the phone?" Choose a stage for each line to check your answer.',
            blocks: [
              {
                kind: "checks",
                prompt: "Read each line from an invite call. Which NEPQ stage is it?",
                options: ["Connect", "Situation", "Problem awareness", "Solution awareness", "Consequence", "Qualify", "Commit"],
                items: [
                  { prompt: '"What are you currently doing to get more clients?"', answer: 1 },
                  { prompt: '"If nothing changes, where does that leave you a year from now?"', answer: 4 },
                  { prompt: '"Just curious, what made you sign up for the training?"', answer: 0 },
                  { prompt: '"What do you feel is holding you back right now?"', answer: 2 },
                  { prompt: '"Would it make sense to block that time right now while we\'re on the phone?"', answer: 6 },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "objections",
        title: "Part 4 · Handling registrant objections",
        minutes: 7,
        summary: "Four objections, the do and don't list, and a reflection.",
        slides: [
          {
            id: "s-p4",
            title: "Part 4 · Handling registrant objections",
            audio: true,
            transcript: "Part 4. Handling registrant objections. In NEPQ, an objection is a signal to ask a question, not to argue.",
            blocks: [{ kind: "text", text: "Respond with questions, not rebuttals." }],
          },
          {
            id: "objections",
            title: "Common registrant objections",
            audio: true,
            transcript:
              "Here are four objections you'll hear often. For each one, stay calm, acknowledge it, then ask a question that brings them back to their reason for registering. For example, if they say they'll watch the replay, you can playfully ask how many replays they've actually gone back to, then ask what would be different if they were there live. Only mention a replay if the coach actually offers one.",
            blocks: [
              {
                kind: "stages",
                items: [
                  {
                    title: '"I\'m really busy. Not sure I can make it."',
                    detail: "You ask",
                    questions: [
                      "\"Totally understand. Just so I know, when you registered, what were you hoping it would help you with?\"",
                      "\"If you missed it, how would that affect [their goal]?\"",
                    ],
                  },
                  {
                    title: '"I\'ll just watch the replay." (playful)',
                    detail: "You ask",
                    questions: [
                      "\"That's fair… be honest, how many replays have you saved and actually gone back to?\"",
                      "\"What would be different if you were there live and could ask [Coach] your question?\"",
                    ],
                  },
                  {
                    title: '"Is this a sales call?"',
                    detail: "You ask",
                    questions: [
                      "\"Ha, fair question. No — I'm calling to make sure you actually get value from the training you signed up for. Can I ask what made you register?\"",
                    ],
                  },
                  {
                    title: '"I don\'t remember signing up."',
                    detail: "You ask",
                    questions: [
                      "\"No worries. It was for [Webinar] on [Day], about [topic]. Is [problem] something you're working on right now?\"",
                    ],
                  },
                ],
              },
            ],
          },
          {
            id: "dodont",
            title: "Do's and don'ts on the invite call",
            audio: true,
            transcript:
              "Let's sum up with some do's and don'ts. Do ask, then pause and listen. Do use their exact words when you recap. Do keep a calm, unhurried tone, get a specific commitment, and log the call in the CRM. Don't open with 'How are you today?', don't pitch the offer or price, don't rush to fill silence, and don't accept a vague 'I'll try.' And never mention other coaches' offers to a lead.",
            blocks: [
              {
                kind: "split",
                leftTitle: "Do",
                rightTitle: "Don't",
                leftImage: img("ic27_1"),
                rightImage: img("ic27_2"),
                left: [
                  "Ask, then pause and actually listen",
                  "Use their exact words when you recap",
                  "Keep a calm, curious, unhurried tone",
                  "Get a specific commitment: date, time, calendar",
                  'Log the outcome and their "why" in the CRM',
                ],
                right: [
                  'Open with "How are you today?"',
                  "Pitch the coach's offer or price",
                  "Rush to fill silence — let them think",
                  'Accept a vague "I\'ll try to make it"',
                  "Mention other coaches' offers to a lead",
                ],
              },
            ],
          },
          {
            id: "reflect2",
            title: "Reflect: your toughest objection",
            audio: true,
            transcript:
              "Time to reflect. Think of the objection you hear most often from registrants. Instead of arguing with it, what question could you ask? And how will you bring the registrant back to their own reason for signing up? Write your plan down. You'll use it in your practice calls next.",
            blocks: [
              { kind: "text", text: "Think of the objection you hear most from registrants. Plan a question-based response." },
              {
                kind: "prompts",
                items: [
                  "Which objection do you hear most often?",
                  "What question could you ask instead of arguing?",
                  'How will you bring them back to their "why"?',
                ],
              },
            ],
          },
        ],
      },
      {
        id: "practice",
        title: "Part 5 · Practice",
        minutes: 10,
        summary: "Write the script, then rehearse the invite call with Maria.",
        scenarioId: "nepq-webinar-invite",
        slides: [
          {
            id: "s-p5",
            title: "Part 5 · Practice",
            audio: true,
            transcript: "Part 5. Practice. Now it's your turn to put everything together.",
            blocks: [{ kind: "text", text: "Write it, record it, and score it until it feels natural." }],
          },
          {
            id: "practice",
            title: "Practice activity: record yourself",
            audio: true,
            transcript:
              "Here's your practice activity. First, write your own invite-call script using the seven stages, for your assigned coach's webinar. Next, record three practice calls, with a teammate playing the registrant. After each call, score yourself with the checklist on the right. Finally, send your script and recordings to your trainer for review.",
            blocks: [
              {
                kind: "steps",
                items: [
                  { title: "Write your script", body: "Use the 7 stages for your coach's webinar." },
                  { title: "Record 3 practice calls", body: "A teammate plays the registrant, about 5 minutes each." },
                  { title: "Self-score each call", body: "Use the checklist." },
                  { title: "Submit your work", body: "Send your script and recordings to your trainer." },
                ],
              },
              {
                kind: "split",
                leftTitle: "Self-score checklist",
                rightTitle: "",
                left: [
                  'Opened with curiosity, not "How are you?"',
                  "Asked why they registered",
                  "Asked at least 2 problem-awareness questions",
                  "Asked at least 1 consequence question",
                  "Matched tonality to the moment",
                  "Did not pitch the offer or price",
                  "Secured a specific, calendared commitment",
                ],
                right: [],
              },
            ],
          },
        ],
      },
      {
        id: "takeaways",
        title: "Key takeaways",
        minutes: 3,
        summary: "The four lines to leave with, then the assessment if you have not passed it.",
        slides: [
          {
            id: "takeaways",
            title: "Key takeaways",
            audio: true,
            transcript:
              "Great work. Let's close with four key takeaways. Ask, don't tell. Their why beats your why. Your tone carries the message. And commit before you hang up. Your next step is to submit your script and practice recordings to your trainer. Then continue to Module 2.",
            blocks: [
              {
                kind: "cards",
                items: [
                  { title: "Ask, don't tell", body: "Questions move people. Pitches push them away." },
                  { title: "Their why beats your why", body: "Let them say why the webinar matters." },
                  { title: "Tone carries the message", body: "Curious and calm beats hyped and pushy." },
                  { title: "Commit before you hang up", body: "Calendar invite accepted, reason logged." },
                ],
              },
              { kind: "callout", text: "Next step: submit your script and practice recordings, then continue to Module 2. Pass the assessment (8/10) to complete this module." },
            ],
          },
        ],
      },
    ],
    quizIntro:
      "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
    quizNarration: [
      {
        id: "assess-intro",
        audio: true,
        transcript:
          "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
      },
      {
        id: "quiz1",
        audio: true,
        transcript:
          "Question 1. What does NEPQ stand for? A: Neuro-Emotional Persuasion Questioning. B: New Emotional Prospecting Questions. C: Needs, Emotions, Price, Qualification. D: Neuro-Engaged Pitch Qualification. Question 2. What is the core idea behind NEPQ? A: Present features and benefits early so prospects see value. B: Ask questions that help prospects persuade themselves. C: Create urgency with limited-time pressure. D: Have a ready rebuttal for every objection. Choose one answer for each question.",
      },
      {
        id: "quiz2",
        audio: true,
        transcript:
          'Question 3. Which opener best fits an NEPQ invite call? A: "Hi, how are you doing today?". B: "I\'m calling to tell you about an amazing offer from our coach.". C: "You registered for Thursday\'s training — just curious, what made you sign up?". D: "Are you still coming to the webinar? Yes or no?". Question 4. Which of these is a Problem Awareness question? A: "What do you feel is holding you back from getting more clients?". B: "What time zone are you in?". C: "Would you like me to send you the link?". D: "Have you heard of our coach before?". Choose one answer for each question.',
      },
      {
        id: "quiz3",
        audio: true,
        transcript:
          "Question 5. What is the purpose of Consequence questions? A: To find out the registrant's budget. B: To help the registrant feel the cost of nothing changing. C: To confirm the registrant's email address. D: To explain what the webinar will cover. Question 6. A registrant gives a vague answer. Which tonality best invites them to say more without pressure? A: Challenging. B: Flat and scripted. C: Curious. D: Excited and hyped. Choose one answer for each question.",
      },
      {
        id: "quiz4",
        audio: true,
        transcript:
          'Question 7. A registrant says, "I\'ll just watch the replay." What is the best NEPQ response? A: "Replays aren\'t available, so you have to attend live.". B: "Okay, no problem. Bye!". C: "That\'s fair. What would be different if you were there live and could ask the coach your question?". D: "You\'ll regret it — the bonuses expire!". Question 8. Why does NEPQ stress being detached from the outcome? A: So the agent can end calls faster. B: Because whether they attend doesn\'t matter. C: So the agent doesn\'t need to follow up. D: It lowers pressure, so the registrant stays open and honest. Choose one answer for each question.',
      },
      {
        id: "quiz5",
        audio: true,
        transcript:
          'Question 9. What is the correct order of the NEPQ invite-call stages? A: Connect, Situation, Problem, Solution, Consequence, Qualify, Commit. B: Connect, Commit, Situation, Problem, Consequence, Qualify, Solution. C: Situation, Problem, Connect, Commit, Solution, Consequence, Qualify. D: Problem, Consequence, Connect, Situation, Qualify, Solution, Commit. Question 10. Which is the strongest way to end an invite call? A: "I\'ll try to make it.". B: A calendar invite accepted on the call, plus their reason for attending in their own words. C: A promise to check their email later. D: Agreement to buy the coach\'s program. Choose one answer for each question.',
      },
    ],
    quiz: [
      {
        id: "q1",
        prompt: "What does NEPQ stand for?",
        choices: ["Neuro-Emotional Persuasion Questioning", "New Emotional Prospecting Questions", "Needs, Emotions, Price, Qualification", "Neuro-Engaged Pitch Qualification"],
        answer: 0,
        reviewSlideId: "nepq-def",
      },
      {
        id: "q2",
        prompt: "What is the core idea behind NEPQ?",
        choices: ["Present features and benefits early so prospects see value", "Ask questions that help prospects persuade themselves", "Create urgency with limited-time pressure", "Have a ready rebuttal for every objection"],
        answer: 1,
        reviewSlideId: "nepq-def",
      },
      {
        id: "q3",
        prompt: "Which opener best fits an NEPQ invite call?",
        choices: ['"Hi, how are you doing today?"', '"I\'m calling to tell you about an amazing offer from our coach."', '"You registered for Thursday\'s training — just curious, what made you sign up?"', '"Are you still coming to the webinar? Yes or no?"'],
        answer: 2,
        reviewSlideId: "flow-1",
      },
      {
        id: "q4",
        prompt: "Which of these is a Problem Awareness question?",
        choices: ['"What do you feel is holding you back from getting more clients?"', '"What time zone are you in?"', '"Would you like me to send you the link?"', '"Have you heard of our coach before?"'],
        answer: 0,
        reviewSlideId: "flow-3",
      },
      {
        id: "q5",
        prompt: "What is the purpose of Consequence questions?",
        choices: ["To find out the registrant's budget", "To help the registrant feel the cost of nothing changing", "To confirm the registrant's email address", "To explain what the webinar will cover"],
        answer: 1,
        reviewSlideId: "flow-5",
      },
      {
        id: "q6",
        prompt: "A registrant gives a vague answer. Which tonality best invites them to say more without pressure?",
        choices: ["Challenging", "Flat and scripted", "Curious", "Excited and hyped"],
        answer: 2,
        reviewSlideId: "tonality",
      },
      {
        id: "q7",
        prompt: 'A registrant says, "I\'ll just watch the replay." What is the best NEPQ response?',
        choices: ['"Replays aren\'t available, so you have to attend live."', '"Okay, no problem. Bye!"', '"That\'s fair. What would be different if you were there live and could ask the coach your question?"', '"You\'ll regret it — the bonuses expire!"'],
        answer: 2,
        reviewSlideId: "objections",
      },
      {
        id: "q8",
        prompt: "Why does NEPQ stress being detached from the outcome?",
        choices: ["So the agent can end calls faster", "Because whether they attend doesn't matter", "So the agent doesn't need to follow up", "It lowers pressure, so the registrant stays open and honest"],
        answer: 3,
        reviewSlideId: "mindset",
      },
      {
        id: "q9",
        prompt: "What is the correct order of the NEPQ invite-call stages?",
        choices: [
          "Connect → Situation → Problem → Solution → Consequence → Qualify → Commit",
          "Connect → Commit → Situation → Problem → Consequence → Qualify → Solution",
          "Situation → Problem → Connect → Commit → Solution → Consequence → Qualify",
          "Problem → Consequence → Connect → Situation → Qualify → Solution → Commit",
        ],
        answer: 0,
        reviewSlideId: "flow-overview",
      },
      {
        id: "q10",
        prompt: "Which is the strongest way to end an invite call?",
        choices: ['"I\'ll try to make it."', "A calendar invite accepted on the call, plus their reason for attending in their own words", "A promise to check their email later", "Agreement to buy the coach's program"],
        answer: 1,
        reviewSlideId: "flow-7",
      },
    ],
  },
];

export function getCourseModule(id: string): CourseModule | undefined {
  return courseModules.find((module) => module.id === id);
}

export function findCourseSlide(slideId: string): { module: CourseModule; lesson: CourseLesson; slide: CourseSlide } | undefined {
  for (const module of courseModules) {
    for (const lesson of module.lessons) {
      const slide = lesson.slides.find((item) => item.id === slideId);
      if (slide) return { module, lesson, slide };
    }
  }
  return undefined;
}

export function findCourseNarration(clipId: string): { module: CourseModule; transcript: string } | undefined {
  const slide = findCourseSlide(clipId);
  if (slide) return { module: slide.module, transcript: slide.slide.transcript };
  for (const module of courseModules) {
    const clip = module.quizNarration.find((item) => item.id === clipId);
    if (clip) return { module, transcript: clip.transcript };
  }
  return undefined;
}

export function courseLessonCount(): number {
  return courseModules.reduce((sum, module) => sum + module.lessons.length, 0);
}
