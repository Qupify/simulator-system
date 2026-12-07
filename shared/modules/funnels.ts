import type { Module } from "../types.ts";

export const funnels: Module = {
  id: "funnels",
  title: "Funnels, forms, and surveys",
  summary:
    "A funnel is a set of pages with one job. Forms and surveys are how a stranger becomes a contact. Sales should be able to walk that path without hiding behind jargon.",
  level: "Core",
  practice:
    "On a demo, click the page the way their customer would. Then show the contact that appeared. That is the whole magic trick, and it should take a minute, not twenty.",
  lessons: [
    {
      id: "funnels-walk",
      title: "Walk a funnel without the jargon",
      minutes: 8,
      objective: "Explain a page sequence in the owner's language and click it yourself.",
      steps: [
        {
          title: "Open Sites, then Funnels",
          detail:
            "A funnel is a list of steps: often an opt-in or offer page, sometimes a sales page, then a thank-you or booking page. Websites are broader. If you are showing lead capture, open the funnel, not the whole website tree.",
        },
        {
          title: "Name the job of each step",
          detail:
            "Say it in their words. 'This page offers the free estimate. This page says thanks and puts them on your calendar. This page is where they land if they are not ready.' Avoid 'this is a tripwire upsell with a two-step order form' unless they already talk that way.",
        },
        {
          title: "Click through as a customer",
          detail:
            "Use the preview or the live URL. Submit with a test name you can find again. Watch for a broken button, a form that asks twelve questions, or a thank-you page with no next step. Those are the things an owner feels, and they are fair to point out.",
        },
        {
          title: "Show where the lead landed",
          detail:
            "Switch to Contacts and open the test contact. That is the moment the offer becomes a system: the page did not just say thank you, it created someone you can text. Delete or tag the test when the demo is over.",
        },
      ],
      tips: [
        "If the domain is not connected, do not pretend the public URL works. Show the preview and say what still has to be pointed.",
        "One primary button per page. If you cannot tell which click you want, neither can their customer.",
      ],
    },
    {
      id: "funnels-forms",
      title: "Forms, surveys, and the pipeline",
      minutes: 9,
      objective: "Connect a form to a contact, a tag, a workflow, and a stage.",
      steps: [
        {
          title: "Know form versus survey",
          detail:
            "A form collects contact details and a few qualifying fields. A survey is a longer set of questions, often one per screen. Both can create or update a contact. Use a form when you want the lead fast. Use a survey when the answers change the conversation.",
        },
        {
          title: "Map fields on purpose",
          detail:
            "Every question should map to a standard field or a custom field you will actually read. 'Message' mapped to nothing is a lead with no story. Phone mapped to the phone field is how the workflow knows who to text.",
        },
        {
          title: "Tie the submit to a tag and a workflow",
          detail:
            "On submit, the contact should get a source tag such as src-inbound and the speed-to-lead workflow should be allowed to see them. If the form is not the trigger, find out what is. A pretty page that stores leads in an inbox nobody checks is the problem you are there to replace.",
        },
        {
          title: "Put the calendar on the thank-you step when booking is the goal",
          detail:
            "If the next step is an appointment, the thank-you step embeds the calendar or confirms the time. Then the opportunity moves when the appointment exists. Page, form, workflow, calendar, pipeline. If you can point at each, you can sell the system without a feature tour.",
        },
      ],
      tips: [
        "Ask only what you will use on the first call. Every extra field lowers the submit rate.",
        "Hidden fields are for campaign names, not for secrets. Do not hide a question you need them to answer.",
      ],
    },
  ],
  quiz: [
    {
      id: "fu-q1",
      prompt: "How should you explain a funnel on a sales call?",
      choices: [
        "As a stack of pages, each with one job, in the owner's words.",
        "As a list of every HighLevel feature you remember.",
        "As a replacement for their bookkeeper.",
        "As something only a developer can click.",
      ],
      answer: 0,
      explanation:
        "A funnel is a path: offer, capture, thank-you or booking. Describe the job of each page. Skip the jargon.",
    },
    {
      id: "fu-q2",
      prompt: "What is the clearest way to prove a form works during a demo?",
      choices: [
        "Read the form's HTML.",
        "Submit a test and show the contact that appeared.",
        "Promise it works because the page looks finished.",
        "Export a spreadsheet from 2019.",
      ],
      answer: 1,
      explanation:
        "Submit it. Then open the contact. That is the proof, and it keeps the demo honest.",
    },
    {
      id: "fu-q3",
      prompt: "When is a survey a better fit than a short form?",
      choices: [
        "When you want as many leads as possible and nothing else.",
        "When the answers change how you will talk to them, and you can afford a longer ask.",
        "When you do not know which fields exist.",
        "Never. Surveys cannot create contacts.",
      ],
      answer: 1,
      explanation:
        "Forms are for speed. Surveys are for answers you will use. Both should still create a contact you can reach.",
    },
    {
      id: "fu-q4",
      prompt: "The thank-you page says thanks and nothing else, but the goal is a booked call. What is missing?",
      choices: [
        "A darker background.",
        "The calendar, or a clear confirmation of the time they just chose.",
        "Three more paragraphs about the agency.",
        "A second form that asks the same questions.",
      ],
      answer: 1,
      explanation:
        "If booking is the goal, the step after the form should book or confirm. A dead-end thank-you page drops the lead you just paid to get.",
    },
  ],
};
