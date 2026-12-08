import type { Module, PublicModule, PublicScenario, Scenario } from "./types.ts";

export function toPublicModule(module: Module): PublicModule {
  return {
    id: module.id,
    title: module.title,
    summary: module.summary,
    level: module.level,
    practice: module.practice,
    lessons: module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      minutes: lesson.minutes,
      objective: lesson.objective,
      steps: lesson.steps,
      tips: lesson.tips,
    })),
    quiz: module.quiz.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      choices: question.choices,
    })),
  };
}

export function toPublicScenario(scenario: Scenario): PublicScenario {
  return {
    id: scenario.id,
    title: scenario.title,
    difficulty: scenario.difficulty,
    minutes: scenario.minutes,
    summary: scenario.summary,
    setting: scenario.setting,
    persona: scenario.persona,
    goals: scenario.goals,
    objectionFocus: scenario.objectionFocus,
  };
}
