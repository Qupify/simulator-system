import type { Module } from "../types.ts";

export const pipelines: Module = {
  id: "pipelines",
  title: "Opportunities and pipelines",
  summary:
    "A contact is a person. An opportunity is the deal. The LoyaltyPower7 sales pipeline is how the team sees who is new, who is booked, and who went quiet.",
  level: "Core",
  practice:
    "If your manager asks 'where is the Hale deal?' the answer is a stage, not a shrug. Move the card the same day as the call.",
  lessons: [
    {
      id: "pipelines-map",
      title: "The LoyaltyPower7 sales pipeline",
      minutes: 8,
      objective: "Use one set of stages so the board means the same thing to every rep.",
      steps: [
        {
          title: "Open Opportunities and select the sales pipeline",
          detail:
            "Opportunities shows boards of cards. Choose the pipeline named for new sales, not a client's internal job board and not a fulfillment pipeline. If you do not see it, you are probably in the wrong sub-account or the snapshot was not applied.",
        },
        {
          title: "Learn the stages in order",
          detail:
            "Use these stages and no personal variants: New lead, Connected, Discovery booked, Discovery held, Proposal sent, Won, Lost. Connected means a real conversation. Booked means a time is on a calendar. Held means the meeting happened. Do not skip to Proposal sent because you feel good about a voicemail.",
        },
        {
          title: "Read a card before you drag it",
          detail:
            "Open the card. Check value, owner, expected close, and the contact it is tied to. Value is your best current estimate of the first project or monthly engagement, not a wish. If you do not know, leave a modest number and update it after discovery.",
        },
        {
          title: "One open deal per active pursuit",
          detail:
            "Do not stack three opportunities for the same project because you called three times. One card moves. A second card is for a truly separate offer, and the name should say so.",
        },
      ],
      tips: [
        "Won and Lost are outcomes, not places to hide. A card that sits in Proposal sent for a month needs a task or a loss reason.",
        "Abandoned is for deals that died without a decision if your pipeline includes it. Do not use it because you are tired of looking at the card.",
      ],
    },
    {
      id: "pipelines-move",
      title: "Move the card and write what changed",
      minutes: 8,
      objective: "Update stage, value, and a note so the board matches the last conversation.",
      steps: [
        {
          title: "Create the opportunity if this is a real lead",
          detail:
            "From the contact, add an opportunity. Name it with the business and the offer, such as 'Hale Home Services — follow-up system'. Put it in New lead if you have not talked, or Connected if you already have.",
        },
        {
          title: "Drag only when the definition is met",
          detail:
            "Discovery booked requires an appointment on the calendar, not a vague 'next week'. Discovery held requires that the meeting occurred. Proposal sent means they have the scoped offer in writing. If the meeting no-showed, move it back to Connected and set a task.",
        },
        {
          title: "Update the value when the scope changes",
          detail:
            "If they only want missed-call text-back and not a new site, change the value. The board is a forecast. An inflated value makes the team chase the wrong deals and quote from the wrong story.",
        },
        {
          title: "Close with a reason",
          detail:
            "Won: note what they bought and the start date. Lost: pick a reason you would say out loud, such as timing, price, already has a vendor, or no decision. 'Not interested' with no sentence is how we repeat the same lost deals.",
        },
      ],
      tips: [
        "The note on the opportunity and the note on the contact should not contradict. Put the story on the contact timeline and the commercial update on the card.",
        "Assign the owner who will run the next meeting. A card with no owner does not get a reminder.",
      ],
    },
  ],
  quiz: [
    {
      id: "pi-q1",
      prompt: "You left a voicemail and they have not called back. Which stage is honest?",
      choices: [
        "Proposal sent.",
        "Won.",
        "New lead, with a follow-up task. You have not had a conversation.",
        "Discovery held.",
      ],
      answer: 2,
      explanation:
        "Connected means a real conversation. A voicemail is still New lead plus a task. Do not advance a card to feel productive.",
    },
    {
      id: "pi-q2",
      prompt: "When can you move a card to Discovery booked?",
      choices: [
        "When they said 'maybe next week'.",
        "When an appointment is actually on the calendar.",
        "When you sent a calendar link and hope they click.",
        "When you finished your pitch.",
      ],
      answer: 1,
      explanation:
        "Booked means a time exists. A link with no acceptance stays at Connected, with a task to confirm.",
    },
    {
      id: "pi-q3",
      prompt: "What is the value field for?",
      choices: [
        "Your best current estimate of the deal, updated when the scope changes.",
        "Whatever number looks impressive on the board.",
        "The prospect's personal income.",
        "A required discount.",
      ],
      answer: 0,
      explanation:
        "Value is a forecast. Change it when discovery narrows the offer so the team is not predicting revenue you already know is wrong.",
    },
    {
      id: "pi-q4",
      prompt: "A deal dies because they stayed with their current web person. How do you close the card?",
      choices: [
        "Delete the contact.",
        "Mark it Lost and write that reason so the next rep can see it.",
        "Leave it in Proposal sent forever.",
        "Mark it Won so the board looks full.",
      ],
      answer: 1,
      explanation:
        "Lost with a real reason is useful. The next conversation with that owner, or the next owner like them, should not start from zero.",
    },
  ],
};
