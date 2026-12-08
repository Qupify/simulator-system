import type { Module } from "../types.ts";

export const calling: Module = {
  id: "calling",
  title: "Calling in the sub-account",
  summary:
    "Every current way to place and handle a call in HighLevel: the web dialer, the contact record, the manual queue, the mobile app, forwarding, missed-call text, voicemail, recording, and the note you leave after.",
  level: "Core",
  practice:
    "Call a team or internal test number only. A real call spends the sub-account's phone credits. Never dial a customer from practice, and never turn on a text or a voicemail drop that would reach one.",
  lessons: [
    {
      id: "calling-dialer",
      title: "Place a call from the web dialer",
      minutes: 8,
      objective: "Open the browser dialer, confirm the outbound number, and dial.",
      steps: [
        {
          title: "Open the green phone icon",
          detail:
            "The Web Dialer sits on the green phone icon in the top navigation, on most pages. It is the browser softphone. Allow the microphone when the browser asks.",
        },
        {
          title: "Confirm Calling From",
          detail:
            "The Calling From number is what the other person sees. A user limited to assigned data uses their assigned number. Someone with access to all records can open the dropdown and pick the business number. Check it before you dial.",
        },
        {
          title: "Dial from Keypad, Contacts, or Recents",
          detail:
            "Keypad is a number you type. Contacts searches the location. Recents repeats a recent call. Click call only after Calling From is the number you mean. During the call the dialpad can send tones to an IVR menu.",
        },
      ],
      tips: [
        "Set the number's outgoing call timeout to at least 20 seconds under Settings → Phone System → Phone Numbers → Edit Configuration, or the call can die before the phone rings.",
        "Practice on a team extension or a test number. Phone credits are real.",
      ],
    },
    {
      id: "calling-contact",
      title: "Click-to-call on the contact",
      minutes: 6,
      objective: "Start the call from the contact you are looking at, not from a blank keypad.",
      steps: [
        {
          title: "Open the contact first",
          detail:
            "Contacts → search → open the record. The timeline, tags, and last note are the reason you called. Dialing from a blank keypad throws that away.",
        },
        {
          title: "Use Call on that record",
          detail:
            "Use the Call control on the contact, or the phone number on the record, so the dialer opens already tied to that person. On the HighLevel mobile app the same idea is Contacts → the contact → Call.",
        },
        {
          title: "Still check Calling From",
          detail:
            "The contact button does not pick the outbound number for you. Glance at Calling From, then call. If the record is not your practice contact, stop.",
        },
      ],
      tips: ["If two records share a name, call the one that has the conversation history."],
    },
    {
      id: "calling-queue",
      title: "Manual Actions, the power dialer queue",
      minutes: 8,
      objective: "Work the call queue HighLevel still calls a power dialer: Conversations → Manual Actions.",
      steps: [
        {
          title: "Open Manual Actions",
          detail:
            "Conversations → Manual Actions. Each row is a Manual Action to Call that a workflow added. The marketing name is still power dialer. The screen you click is Manual Actions.",
        },
        {
          title: "Let's Start, one contact",
          detail:
            "Click Let's Start on the row that is yours. The dialer opens for that contact. There is no separate Call or call-connect action that dials the list by itself. A workflow only queues the human call.",
        },
        {
          title: "Finish your own row",
          detail:
            "The workflow moves on only when that manual task is deleted from Manual Actions. Calling the contact from somewhere else does not clear it. Delete only the row you created for practice. Leave every other row.",
        },
      ],
      tips: [
        "The workflow path is Automations → Create Workflow → trigger → Manual Action to Call → Publish. Building that workflow is an admin job. Working the queue is the sales job.",
      ],
    },
    {
      id: "calling-mobile",
      title: "Call from the HighLevel mobile app",
      minutes: 7,
      objective: "Place the call in the HighLevel app, including installs that still say LeadConnector.",
      steps: [
        {
          title: "Use the current app",
          detail:
            "Outbound calling on a phone is the HighLevel mobile app. LeadConnector and whitelabel builds are the same app family. The help path is the HighLevel app, not a separate dialer you install beside it.",
        },
        {
          title: "Call from the conversation or the contact",
          detail:
            "Conversations → open the thread → Call in the upper right. Or Contacts → open the contact → Call. A long-press on a contact tile also offers Call. Either way the call stays on that record.",
        },
        {
          title: "Match the sub-account before you hang up",
          detail:
            "Dispositions and notes show up only when the app is in the same sub-account as the call. If you cover more than one location, switch first.",
        },
      ],
      tips: ["The web dialer also runs in a mobile browser. The app is the one with the bottom tabs for Conversations and Contacts."],
    },
    {
      id: "calling-route",
      title: "Browser softphone or a forwarding number",
      minutes: 7,
      objective: "Know which path carries the call: the browser, or a number you forward to.",
      steps: [
        {
          title: "Outbound uses the browser",
          detail:
            "The Web Dialer is the softphone. You talk through the computer's microphone. There is not a second outbound product hiding under the phone icon.",
        },
        {
          title: "Inbound forwarding is on the number",
          detail:
            "To send an incoming call to a handset, open Settings → Phone System → Phone Numbers → Edit Configuration and set forwarding there. That is separate from the dialer you use to call out.",
        },
        {
          title: "Point practice forwarding at a test line",
          detail:
            "A forwarding number that is your personal mobile will ring you for every inbound practice call. Use an internal test number the team owns. Do not forward LP7 Demo to a customer.",
        },
      ],
      tips: ["If the dialer is silent, check the browser microphone, then the gear icon in the dialer for speaker and mic."],
    },
    {
      id: "calling-missed",
      title: "Inbound calls and missed-call text back",
      minutes: 7,
      objective: "See where a missed inbound call turns into a text, and leave that text alone in practice.",
      steps: [
        {
          title: "Open the voice settings",
          detail:
            "Settings → Phone System → Voice → Voicemail & Missed Call Text Back → Missed Call Text Back. The ring timeout on that screen is how long the call rings before it counts as missed. Ten to twenty seconds is the usual range.",
        },
        {
          title: "Read the message before you trust it",
          detail:
            "Customize holds the SMS body. Custom values such as the contact name work only if HighLevel already knows the caller. The text sends from the number they called when that number can send SMS, otherwise from the next eligible number.",
        },
        {
          title: "Do not send a test to a real person",
          detail:
            "The test box on that screen will send a real SMS and spend messaging credits. In practice, read the copy. Do not press the test send toward a customer or your own client list.",
        },
      ],
      tips: ["A very short timeout texts people who would have answered. A very long one leaves them in silence."],
    },
    {
      id: "calling-voicemail",
      title: "Voicemail greeting and a voicemail drop",
      minutes: 8,
      objective: "Separate the greeting callers hear from a ringless drop a workflow would deposit.",
      steps: [
        {
          title: "The greeting is inbound",
          detail:
            "The voicemail greeting plays when an inbound call is not answered. It lives with Voicemail & Missed Call Text Back. Upload an mp3 or wav if you replace the default. That file is not a drop.",
        },
        {
          title: "The drop is a workflow action",
          detail:
            "Ringless voicemail, also called voicemail drop, is a workflow action. It tries to leave audio in voicemail without a normal ring. Delivery depends on the carrier and is not guaranteed. The file HighLevel recommends is mp3 or wav at about 64 kbps.",
        },
        {
          title: "Do not drop one in practice",
          detail:
            "A published drop calls a real number. Leave the action unpublished, or do not add it, unless you are on an internal test contact the team owns. Never drop a message on a customer from this simulator.",
        },
      ],
      tips: ["Company voicemail and a ringless drop solve different jobs. Do not upload the sales pitch as the greeting everyone hears."],
    },
    {
      id: "calling-recording",
      title: "Call recording and the spoken notice",
      minutes: 6,
      objective: "Find recording on the phone number and leave the notice in place.",
      steps: [
        {
          title: "Recording is a number setting",
          detail:
            "Settings → Phone System → Phone Numbers → Edit Configuration. Call Recording is the switch that stores the audio for that number.",
        },
        {
          title: "The notice is part of the call",
          detail:
            "The line people hear, such as this call will be recorded for quality purposes, is edited on that same configuration. Turning the notice off is a legal decision, not a sales shortcut. Leave it on unless the agency has already cleared the change.",
        },
        {
          title: "Do not download someone else's call",
          detail:
            "Recordings on existing contacts are client data. In practice, confirm the switch and the notice. Do not export or play a recording that is not your test call.",
        },
      ],
      tips: ["If you need a clip for coaching, record your own test call to a team number."],
    },
    {
      id: "calling-disposition",
      title: "Log one disposition",
      minutes: 6,
      objective: "After the call, pick the one outcome the team uses.",
      steps: [
        {
          title: "Status and disposition are different",
          detail:
            "Call status is what the system heard: no answer, busy, voicemail, completed. A custom disposition is the business outcome you pick, such as Follow Up or Not Interested. You only get one disposition per call.",
        },
        {
          title: "Pick it on the post-call screen",
          detail:
            "When a web or mobile call ends, the post-call screen lists the dispositions configured for the sub-account. Choose one. The same list is in the HighLevel app and in LeadConnector builds. There is a cap of about ten dispositions on the location.",
        },
        {
          title: "Workflows can listen later",
          detail:
            "A Call Details trigger can branch on that disposition. You do not build that trigger to finish a practice call. You only owe the outcome. Do not add a send action so the workflow will fire.",
        },
      ],
      tips: ["Follow Up means you still owe a next step. Not Interested means you stop. Do not use both."],
    },
    {
      id: "calling-follow-up",
      title: "Write the note and the task",
      minutes: 6,
      objective: "Leave the next person a fact and a dated task, on the contact you called.",
      steps: [
        {
          title: "The note is the call",
          detail:
            "On the contact, add a note with the pain, the constraint, and what you agreed. The mobile app keeps in-call notes on the summary screen after you hang up. Great call is not a note.",
        },
        {
          title: "The task is the clock",
          detail:
            "Add a task with a day and the action, such as callback Thursday with the owner. A disposition of Follow Up without a task is a promise nobody owns.",
        },
        {
          title: "Stay on your practice contact",
          detail:
            "Notes and tasks attach to one record. If you called a test contact, write them there. Do not open another person's record to make the timeline look busy.",
        },
      ],
      tips: ["Name the next appointment in the note even if the calendar booking is a separate step."],
    },
  ],
  quiz: [
    {
      id: "call-q1",
      prompt: "Where do you open the Web Dialer?",
      choices: [
        "The green phone icon in the top navigation.",
        "Settings → Billing.",
        "A workflow action named Call that dials by itself.",
        "The Calendars page.",
      ],
      answer: 0,
      explanation: "The browser softphone is the green phone icon. Confirm Calling From, then use Keypad, Contacts, or Recents.",
    },
    {
      id: "call-q2",
      prompt: "How does a sales agent work the power dialer queue?",
      choices: [
        "Conversations → Manual Actions → Let's Start, then clear only that row when the call is done.",
        "Delete every row in Manual Actions so the board looks empty.",
        "Press a Call action in a workflow and walk away.",
        "Forward the location number to a customer.",
      ],
      answer: 0,
      explanation:
        "Manual Action to Call fills Conversations → Manual Actions. Let's Start opens the dialer. The workflow advances when that task is removed, not when you call from somewhere else.",
    },
    {
      id: "call-q3",
      prompt: "What is safe to do with missed-call text back during practice?",
      choices: [
        "Read the message under Settings → Phone System → Voice, and do not send a test to a real person.",
        "Send the test SMS to the last lead who called.",
        "Turn the timeout to one second so every caller gets a text.",
        "Replace the message with a payment link and send it.",
      ],
      answer: 0,
      explanation: "The test send is a real SMS. Practice stops at reading the path and the copy.",
    },
    {
      id: "call-q4",
      prompt: "Which pair is the right one after a practice call?",
      choices: [
        "One disposition, plus a note and a task on that same contact.",
        "Two dispositions, so both Follow Up and Not Interested are true.",
        "A ringless voicemail drop to the whole Smart List.",
        "A recording download from someone else's call.",
      ],
      answer: 0,
      explanation: "One disposition describes the outcome. The note and the task tell the next person what happened and when to move.",
    },
  ],
};
