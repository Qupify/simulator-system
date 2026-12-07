import type { Module } from "../types.ts";

export const subAccounts: Module = {
  id: "sub-accounts",
  title: "Working in the right sub-account",
  summary:
    "Every LoyaltyPower7 client lives in their own GoHighLevel sub-account. Sales work starts by proving you are in that account, not the agency view and not another client.",
  level: "Foundation",
  practice:
    "On a live call, glance at the switcher before you say the business name out loud. Pitching Alvarez Dental from a plumber's account is how trust dies in the first minute.",
  lessons: [
    {
      id: "sub-accounts-switcher",
      title: "Agency view versus the client sub-account",
      minutes: 8,
      objective:
        "Tell the agency view from a client location, and open the account you are about to talk about.",
      steps: [
        {
          title: "Start at the switcher",
          detail:
            "The control in the top left is the sub-account switcher. If it says something like Agency or shows your internal name, you are not inside a client yet. Click it and search the prospect's business name.",
        },
        {
          title: "Open the location, then stop",
          detail:
            "Select the sub-account and wait until the left navigation reloads. The name in the switcher should match the person you are calling. If two accounts look similar, check the city or the phone number in Settings before you click anything else.",
        },
        {
          title: "Know what the agency view is for",
          detail:
            "The agency view is for your team: snapshots, billing, and which clients exist. It is not where you log a call, move a pipeline card, or text a lead. Client contacts, calendars, and workflows live inside that client's sub-account.",
        },
        {
          title: "If the account does not exist yet",
          detail:
            "A brand-new prospect may not have a sub-account. Do not borrow another client's. Tell your lead that you will work from notes until a location is created, or ask whoever owns snapshots to spin one up from the LoyaltyPower7 sales snapshot before the demo.",
        },
      ],
      tips: [
        "HighLevel moves labels. If a menu item has shifted, use the search in the left nav. The job is the same: be inside the right location.",
        "Never screen-share your agency view on a sales call. Share the prospect's sub-account, or a demo snapshot with fake contacts.",
      ],
    },
    {
      id: "sub-accounts-precall",
      title: "The two-minute pre-call check",
      minutes: 7,
      objective: "Confirm identity, phone, and pipeline before you dial so the call is about them.",
      steps: [
        {
          title: "Read the business profile",
          detail:
            "Settings, then Business Profile. Confirm the business name, phone, website, and timezone. If the timezone is wrong, every appointment you book will be wrong. Fix it or flag it before you offer a time.",
        },
        {
          title: "Find the prospect as a contact",
          detail:
            "Search Contacts for the owner. Open the record. Note the source, tags, last conversation, and any open opportunity. If the record is a front-desk person and the owner is someone else, call the owner and say so.",
        },
        {
          title: "Check the opportunity",
          detail:
            "If a card exists, read the stage and the last note. You should be able to say, in one sentence, why you are calling today. If there is no card and this is an active deal, you will add one after the call, not in the middle of the greeting.",
        },
        {
          title: "Close every other tab that shows a client",
          detail:
            "One sub-account on the screen. If you must keep a script doc open, put it on the other monitor. The habit is: switcher name matches the person who picks up.",
        },
      ],
      tips: [
        "Say the business name early. If they correct you, you still have time to switch accounts before you text the wrong human.",
        "A snapshot is a reusable copy of pipelines, calendars, funnels, and workflows. It is how we stand up a new client. It is not a place you log today's call.",
      ],
    },
  ],
  quiz: [
    {
      id: "sub-q1",
      prompt: "You are about to call a dentist. The switcher still shows the agency view. What do you do?",
      choices: [
        "Stay there. Contacts are shared across the agency.",
        "Search the switcher, open that dentist's sub-account, and confirm the name before you dial.",
        "Open any sub-account that already has a calendar so you can book faster.",
        "Text the lead from the agency view so it logs to every client.",
      ],
      answer: 1,
      explanation:
        "Calls, texts, contacts, and pipeline cards belong to one sub-account. Open the dentist's location and read the switcher before you dial.",
    },
    {
      id: "sub-q2",
      prompt: "What is a snapshot for?",
      choices: [
        "A reusable package of pipelines, funnels, calendars, and workflows you can apply to a sub-account.",
        "The live inbox of every client, combined.",
        "A recording of your last sales call.",
        "The agency billing page.",
      ],
      answer: 0,
      explanation:
        "Snapshots copy a known setup into a location. They are how LoyaltyPower7 starts a client. Daily sales work still happens inside the live sub-account.",
    },
    {
      id: "sub-q3",
      prompt: "Which check belongs in the two minutes before a call?",
      choices: [
        "Rebuild their website theme.",
        "Confirm business name, phone, timezone, and the last note on the contact.",
        "Delete old conversations so the record looks tidy.",
        "Turn off their workflows so nothing sends during the call.",
      ],
      answer: 1,
      explanation:
        "The pre-call check is identity and context: who they are, where they are in the pipeline, and whether the clock you are about to offer is in their timezone.",
    },
    {
      id: "sub-q4",
      prompt: "A prospect has no sub-account yet. What is the safe move on the demo?",
      choices: [
        "Demo another client's live contacts and change the name with your mouse.",
        "Use a demo snapshot with sample data, or take notes until a location exists.",
        "Create the account in the middle of the greeting and improvise the pipeline.",
        "Ask them to share their Facebook login instead.",
      ],
      answer: 1,
      explanation:
        "Never put one client's data on screen for another prospect. Use a demo snapshot or wait until their location exists.",
    },
  ],
};
