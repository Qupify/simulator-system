import type { Module } from "../types.ts";

export const workflows: Module = {
  id: "workflows",
  title: "Workflows and automation basics",
  summary:
    "A workflow is a published set of triggers and actions. Sales should know what already fires when a lead arrives, and what must stay a human conversation.",
  level: "Core",
  practice:
    "Do not promise 'our system texts them instantly' if you have not seen that workflow published in this sub-account. Look, then claim.",
  lessons: [
    {
      id: "workflows-anatomy",
      title: "Trigger, filter, action",
      minutes: 9,
      objective: "Read a workflow well enough to explain it without opening the builder on a sales call.",
      steps: [
        {
          title: "Open Automation, then Workflows",
          detail:
            "You will see drafts and published workflows. Published is what is live. Draft is a drawing. On a call, only describe what is published. If the status is draft, it is not texting anyone.",
        },
        {
          title: "Name the trigger in a sentence",
          detail:
            "A trigger is the event that starts it: form submitted, tag added, appointment booked, pipeline stage changed, inbound message, or a missed call. If you cannot say the trigger out loud, you do not understand the automation yet.",
        },
        {
          title: "Find the filter before the first text",
          detail:
            "Filters stop the wrong people from getting the message. A speed-to-lead workflow should not text someone who already has an appointment, and it should respect DND. If there is no filter and no DND check, treat that as a bug and tell the person who builds, not the prospect.",
        },
        {
          title: "Read the actions as a timeline",
          detail:
            "Typical actions: send SMS, send email, wait, if/else, add tag, create opportunity, internal notification, add to campaign. Walk them in order, including the waits. 'We nurture for a week' is only true if the waits and messages are actually there.",
        },
      ],
      tips: [
        "Never edit a published workflow in the middle of a demo to 'make it look cooler'. You can fire messages to real contacts.",
        "If/else branches are where leads silently drop. Read both sides.",
      ],
    },
    {
      id: "workflows-human",
      title: "Speed-to-lead, and what stays human",
      minutes: 8,
      objective: "Explain the new-lead workflow and keep the sales conversation out of the automation.",
      steps: [
        {
          title: "Know the speed-to-lead path",
          detail:
            "For a LoyaltyPower7 client, the usual promise is: a new lead hits a form or a missed call, a workflow texts them within a minute, alerts the owner, and creates or updates the contact. Your job is to know whether that workflow is published here, and to call the lead yourself when the deal is yours.",
        },
        {
          title: "Do not duplicate the robot",
          detail:
            "If the workflow already sent 'We got your request', your call should not repeat that sentence. Reference it: 'You should have a text from us. I'm the person who actually talks through it.' Then ask a question the automation cannot ask.",
        },
        {
          title: "Keep judgment on the phone",
          detail:
            "Automations can confirm, remind, and nudge. They should not negotiate price, handle an angry owner, or decide a deal is lost. If you are tempted to build a workflow that argues, write a task for a human instead.",
        },
        {
          title: "Test with a contact you control",
          detail:
            "When you are asked to prove a workflow, use a test contact with your own phone, tag it so you can find it, and submit the form. Watch Conversations. Delete or tag the test contact when you are done so it never lands on a call list.",
        },
      ],
      tips: [
        "A wait step of '1 minute' still depends on the trigger firing. If the form is not connected, nothing starts.",
        "Internal notifications go to the team. Customer SMS goes to the lead. Read the 'to' field before you admire the copy.",
      ],
    },
  ],
  quiz: [
    {
      id: "wf-q1",
      prompt: "A workflow is in Draft. What can you tell a prospect?",
      choices: [
        "It is already texting their leads.",
        "It is not live. Only a published workflow runs.",
        "Draft means it runs on weekdays.",
        "Draft sends email but not SMS.",
      ],
      answer: 1,
      explanation:
        "Draft is not running. Do not sell an automation you have not seen published.",
    },
    {
      id: "wf-q2",
      prompt: "What is a trigger?",
      choices: [
        "The event that starts the workflow, such as a form submit or a booked appointment.",
        "The discount at the end of a funnel.",
        "The rep assigned to the contact.",
        "A Smart List export.",
      ],
      answer: 0,
      explanation:
        "The trigger is the starting event. Actions are what happen after, often with waits and filters in between.",
    },
    {
      id: "wf-q3",
      prompt: "The speed-to-lead text already went out. How should you open the call?",
      choices: [
        "Read the same text to them again, word for word.",
        "Refer to the text and ask a question a workflow cannot ask.",
        "Apologize for the text and promise no more automation.",
        "Ignore the lead until they reply to the text.",
      ],
      answer: 1,
      explanation:
        "Automation buys the minute. You use it. Reference the text, then have the human conversation.",
    },
    {
      id: "wf-q4",
      prompt: "Which job should stay with a person, not a workflow?",
      choices: [
        "Sending an appointment reminder.",
        "Negotiating price with an unhappy owner.",
        "Adding a tag when a form is submitted.",
        "Notifying the team that a lead arrived.",
      ],
      answer: 1,
      explanation:
        "Reminders, tags, and alerts are workflow work. Price and conflict need a person who can listen.",
    },
  ],
};
