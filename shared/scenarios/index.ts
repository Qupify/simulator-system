import type { Scenario } from "../types.ts";
import { closeFitness } from "./close-fitness.ts";
import { coldDental } from "./cold-dental.ts";
import { demoDetail } from "./demo-detail.ts";
import { discoveryTutoring } from "./discovery-tutoring.ts";
import { inboundHvac } from "./inbound-hvac.ts";
import { objectionInfo } from "./objection-info.ts";
import { objectionPartner } from "./objection-partner.ts";
import { objectionPrice } from "./objection-price.ts";
import { nepqCloseHigh } from "./nepq-close-high.ts";
import { nepqCloseLow } from "./nepq-close-low.ts";
import { nepqObjectionDrill } from "./nepq-objection-drill.ts";
import { nepqWebinar } from "./nepq-webinar.ts";
import { objectionWebguy } from "./objection-webguy.ts";

/** Append a scenario here after you add its file. Ids are stored on practice calls, so don't rename them. */
export const scenarios: Scenario[] = [
  coldDental,
  inboundHvac,
  discoveryTutoring,
  demoDetail,
  objectionPrice,
  objectionInfo,
  objectionWebguy,
  objectionPartner,
  closeFitness,
  nepqWebinar,
  nepqCloseLow,
  nepqCloseHigh,
  nepqObjectionDrill,
];

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((scenario) => scenario.id === id);
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}
