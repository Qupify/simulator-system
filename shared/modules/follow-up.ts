import type { Module } from "../types.ts";

export const followUp: Module = {
  id: "follow-up",
  title: "Tags, notes, tasks, and follow-up",
  summary:
    "Follow-up is a system, not a mood. Tags sort people, notes remember the truth, and tasks force the next human touch onto a day.",
  level: "Core",
  practice:
    "The rep who 'has it in their head' loses to the rep who can open a list. Your close is only as real as the task or the appointment you created before you hung up.",
  lessons: [
    {
      id: "follow-up-tags",
      title: "Tags the team actually shares",
      minutes: 7,
      objective: "Apply a small shared tag set instead of inventing a new one every call.",
      steps: [
        {
          title: "Use the starter set",
          detail:
            "Source: src-inbound, src-cold, src-referral. Interest: interest-website, interest-funnel, interest-automation. Status: status-nurture, appt-set, appt-show, appt-noshow. Add a tag from this list when it is true. Do not create 'hot!!!' because you are excited.",
        },
        {
          title: "Tag for a route, not a feeling",
          detail:
            "A tag should change what happens next: a Smart List, a workflow, or a report. If no list and no workflow reads the tag, you do not need it. Interest tags can stack. Status tags should be updated when the status changes, not piled on forever.",
        },
        {
          title: "Remove the tag that is no longer true",
          detail:
            "appt-set comes off or is joined by appt-show or appt-noshow after the meeting time. A contact tagged appt-set from March will keep appearing on the wrong list if you never touch it again.",
        },
        {
          title: "Agree before you invent",
          detail:
            "If you need a new tag, say it to the team first. Two names for the same idea splits every Smart List in half and makes workflows miss people.",
        },
      ],
      tips: [
        "Tags are not a substitute for the pipeline stage. Stage is the deal. Tag is a label you can filter.",
        "Spelling counts. src-inbound and src_inbound will not match the same workflow.",
      ],
    },
    {
      id: "follow-up-notes-tasks",
      title: "Notes and tasks before you hang up",
      minutes: 8,
      objective: "Leave a note a teammate can act on and a task with a real due time.",
      steps: [
        {
          title: "Write the note in four parts",
          detail:
            "Pain, constraint, promise, next step. 'Loses trial leads who never book a consult. Wants text reminders, not a new brand. I will send a one-page outline. Working session Tuesday at 9am.' That is enough.",
        },
        {
          title: "Create a task when a human must do something",
          detail:
            "Tasks have a title, a due date, and an owner. 'Send the one-pager' due today is a task. 'Follow up' with no date is a wish. If the next step is an appointment, the calendar holds it and you still task anything you owe before that meeting.",
        },
        {
          title: "Assign the person who will do it",
          detail:
            "If you own the task, assign yourself. If the builder owes a sample page, assign them and tell them. A task on the wrong person is a polite way to drop the ball.",
        },
        {
          title: "Close the task when it is done",
          detail:
            "Open tasks are the morning list. Mark them complete when you send the thing. Do not delete the history. The contact timeline should show that the promise was kept.",
        },
      ],
      tips: [
        "Set the due time, not just the day, when the lead is new. End of day is how inbound leads go cold.",
        "Do not task 'call them' five times for the same morning. One task, then do it.",
      ],
    },
    {
      id: "follow-up-rhythm",
      title: "A seven-day follow-up rhythm",
      minutes: 8,
      objective: "Run the same cadence on every serious lead so effort does not depend on memory.",
      steps: [
        {
          title: "Day 0: reach them while the request is warm",
          detail:
            "Inbound: call and SMS within minutes, not tomorrow morning. Cold: the first conversation is the start. Either way, the same day gets a logged attempt and a note. If you booked a time, the cadence pauses until that meeting. Do not also drip 'just checking in' over an appointment they already accepted.",
        },
        {
          title: "Day 1: call again and send a short email",
          detail:
            "Reference the specific pain, not 'following up on my follow-up'. Offer one time. Email is three lines: what you heard, the result you can help with, the time.",
        },
        {
          title: "Day 3: one useful SMS",
          detail:
            "Bring a single observation. 'Most of the shops we talk to lose the call that comes in while they are on a job. Is that the one that hurts, or is it the no-shows?' One question. No novel.",
        },
        {
          title: "Day 7: a clear breakup",
          detail:
            "Give them an easy no. 'I will close this out on my side. If you want the 15 minutes, reply with a morning that works.' Then mark the task done and either nurture with status-nurture or move the deal to Lost with a reason. Endless 'bumping this up' trains them to ignore you.",
        },
      ],
      tips: [
        "Workflows can carry the reminders. You still make the calls on day 0 and day 1. The human attempts are the ones that book.",
        "A referral does not skip the note. It skips the cold opener. The rhythm still needs a next step.",
      ],
    },
  ],
  quiz: [
    {
      id: "fo-q1",
      prompt: "Which tag belongs on a lead who filled out a form today?",
      choices: [
        "src-inbound",
        "appt-show, even though no meeting exists",
        "A brand-new tag called hot-lead-final-2",
        "No tag. Tags are only for customers.",
      ],
      answer: 0,
      explanation:
        "src-inbound matches the shared source tags. Do not invent a one-off tag, and do not mark an appointment that has not happened.",
    },
    {
      id: "fo-q2",
      prompt: "What makes a task real?",
      choices: [
        "A title, a due date, and an owner.",
        "The word 'follow up' and nothing else.",
        "A tag named task.",
        "A pipeline stage called Task.",
      ],
      answer: 0,
      explanation:
        "A task without a due date and an owner will not show up as someone's work. Write the action, the time, and the person.",
    },
    {
      id: "fo-q3",
      prompt: "They already accepted Thursday's discovery. What should the cadence do?",
      choices: [
        "Keep texting 'just checking in' every day until Thursday.",
        "Pause the extra nudges. The appointment and its reminders hold the next step.",
        "Mark the deal Lost until they show up.",
        "Delete the tasks and the appointment so the record is clean.",
      ],
      answer: 1,
      explanation:
        "Once a time is booked, stop the generic chase. Confirmation and reminders do the holding. Call if they no-show.",
    },
    {
      id: "fo-q4",
      prompt: "What is the point of the day-7 message?",
      choices: [
        "To guilt them into answering.",
        "To give a clear next step or an easy no, then close the loop in the CRM.",
        "To send a longer brochure than day 1.",
        "To add five new tags.",
      ],
      answer: 1,
      explanation:
        "The breakup message respects their time and yours. Either they name a time or you nurture or lose the deal with a reason.",
    },
  ],
};
