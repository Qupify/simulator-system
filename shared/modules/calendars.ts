import type { Module } from "../types.ts";

export const calendars: Module = {
  id: "calendars",
  title: "Calendars and booking the appointment",
  summary:
    "A calendar link is a product, not a shrug. You still offer a specific time on the phone. The calendar is how it gets confirmed, reminded, and kept.",
  level: "Core",
  practice:
    "The fastest way to lose a yes is 'what does your week look like?' Offer two times, book the one they pick, and let the confirmation workflow do the rest.",
  lessons: [
    {
      id: "calendars-links",
      title: "How a booking link actually works",
      minutes: 8,
      objective: "Know what the prospect sees and what must be true before you send a link.",
      steps: [
        {
          title: "Open Calendars and pick the sales calendar",
          detail:
            "Use the calendar meant for discovery or demos, not a client's patient or job calendar. Check the meeting length, the buffer between meetings, and the hours. A 15-minute discovery that is configured as 60 minutes will scare people off the page.",
        },
        {
          title: "Check timezone, location, and notice",
          detail:
            "The slot they see is in their timezone only if the calendar and the business profile agree. Location should say phone, Zoom, or an address. Minimum notice should stop someone booking you in eight minutes unless you truly want that.",
        },
        {
          title: "Know round-robin versus a personal calendar",
          detail:
            "A personal calendar books you. Round-robin hands the meeting to the next available rep. If you promised 'you will meet me', send your calendar. If the team shares demos, say that out loud so the owner is not surprised by a new face.",
        },
        {
          title: "Send the link only after you have named a time",
          detail:
            "On the call: 'Thursday at 7:30am or Friday at 12:15. I'll book Thursday unless you prefer Friday.' Then book it yourself while they are on the phone, or send the link as a backup if they insist on clicking. A naked link with no time is a maybe.",
        },
      ],
      tips: [
        "Preview the booking page in a private window before a demo day. Broken hours are embarrassing live.",
        "If the only open slots are when they said they are with customers, adjust the offer. Do not make them hunt.",
      ],
    },
    {
      id: "calendars-hold",
      title: "Confirmations, reminders, and no-shows",
      minutes: 8,
      objective: "Use the booking to hold the meeting, and recover the same day when they miss it.",
      steps: [
        {
          title: "Confirm what the workflow will send",
          detail:
            "A healthy calendar triggers a confirmation and at least one reminder. You should know the wording well enough to say 'you'll get a text confirmation in a minute'. If nothing arrives while you are still on the phone, the workflow or the phone field is wrong. Fix it before you hang up.",
        },
        {
          title: "Put the agenda in the appointment",
          detail:
            "Title the meeting with their business and the purpose: 'Alvarez Dental — 15 min missed-call review'. Notes on the appointment are the three questions you still owe. The reminder should not be the first time they remember why they agreed.",
        },
        {
          title: "Move the pipeline when the booking exists",
          detail:
            "Appointment created means Discovery booked, if that is what the meeting is. The calendar and the opportunity are a pair. A full calendar with a board stuck on New lead means the team is lying to itself in one of those places.",
        },
        {
          title: "Treat a no-show as a same-day task",
          detail:
            "If they miss it, call and text once the same day while the commitment is fresh. Move the card back to Connected. Offer one new time, not an open-ended reschedule. A second no-show becomes a task for later in the week, not a third cheerful 'just checking in' that morning.",
        },
      ],
      tips: [
        "Ask them to accept the invite or reply YES to the text. Silence plus a calendar hold is how no-shows happen.",
        "Do not book over a block you need for prep. Buffers exist so you are not panting into the next call.",
      ],
    },
  ],
  quiz: [
    {
      id: "ca-q1",
      prompt: "The owner says they are interested. What do you do with the calendar?",
      choices: [
        "Tell them to find a time whenever and send a bare link.",
        "Offer two specific times, book one, and make sure a confirmation can send.",
        "Ask them to email you their whole week.",
        "Wait until they bring up scheduling.",
      ],
      answer: 1,
      explanation:
        "You propose the time. The link or the booking widget records it and the reminder workflow protects it. An open-ended link is a stall.",
    },
    {
      id: "ca-q2",
      prompt: "You promised the owner they would meet you, but the link is a round-robin. What is wrong?",
      choices: [
        "Nothing. Round-robin always books the person who sent the link.",
        "Round-robin may assign a different rep. Send your calendar or tell them the team shares demos.",
        "Round-robin only works for paid ads.",
        "Personal calendars cannot send reminders.",
      ],
      answer: 1,
      explanation:
        "Round-robin distributes meetings. If you promised your own face, use your calendar or reset the expectation before they accept.",
    },
    {
      id: "ca-q3",
      prompt: "They no-show the discovery. What is the same-day move?",
      choices: [
        "Mark the deal Won so you remember it was important.",
        "Call and text once, move the card back to Connected, and offer one new time.",
        "Delete the appointment and the contact.",
        "Wait a week so you do not seem pushy.",
      ],
      answer: 1,
      explanation:
        "A no-show is a fresh task, not a funeral and not a win. Reach them the same day and put the pipeline back to the stage that matches reality.",
    },
    {
      id: "ca-q4",
      prompt: "Why does timezone matter before you offer 7:30am?",
      choices: [
        "It does not. HighLevel always shows your laptop's clock to the guest.",
        "A wrong business or calendar timezone books the owner at the wrong hour.",
        "Timezones only affect workflows, not calendars.",
        "7:30am is always safe.",
      ],
      answer: 1,
      explanation:
        "Slots are calculated from calendar and business timezone settings. Check them in the pre-call so 7:30 means their morning, not yours.",
    },
  ],
};
