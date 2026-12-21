/** LP7 Sales Academy content. Add a module to this list; ids are stored on progress rows. */

import { academyModules } from "./academy-modules.ts";
import { COURSE_SCREEN_IDS, COURSE_SECTIONS, type CourseScreenId, type CourseSectionId } from "./copy.ts";

export type CourseSlide = {
  id: string;
  title: string;
  label?: string;
  sec: string;
  /** Narration read by Listen. Built on the server; the client does not send this. */
  transcript: string;
  audio: boolean;
};

export type CourseSection = { id: string; name: string };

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
  /** Module 1 ships MP3 files. Later modules synthesize speaker notes on the server. */
  audio?: "static" | "tts";
  sections?: readonly CourseSection[];
  lessons: CourseLesson[];
  quizIntro: string;
  quizNarration: CourseNarration[];
  quiz: CourseQuizQuestion[];
};

const slide = (
  id: CourseScreenId,
  sec: CourseSectionId | string,
  title: string,
  transcript: string,
  audio: boolean,
  label?: string,
): CourseSlide => ({ id, sec, title, transcript, audio, label });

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
          slide(
            "title",
            "intro",
            "Welcome",
            "Welcome to NEPQ Selling Foundations, Module 1: Inviting Webinar Registrants with NEPQ. In this module, you'll learn how to call people who signed up for a coach's webinar and help them commit to showing up live, using Jeremy Miner's Neuro-Emotional Persuasion Questioning method. Let's get started.",
            true,
          ),
          slide(
            "objective",
            "intro",
            "Course objective",
            "Here's what this module is for. By the end, you'll be able to call webinar registrants, help them reconnect with why they signed up, and earn a real commitment to attend live, without sounding salesy. To get there, you'll learn four things: what NEPQ is, how to run the invite call stage by stage, how to use your tone of voice, and how to handle the most common objections with questions instead of rebuttals.",
            true,
          ),
          slide(
            "outputs",
            "intro",
            "Expected output",
            "Here's what you'll produce by the end of this module. First, your own invite-call script for your assigned coach's webinar. Second, three recorded practice calls that you score yourself and send to your trainer. Third, a score of at least 8 out of 10 on the final assessment. And finally, on your live calls, registrants who accept a calendar invite, with their reason for attending logged in the CRM.",
            true,
          ),
          slide(
            "agenda",
            "intro",
            "What we'll cover",
            "This module has five parts and a final assessment. We'll start with what NEPQ is, then the mindset for invite calls, then the seven-stage call flow, then objection handling. After that you'll practice, and finish with a short assessment. The whole module takes about fifty minutes.",
            true,
          ),
          slide(
            "howto",
            "intro",
            "How to take this module",
            "Before we begin, here's how this module works. Go at your own pace, and pause whenever you need to. Each slide has a short narration. Along the way you'll see quick checks and reflection prompts: stop and answer them before moving on. They help the ideas stick. At the end, you'll complete a practice activity, take the assessment, and send your work to your trainer.",
            true,
          ),
        ],
      },
      {
        id: "what-is-nepq",
        title: "Part 1 · What is NEPQ?",
        minutes: 5,
        summary: "The method, how it differs from a pitch, and a true-or-false check.",
        slides: [
          slide("s-p1", "p1", "Part 1 · What is NEPQ?", "Part 1. What is NEPQ? Let's start with the basics of the method and why it works.", true),
          slide(
            "nepq-def",
            "p1",
            "NEPQ in one sentence",
            "NEPQ stands for Neuro-Emotional Persuasion Questioning. It was created by sales trainer Jeremy Miner. The big idea is simple: people believe what they say much more than what you tell them. So instead of pitching, you ask questions that help the registrant talk themselves into action. Three principles guide everything: questions over pitches, self-persuasion, and emotion first, logic second.",
            true,
          ),
          slide(
            "compare",
            "p1",
            "Old-model selling vs NEPQ",
            "Compare the two columns. On the left is old-model selling: talking about the offer, pushing, creating pressure, and fighting objections. You've probably received calls like that, and you know how they feel. On the right is NEPQ: asking about the registrant's situation, staying calm, exploring objections with questions, and ending with a commitment the registrant owns.",
            true,
          ),
          slide(
            "qc1",
            "p1",
            "Quick check: true or false",
            "Quick check. Decide whether each statement is true or false. Number 1: NEPQ stands for Neuro-Emotional Persuasion Questioning. Number 2: In NEPQ, the agent should do most of the talking. Number 3: People trust conclusions they reach themselves more than what a salesperson tells them. Number 4: Creating pressure and urgency is a core part of NEPQ. Select True or False for each statement to check your answer.",
            true,
          ),
        ],
      },
      {
        id: "mindset",
        title: "Part 2 · The invite-call mindset",
        minutes: 10,
        summary: "Why the call exists, the three mindset shifts, and the five tones.",
        slides: [
          slide(
            "s-p2",
            "p2",
            "Part 2 · The invite-call mindset",
            "Part 2. The invite-call mindset. Before we talk about what to say, let's talk about why we call, and how to show up on the call.",
            true,
          ),
          slide(
            "why-call",
            "p2",
            "Why we call webinar registrants",
            "Signing up for a webinar takes about thirty seconds. Showing up live takes an hour of someone's evening. That's the gap your call closes. Every invite call has three goals. First, reconnect the registrant to why they signed up, in their own words. Second, help them see the problem the webinar can help with. Third, get a specific commitment: a date, a time, and a calendar invite accepted while you're still on the phone.",
            true,
          ),
          slide(
            "mindset",
            "p2",
            "The NEPQ mindset",
            "Three mindset shifts make NEPQ work. One: be the doctor, not the salesperson. Diagnose before you prescribe. Two: be detached from the outcome. You're not trying to get them to attend; you're helping them decide if attending is right for them. That lowers pressure and keeps them honest. Three: listen more than you talk. Ask a question, then pause and let them think.",
            true,
          ),
          slide(
            "tonality",
            "p2",
            "Tonality: how you say it matters",
            "How you say something matters as much as what you say. There are five tones to practice. Curious, when you genuinely want to understand. Confused, when you gently ask them to clarify. Concerned, when you show you care about the impact. Challenging, when you calmly test how serious they are. And playful, to lighten the mood and lower their guard. Try reading each example out loud in its tone.",
            true,
          ),
          slide(
            "reflect1",
            "p2",
            "Reflect: you on the call",
            "Let's pause and reflect. Think about the last time a salesperson called you. How did they make you feel, and why? Now think about your own calls. Which tone do you use most today, and which one will you practice this week? Write your answers down before you continue.",
            true,
          ),
        ],
      },
      {
        id: "call-flow",
        title: "Part 3 · The NEPQ invite-call flow",
        minutes: 15,
        summary: "Seven stages, the sample questions, a three-minute sample call, and a stage quiz.",
        scenarioId: "nepq-webinar-invite",
        slides: [
          slide("s-p3", "p3", "Part 3 · The NEPQ invite-call flow", "Part 3. The NEPQ invite-call flow. Now let's walk through the call itself, stage by stage.", true),
          slide(
            "flow-overview",
            "p3",
            "The 7-stage invite-call flow",
            "An NEPQ invite call follows seven stages: Connect, Situation, Problem awareness, Solution awareness, Consequence, Qualify, and Commit. A full call usually takes five to ten minutes, and you won't always need every question. One rule of thumb: never mention the coach's paid offer or price on an invite call. Your only goal is a confident commitment to show up live.",
            true,
          ),
          slide(
            "flow-1",
            "p3",
            "Stages 1–2: Connect and Situation",
            'Stage one is Connect. Skip the scripted "How are you today?" Instead, remind them they registered, then ask, with curiosity, what made them sign up. Stage two is Situation. Ask two or three short questions to understand where they are today, how long they\'ve been doing it that way, and how it\'s working.',
            true,
          ),
          slide(
            "flow-3",
            "p3",
            "Stages 3–4: Problem and Solution Awareness",
            "Stage three is Problem awareness. Help them name what's not working, how long it's been going on, and how it affects them. Use a concerned tone. Stage four is Solution awareness. Let them describe what would be different if they solved it. One of the most powerful questions here is: why is that important to you? Ask it, then wait.",
            true,
          ),
          slide(
            "flow-5",
            "p3",
            "Stages 5–6: Consequence and Qualify",
            "Stage five is Consequence. Calmly ask what happens if nothing changes. This helps them feel the cost of staying stuck. Stage six is Qualify. Ask how important it is for them to be there live, and whether anything could get in the way. Surfacing obstacles now, like work shifts or time zones, prevents no-shows later.",
            true,
          ),
          slide(
            "flow-7",
            "p3",
            "Stage 7: Commit — lock it in",
            "Stage seven is Commit. Only move here after they've told you why the webinar matters. Connect their problem, in their words, to what the coach will cover, and suggest blocking the time right now. Before you hang up, confirm four things: the calendar invite is sent and accepted, the reminder channel is set, their reason is repeated back in their words, and the outcome is logged in the CRM.",
            true,
          ),
          slide(
            "sample-call",
            "p3",
            "Sample invite call (about 3 minutes)",
            "Here's a short sample call. Read it through and notice the stage tags beside each agent line. See how the agent asks short questions, lets the registrant do most of the talking, and only mentions the training after the registrant has described their problem and its cost. The names and details here are examples only.",
            true,
          ),
          slide(
            "qc2",
            "p3",
            "Quick check: name that stage",
            'Quick check. Read each line from an invite call. Which NEPQ stage is it? Number 1: "What are you currently doing to get more clients?" Number 2: "If nothing changes, where does that leave you a year from now?" Number 3: "Just curious, what made you sign up for the training?" Number 4: "What do you feel is holding you back right now?" Number 5: "Would it make sense to block that time right now while we\'re on the phone?" Choose a stage for each line to check your answer.',
            true,
          ),
        ],
      },
      {
        id: "objections",
        title: "Part 4 · Handling registrant objections",
        minutes: 7,
        summary: "Four objections, the do and don't list, and a reflection.",
        slides: [
          slide(
            "s-p4",
            "p4",
            "Part 4 · Handling registrant objections",
            "Part 4. Handling registrant objections. In NEPQ, an objection is a signal to ask a question, not to argue.",
            true,
          ),
          slide(
            "objections",
            "p4",
            "Common registrant objections",
            "Here are four objections you'll hear often. For each one, stay calm, acknowledge it, then ask a question that brings them back to their reason for registering. For example, if they say they'll watch the replay, you can playfully ask how many replays they've actually gone back to, then ask what would be different if they were there live. Only mention a replay if the coach actually offers one.",
            true,
          ),
          slide(
            "dodont",
            "p4",
            "Do's and don'ts on the invite call",
            "Let's sum up with some do's and don'ts. Do ask, then pause and listen. Do use their exact words when you recap. Do keep a calm, unhurried tone, get a specific commitment, and log the call in the CRM. Don't open with 'How are you today?', don't pitch the offer or price, don't rush to fill silence, and don't accept a vague 'I'll try.' And never mention other coaches' offers to a lead.",
            true,
          ),
          slide(
            "reflect2",
            "p4",
            "Reflect: your toughest objection",
            "Time to reflect. Think of the objection you hear most often from registrants. Instead of arguing with it, what question could you ask? And how will you bring the registrant back to their own reason for signing up? Write your plan down. You'll use it in your practice calls next.",
            true,
          ),
        ],
      },
      {
        id: "practice",
        title: "Part 5 · Practice",
        minutes: 10,
        summary: "Write the script, then rehearse the invite call with Maria.",
        scenarioId: "nepq-webinar-invite",
        slides: [
          slide("s-p5", "p5", "Part 5 · Practice", "Part 5. Practice. Now it's your turn to put everything together.", true),
          slide(
            "practice",
            "p5",
            "Practice activity: record yourself",
            "Here's your practice activity. First, write your own invite-call script using the seven stages, for your assigned coach's webinar. Next, record three practice calls, with a teammate playing the registrant. After each call, score yourself with the checklist on the right. Finally, send your script and recordings to your trainer for review.",
            true,
          ),
        ],
      },
      {
        id: "assessment",
        title: "Assessment · Check for understanding",
        minutes: 5,
        summary: "Ten multiple-choice items. Eight correct to pass.",
        slides: [
          slide(
            "assess-intro",
            "assess",
            "Assessment · Check for understanding",
            "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
            true,
          ),
          slide(
            "quiz1",
            "assess",
            "Assessment: questions 1–2",
            "Question 1. What does NEPQ stand for? A: Neuro-Emotional Persuasion Questioning. B: New Emotional Prospecting Questions. C: Needs, Emotions, Price, Qualification. D: Neuro-Engaged Pitch Qualification. Question 2. What is the core idea behind NEPQ? A: Present features and benefits early so prospects see value. B: Ask questions that help prospects persuade themselves. C: Create urgency with limited-time pressure. D: Have a ready rebuttal for every objection. Choose one answer for each question.",
            true,
            "Assessment: questions 1–2",
          ),
          slide(
            "quiz2",
            "assess",
            "Assessment: questions 3–4",
            'Question 3. Which opener best fits an NEPQ invite call? A: "Hi, how are you doing today?". B: "I\'m calling to tell you about an amazing offer from our coach.". C: "You registered for Thursday\'s training — just curious, what made you sign up?". D: "Are you still coming to the webinar? Yes or no?". Question 4. Which of these is a Problem Awareness question? A: "What do you feel is holding you back from getting more clients?". B: "What time zone are you in?". C: "Would you like me to send you the link?". D: "Have you heard of our coach before?". Choose one answer for each question.',
            true,
            "Assessment: questions 3–4",
          ),
          slide(
            "quiz3",
            "assess",
            "Assessment: questions 5–6",
            "Question 5. What is the purpose of Consequence questions? A: To find out the registrant's budget. B: To help the registrant feel the cost of nothing changing. C: To confirm the registrant's email address. D: To explain what the webinar will cover. Question 6. A registrant gives a vague answer. Which tonality best invites them to say more without pressure? A: Challenging. B: Flat and scripted. C: Curious. D: Excited and hyped. Choose one answer for each question.",
            true,
            "Assessment: questions 5–6",
          ),
          slide(
            "quiz4",
            "assess",
            "Assessment: questions 7–8",
            'Question 7. A registrant says, "I\'ll just watch the replay." What is the best NEPQ response? A: "Replays aren\'t available, so you have to attend live.". B: "Okay, no problem. Bye!". C: "That\'s fair. What would be different if you were there live and could ask the coach your question?". D: "You\'ll regret it — the bonuses expire!". Question 8. Why does NEPQ stress being detached from the outcome? A: So the agent can end calls faster. B: Because whether they attend doesn\'t matter. C: So the agent doesn\'t need to follow up. D: It lowers pressure, so the registrant stays open and honest. Choose one answer for each question.',
            true,
            "Assessment: questions 7–8",
          ),
          slide(
            "quiz5",
            "assess",
            "Assessment: questions 9–10",
            'Question 9. What is the correct order of the NEPQ invite-call stages? A: Connect → Situation → Problem → Solution → Consequence → Qualify → Commit. B: Connect → Commit → Situation → Problem → Consequence → Qualify → Solution. C: Situation → Problem → Connect → Commit → Solution → Consequence → Qualify. D: Problem → Consequence → Connect → Situation → Qualify → Solution → Commit. Question 10. Which is the strongest way to end an invite call? A: "I\'ll try to make it.". B: A calendar invite accepted on the call, plus their reason for attending in their own words. C: A promise to check their email later. D: Agreement to buy the coach\'s program. Choose one answer for each question.',
            true,
            "Assessment: questions 9–10",
          ),
          slide("result", "assess", "Your assessment result", "", false),
        ],
      },
      {
        id: "takeaways",
        title: "Key takeaways",
        minutes: 3,
        summary: "The four lines to leave with, after the assessment.",
        slides: [
          slide(
            "takeaways",
            "wrap",
            "Key takeaways",
            "Great work. Let's close with four key takeaways. Ask, don't tell. Their why beats your why. Your tone carries the message. And commit before you hang up. Your next step is to submit your script and practice recordings to your trainer. Then continue to Module 2.",
            true,
          ),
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
          'Question 9. What is the correct order of the NEPQ invite-call stages? A: Connect → Situation → Problem → Solution → Consequence → Qualify → Commit. B: Connect → Commit → Situation → Problem → Consequence → Qualify → Solution. C: Situation → Problem → Connect → Commit → Solution → Consequence → Qualify. D: Problem → Consequence → Connect → Situation → Qualify → Solution → Commit. Question 10. Which is the strongest way to end an invite call? A: "I\'ll try to make it.". B: A calendar invite accepted on the call, plus their reason for attending in their own words. C: A promise to check their email later. D: Agreement to buy the coach\'s program. Choose one answer for each question.',
      },
    ],
    audio: "static",
    sections: COURSE_SECTIONS,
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
  ...(academyModules as CourseModule[]),
];

