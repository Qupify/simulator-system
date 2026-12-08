import type { Module } from "../types.ts";

export const contacts: Module = {
  id: "contacts",
  title: "Contacts and Smart Lists",
  summary:
    "The contact record is the memory of the relationship. Smart Lists are how you decide who to call today without scrolling the whole database.",
  level: "Foundation",
  practice:
    "Before you pitch, you should be able to say where the lead came from and what happened last. If you cannot, you are guessing, and owners can hear it.",
  lessons: [
    {
      id: "contacts-read",
      title: "Read the record before you dial",
      minutes: 8,
      objective: "Pull the five facts that change how you open the call.",
      steps: [
        {
          title: "Open Contacts and search",
          detail:
            "Use the name, then the phone, then the email. Duplicate records are common after a form and a manual add. If you find two, use the one with the conversation history and merge later. Do not text both.",
        },
        {
          title: "Read the header, then the timeline",
          detail:
            "Name, phone, email, owner, tags, and DND status are in the header. DND means do not message that channel. The timeline below is the story: form fills, calls, texts, notes, and appointments. Read the last three entries.",
        },
        {
          title: "Collect five facts",
          detail:
            "Write down, even in your head: source, what they asked for, last touch and who did it, open opportunity stage, and anything they already said no to. Your opener should prove you read at least one of those.",
        },
        {
          title: "Check the phone you will actually dial",
          detail:
            "Mobile and office numbers both show. Call the one on the conversation, not an old landline hiding in additional info. If the number is missing, the next action is to find it, not to 'circle back'.",
        },
      ],
      tips: [
        "If DND is on for SMS, do not 'just try a text'. Call or email, and ask them to opt back in if texting is the right channel.",
        "Custom fields are where campaign names and offer details hide. Open them when the source tag is vague.",
      ],
    },
    {
      id: "contacts-smart-lists",
      title: "Build a Smart List for today's calls",
      minutes: 9,
      objective: "Save a filter you can reuse every morning instead of rebuilding it.",
      steps: [
        {
          title: "Start from Contacts filters",
          detail:
            "Filter to the people you can help today. A useful sales list is small: tag for the source, opportunity stage such as New lead or Connected, and no appointment in the future. Add 'last activity older than a day' if you are cleaning follow-up.",
        },
        {
          title: "Save it as a Smart List",
          detail:
            "Save the filter and name it for the job, not your mood. 'Inbound — not booked' is a Smart List. 'Stuff' is not. Smart Lists update themselves as contacts match or fall out of the filters.",
        },
        {
          title: "Sort by who is slipping",
          detail:
            "Sort by created date for brand-new leads and by last activity for people who went quiet. Work the top of one list until it is done. Switching lists every four minutes is how follow-up dies.",
        },
        {
          title: "Share the list, not a screenshot",
          detail:
            "The team should use the same Smart List names. If you invent a private filter, the next rep will call the same person you just booked. Agree on the names in this training and stick to them.",
        },
      ],
      tips: [
        "A Smart List is a saved filter, not a static export. If you need a frozen group, that is a different job. Don't export to a spreadsheet to 'be safe' and then work the sheet.",
        "Cap the list with a stage filter. 'Everyone with a phone number' is not a call plan.",
      ],
    },
    {
      id: "contacts-add",
      title: "Add a contact cleanly after the conversation",
      minutes: 7,
      objective: "Create a record the next rep can trust without re-asking the owner.",
      steps: [
        {
          title: "Create from the conversation you just had",
          detail:
            "Add Contact. First name, last name, mobile, email, and the business name in the company field. Use the number you actually reached. If they gave a second decision-maker, add that person as their own contact and note the relationship.",
        },
        {
          title: "Set source and tags on the way in",
          detail:
            "Source is how they arrived: call-in, Facebook form, cold, referral. Tags are for the route you will run, such as src-cold or interest-automation. Do both. Source is history. Tags drive lists and workflows.",
        },
        {
          title: "Write a note in plain language",
          detail:
            "Two or three sentences: what hurts, what they asked, what you promised, and the next time. 'Good call' is not a note. 'Misses about five new-patient calls a week. Does not want a new website. Thursday 7:30am discovery.' is a note.",
        },
        {
          title: "Assign an owner",
          detail:
            "The contact owner is who wakes up responsible. If you booked it and someone else will run the demo, say that in the note and assign the owner you agreed on. Unassigned contacts become nobody's job.",
        },
      ],
      tips: [
        "Search before you add. A second record splits the timeline and the texts go to the empty one.",
        "Do not put a credit card, password, or full intake of personal health details in a sales note.",
      ],
    },
    {
      id: "contacts-book",
      title: "Book the appointment on the contact",
      minutes: 7,
      objective: "Add the appointment from the contact record, not from the Calendars page.",
      steps: [
        {
          title: "Open the contact",
          detail:
            "Contacts → search → open the person you just spoke with. Booking starts here so the appointment lands on the record you were looking at.",
        },
        {
          title: "Appointments, then + Add",
          detail:
            "On the contact, open the Appointments tab in the right-hand section and click + Add. That is the contact path. Calendars → a time slot is a different door and is not this step. Conversations uses a calendar icon instead.",
        },
        {
          title: "Pick the calendar, the contact, and the time",
          detail:
            "In the book appointment window, choose the calendar, confirm the contact is still the one you opened, set the title and the start time, then save. If a confirmation can text them, do not save it against a real customer during practice.",
        },
      ],
      tips: [
        "Say the time back in their timezone before you click save. The contact's zone wins over yours.",
      ],
    },
  ],
  quiz: [
    {
      id: "con-q1",
      prompt: "You find two contacts for the same owner. One has texts, one is empty. Which do you use on the call?",
      choices: [
        "The empty one, so the record looks new.",
        "The one with the conversation history, and merge later.",
        "Both. Text one and call the other.",
        "Delete both and start over.",
      ],
      answer: 1,
      explanation:
        "The timeline is the relationship. Work from the record that has it, and clean the duplicate afterward so the next text has one place to land.",
    },
    {
      id: "con-q2",
      prompt: "SMS shows DND. The lead just asked you to text the recap. What do you do?",
      choices: [
        "Text them anyway because they just asked.",
        "Do not text. Call or email, and have them opt back in before you use SMS.",
        "Turn DND off yourself and send the recap.",
        "Text from your personal phone so GHL will not block it.",
      ],
      answer: 1,
      explanation:
        "DND is a compliance flag, not a suggestion. Use a channel that is allowed, and only text after they opt back in through the proper path.",
    },
    {
      id: "con-q3",
      prompt: "What is a Smart List?",
      choices: [
        "A saved set of filters that updates as contacts match.",
        "A one-time CSV export.",
        "A pipeline stage.",
        "A workflow that sends SMS every morning.",
      ],
      answer: 0,
      explanation:
        "Smart Lists are saved filters. Name them for the job, such as inbound leads with no appointment, and work that list.",
    },
    {
      id: "con-q4",
      prompt: "Which note is useful to the next rep?",
      choices: [
        "Great call!!!",
        "Misses after-hours calls. Wife does follow-up at night. Demo tomorrow at 4pm. Does not want a new website.",
        "Call back sometime.",
        "Left a voicemail, they will figure it out.",
      ],
      answer: 1,
      explanation:
        "A note names the pain, the constraint, and the next appointment. The next person should not have to re-discover it.",
    },
  ],
};
