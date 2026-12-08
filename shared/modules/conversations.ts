import type { Module } from "../types.ts";

export const conversations: Module = {
  id: "conversations",
  title: "Conversations: SMS, email, and calls",
  summary:
    "The inbox is one thread per person across text, email, and calls. Sales speed comes from answering there, not from a personal phone that nobody else can see.",
  level: "Foundation",
  practice:
    "If it did not happen in Conversations, the team cannot cover you when you are on another call. Log it while the words are still accurate.",
  lessons: [
    {
      id: "conversations-inbox",
      title: "Work the unified inbox",
      minutes: 8,
      objective: "Find unread work, tell channels apart, and keep internal notes off the customer thread.",
      steps: [
        {
          title: "Open Conversations and filter unread",
          detail:
            "The left list is every recent thread. Filter to unread, then to the channel you are handling if the queue is mixed. A red or bold row is someone waiting. Speed-to-lead is measured here, not in your memory.",
        },
        {
          title: "Read the channel before you reply",
          detail:
            "SMS, email, Facebook, Instagram, live chat, and calls can sit in one thread. Match the channel they used. Do not answer a Facebook message with a long email unless you say why you switched.",
        },
        {
          title: "Use an internal note when the customer should not see it",
          detail:
            "There is a difference between a reply and an internal comment. 'Sounds price-sensitive, offer the starter scope' is internal. If you type that in the SMS box, you just sent it to the owner. Check the mode before you hit send.",
        },
        {
          title: "Assign or snooze with a reason",
          detail:
            "If you cannot finish the thread, assign it or leave a note with the next action and a time. Closing the browser is not assigning it. The unread filter should only contain work nobody has touched.",
        },
      ],
      tips: [
        "Search the inbox by phone number when a name search fails. People type nicknames on forms.",
        "On a shared computer, confirm the sub-account again. Inboxes look identical from one client to the next.",
      ],
    },
    {
      id: "conversations-messages",
      title: "SMS and email that sound human",
      minutes: 8,
      objective: "Write a first touch the owner will answer, on the right channel.",
      steps: [
        {
          title: "Lead with why you, why now",
          detail:
            "First line names them and the reason. 'Jordan, it's Alex at LoyaltyPower7. You asked for help getting more jobs booked. Did I catch you with a free minute?' beats a paragraph about our agency.",
        },
        {
          title: "Keep SMS to a text, not a brochure",
          detail:
            "One idea, one question, under a few sentences. No links in the first text unless they asked for the link. If you need to send a recap, ask if email is better, then send a short email with three lines and a time.",
        },
        {
          title: "Write email like a follow-up, not a newsletter",
          detail:
            "Subject is specific: 'Thursday 7:30, missed calls'. Body is what you heard, what you suggest, and the appointment. Leave the template decorations off a sales thread. Attach nothing they did not ask for.",
        },
        {
          title: "Save a snippet only after it has worked twice",
          detail:
            "Snippets are saved replies. Build them for the lines you repeat: a confirmation, a no-show check, a short recap. Edit the name and the detail every time. A snippet that still says another city's name is how you look careless.",
        },
      ],
      tips: [
        "Read it out loud. If you would not say it on the phone, do not text it.",
        "One question mark per message. Two questions get one answer, usually the easier one.",
      ],
    },
    {
      id: "conversations-calls",
      title: "Log the call and the outcome",
      minutes: 7,
      objective: "Make the phone call visible to the rest of the team the same day.",
      steps: [
        {
          title: "Call from the contact when you can",
          detail:
            "Dial from the contact or the conversation so the attempt lands on their timeline. If you used a personal phone, log a manual call the moment you hang up. Include the outcome: talked, voicemail, bad number.",
        },
        {
          title: "Write the result in the call note",
          detail:
            "One or two lines: what they said, the objection, and the next step. If a recording is enabled on the number, do not also paste a transcript of personal details you do not need. The note is the part a teammate will read.",
        },
        {
          title: "Book or task before you leave the record",
          detail:
            "If you agreed to a time, book it on the calendar in this same sitting. If you owe them something and there is no time yet, create a task with a due date. A call without a next action is a call the pipeline will forget.",
        },
        {
          title: "Then move the opportunity",
          detail:
            "Talked and booked a discovery means the card leaves New lead. Voicemail with no booking stays put, and the task carries the follow-up. The conversation and the pipeline should tell the same story.",
        },
      ],
      tips: [
        "Log the voicemail too. 'No answer' three days in a row is a signal. Silence in the CRM looks like nobody tried.",
        "If they ask you not to call again, mark the conversation and the contact. Do not leave that as a mental note.",
      ],
    },
  ],
  quiz: [
    {
      id: "cv-q1",
      prompt: "You want a teammate to see that the owner is price-sensitive, but the owner should not see that sentence. Where does it go?",
      choices: [
        "In the SMS reply box.",
        "In an internal comment or note, not in the customer-facing reply.",
        "In the email subject line.",
        "Nowhere. Say it on the next call only.",
      ],
      answer: 1,
      explanation:
        "Customer replies and internal notes are different modes. Coaching language stays internal so the thread the owner reads stays clean.",
    },
    {
      id: "cv-q2",
      prompt: "What belongs in the first SMS to a new inbound lead?",
      choices: [
        "A full feature list and three links.",
        "Their name, why you are texting, and one easy question.",
        "A discount, so they answer.",
        "Nothing. Wait for them to text again.",
      ],
      answer: 1,
      explanation:
        "The first text earns a reply. Name, reason, one question. Links and feature lists can wait until they are in the conversation.",
    },
    {
      id: "cv-q3",
      prompt: "You called from your personal phone and they booked Thursday. What do you log?",
      choices: [
        "Nothing, because the calendar is enough.",
        "A manual call on the contact, the outcome, a note, and the calendar booking.",
        "A new contact, so the personal call stays private.",
        "Only a task that says 'call again'.",
      ],
      answer: 1,
      explanation:
        "If the dialer did not capture it, log it. The note and the booking together are what the next person trusts.",
    },
    {
      id: "cv-q4",
      prompt: "When should you save a snippet?",
      choices: [
        "For every sentence, so you never type.",
        "After a line has worked more than once, and you still edit the specifics.",
        "Only for promotions.",
        "Never. Snippets are against policy.",
      ],
      answer: 1,
      explanation:
        "Snippets save the lines you repeat. They still need the person's name and situation typed in. A wrong city in a snippet is a trust problem.",
    },
  ],
};