export function getCourseModule(id: string): CourseModule | undefined {
  return courseModules.find((module) => module.id === id);
}

export function courseScreens(module: CourseModule = courseModules[0]!): CourseSlide[] {
  return module.lessons.flatMap((lesson) => lesson.slides);
}

export function findCourseSlide(slideId: string): { module: CourseModule; lesson: CourseLesson; slide: CourseSlide } | undefined {
  for (const module of courseModules) {
    for (const lesson of module.lessons) {
      const found = lesson.slides.find((item) => item.id === slideId);
      if (found) return { module, lesson, slide: found };
    }
  }
  return undefined;
}

export function findCourseNarration(clipId: string): { module: CourseModule; transcript: string } | undefined {
  const found = findCourseSlide(clipId);
  if (found?.slide.transcript) return { module: found.module, transcript: found.slide.transcript };
  for (const module of courseModules) {
    const clip = module.quizNarration.find((item) => item.id === clipId);
    if (clip) return { module, transcript: clip.transcript };
  }
  return undefined;
}

export function courseLessonCount(): number {
  return courseModules.reduce((sum, module) => sum + module.lessons.length, 0);
}

export function courseScreenCount(): number {
  return COURSE_SCREEN_IDS.length;
}

export { COURSE_SCREEN_IDS, COURSE_SECTIONS };
