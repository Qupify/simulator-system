export function missionScore(input: { hints: number; mistakes: number; seconds: number; targetSeconds: number }): number {
  const hints = clampCount(input.hints);
  const mistakes = clampCount(input.mistakes);
  const seconds = Math.max(0, Math.round(input.seconds));
  const over = Math.max(0, seconds - input.targetSeconds);
  const timePenalty = Math.min(30, Math.floor(over / 20));
  return Math.max(0, 100 - hints * 10 - mistakes * 8 - timePenalty);
}

function clampCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(20, Math.round(value)));
}
