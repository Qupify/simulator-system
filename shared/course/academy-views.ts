/** On-screen copy for LP7 Sales Academy Modules 2–5. Assessment answer keys are not stored here. */

import { HRIS_VIEWS } from "./hris-views.ts";

export type AcademyView = Record<string, unknown> & { kind: string; title: string };

const ACADEMY_VIEWS_M2_M4: Record<string, AcademyView> = {
  "m2-title": {
    "kind": "title",
    "kicker": "LP7 SALES ACADEMY · MODULE 2",
    "title": "Overview of The Funnel Pros",
    "subtitle": "Who we sell for, how the funnel works, and how the floor runs",
    "based": "Internal training. Do not share coach names, offers or links with leads.",
    "start": "Start module  →",
    "tagline": "TRAINED HUMANS · WORKING SYSTEMS"
  },
  "m2-objective": {
    "kind": "objective",
    "kicker": "INTRODUCTION",
    "title": "Course objective",
    "statement": "By the end of this module, you will understand how The Funnel Pros (TFP) works and where LP7 agents fit in it, so you can join the TFP sales floor ready to sell for any coach you are assigned, accurately and within the rules.",
    "heading": "Learning objectives — you will be able to:",
    "icon": "gold_8c67f920ce",
    "items": [
      {
        "icon": "gold_99f9916866",
        "title": "Explain the partnership",
        "body": "Describe what TFP does and how LP7 supports it."
      },
      {
        "icon": "gold_561bb92b94",
        "title": "Map the funnel",
        "body": "Trace a lead from ad to event to low- and high-ticket offers."
      },
      {
        "icon": "gold_e91566727a",
        "title": "Know the coaches",
        "body": "Name the coaches we support and where their offer details live."
      },
      {
        "icon": "gold_b2e36be718",
        "title": "Run the floor",
        "body": "Use the tools, follow the daily rhythm, and keep the floor rules."
      }
    ]
  },
  "m2-outputs": {
    "kind": "outputs",
    "kicker": "INTRODUCTION",
    "title": "Expected output by the end of the course",
    "texts": [
      "Coach cheat sheet",
      "Funnel map",
      "1 page",
      "One page for your assigned coach: brand, audience, current event, offer ladder, prices and links, taken from the Knowledge Base.",
      "1 map",
      "A simple diagram of your coach's funnel: traffic, registration, event, low-ticket offer, booked call, high-ticket offer.",
      "Week plan in Manila time",
      "Assessment passing score",
      "1 week",
      "Your coach's events for the week, converted from US Eastern to Manila time, with your calling windows.",
      "8/10",
      "Minimum score on the 10-item check for understanding at the end of this module."
    ],
    "icons": [
      "gold_ffabe19e41",
      "gold_d11477d01a",
      "gold_ad22066e26",
      "gold_7e92e8c815"
    ]
  },
  "m2-agenda": {
    "kind": "agenda",
    "kicker": "INTRODUCTION",
    "title": "What we'll cover",
    "texts": [
      "Who The Funnel Pros are",
      "Working on the TFP floor",
      "What TFP does and how LP7 fits · 7 min",
      "Roles, tools, rhythm, rules · 10 min",
      "How a TFP funnel makes money",
      "Practice",
      "Funnel, offer ladder, events · 12 min",
      "Build your coach cheat sheet · 10 min",
      "The coaches we support",
      "Assessment",
      "Roster, offer rules, Knowledge Base · 10 min",
      "10-item check for understanding · 5 min"
    ]
  },
  "m2-howto": {
    "kind": "cards",
    "kicker": "INTRODUCTION",
    "title": "How to take this module",
    "cols": 3,
    "cards": [
      {
        "icon": "gold_f04e11fa09",
        "title": "Go at your own pace",
        "body": "Open the Knowledge Base"
      },
      {
        "icon": "gold_a55bc2abc5",
        "title": "Listen to the narration",
        "body": "Pass the assessment"
      },
      {
        "icon": "gold_9c4420f7ef",
        "title": "Do the quick checks",
        "body": "Submit your work"
      },
      {
        "icon": "gold_63a457e6d2",
        "title": "Plan for about 50 minutes. Pause and come back any time.",
        "body": "Keep the TFP Knowledge Base open. You'll use it in the practice."
      },
      {
        "icon": "gold_7e92e8c815",
        "title": "Each slide has a short voiceover. Replay any slide you need.",
        "body": "Score at least 8 out of 10 to complete the module."
      },
      {
        "icon": "gold_817ef34825",
        "title": "When you see a quick check, pause and answer before moving on.",
        "body": "Send your cheat sheet, funnel map and week plan to your trainer."
      }
    ]
  },
  "m2-s-p1": {
    "kind": "section",
    "num": "The agency behind the funnels you'll sell into",
    "title": "Part 1 · Who The Funnel Pros are",
    "subtitle": ""
  },
  "m2-s7": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · WHO THE FUNNEL PROS ARE",
    "title": "What The Funnel Pros does",
    "cols": 3,
    "texts": [
      "Ads and traffic",
      "Funnels and pages",
      "TFP The Funnel Pros \"The #1 agency for done-for-you virtual event funnels.\" TFP builds and runs webinar and challenge funnels for coaches, course creators and influencers.",
      "TFP",
      "The Funnel Pros",
      "\"The #1 agency for done-for-you virtual event funnels.\" TFP builds and runs webinar and challenge funnels for coaches, course creators and influencers.",
      "Paid ads and the coach's own audience drive people to sign up.",
      "Built in HighLevel and ClickFunnels: pages, checkouts, upsells.",
      "Events",
      "Copy and design",
      "Webinars, challenges, summits and bootcamps.",
      "Copywriting, design, and email and text follow-up.",
      "Offer strategy",
      "Sales floor",
      "Ticket tiers, memberships and high-ticket programs.",
      "Agents who call leads, sell tickets and book calls. That's you."
    ],
    "icons": [
      "gold_0b0e41ce94",
      "gold_561bb92b94",
      "gold_58404aa745",
      "gold_4ee32e191b",
      "gold_8e69977799",
      "gold_96c762f6d8"
    ],
    "cards": []
  },
  "m2-s8": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · WHO THE FUNNEL PROS ARE",
    "title": "How TFP partners with coaches",
    "cols": 2,
    "texts": [
      "Consultation",
      "Strategy",
      "Execution",
      "Support",
      "Understand the coach, the audience and the goals.",
      "Plan the event, the funnel and the offer ladder.",
      "Build the funnel and run the event, start to finish.",
      "Keep optimizing pages, follow-up and sales.",
      "$40M+ in cash collected for clients, according to TFP's website",
      "$40M+",
      "in cash collected for clients, according to TFP's website",
      "Internal context only",
      "These are TFP's own marketing figures. Don't quote them to leads. On calls, only use the coach's approved proof and testimonials."
    ],
    "icons": [
      "gold_d8e39e3480"
    ],
    "cards": []
  },
  "m2-s9": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · WHO THE FUNNEL PROS ARE",
    "title": "How LP7 and TFP work together",
    "cols": 3,
    "texts": [
      "The coach",
      "The Funnel Pros",
      "LP7",
      "The expert and the brand. Owns the content, the community and the programs.",
      "The marketing partner. Builds funnels, runs ads and events, and sets the offers.",
      "The sales team. Trained agents who call leads, sell tickets and book calls.",
      "On the call, you are the coach's team. Leads know the coach, not LP7 or TFP. Introduce yourself as part of the coach's team, sell only that coach's approved offers, and represent the brand the way the coach would."
    ],
    "icons": [
      "gold_e91566727a",
      "gold_b2e36be718",
      "gold_96c762f6d8",
      "gold_a097b9bd47"
    ],
    "cards": []
  },
  "m2-qc-10": {
    "kind": "qc",
    "lead": "Decide whether each statement is true or false.",
    "options": [
      "True",
      "False"
    ],
    "items": [
      {
        "prompt": "TFP builds funnels, runs events and sets the offers for its coach clients.",
        "answer": 0
      },
      {
        "prompt": "On a call, you introduce yourself as calling from The Funnel Pros.",
        "answer": 1
      },
      {
        "prompt": "LP7 provides the trained sales agents who work on the TFP floor.",
        "answer": 0
      },
      {
        "prompt": "You can offer any program you think would help the lead.",
        "answer": 1
      }
    ],
    "kicker": "PART 1 OF 5 · WHO THE FUNNEL PROS ARE",
    "title": "Quick check: true or false"
  },
  "m2-s-p2": {
    "kind": "section",
    "num": "From an ad to a high-ticket enrollment",
    "title": "Part 2 · How a TFP funnel makes money",
    "subtitle": ""
  },
  "m2-s13": {
    "kind": "flow",
    "kicker": "PART 2 OF 5 · HOW A TFP FUNNEL MAKES MONEY",
    "title": "The TFP funnel, step by step",
    "texts": [
      "Traffic",
      "Register",
      "Remind",
      "Live event",
      "Low-ticket offer",
      "Booked call",
      "High-ticket",
      "Ads and the coach's audience",
      "Free sign-up page",
      "Email, text and calls",
      "Webinar, challenge or summit",
      "Tickets, upgrades, membership",
      "Setter books a call",
      "Closer enrolls the client",
      "Where you fit: you call registrants before the event (steps 2–3), attend the event and call leads right after it (steps 4–5), and book or take calls for the high-ticket program (steps 6–7), depending on your role."
    ],
    "icons": [
      "gold_96c762f6d8"
    ]
  },
  "m2-s14": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · HOW A TFP FUNNEL MAKES MONEY",
    "title": "The offer ladder",
    "cols": 2,
    "texts": [
      "High-ticket",
      "Accelerators, certifications, masterminds, inner circles",
      "The main goal. Sold on booked calls by closers.",
      "Low-ticket",
      "Challenge tickets (GA, VIP, Platinum), VIP upgrades, memberships, toolkits",
      "Free",
      "Front-end sales that help pay for the ads.",
      "Webinars, summit general admission, replays",
      "Gets people in the door and builds trust."
    ],
    "icons": [],
    "cards": []
  },
  "m2-s15": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · HOW A TFP FUNNEL MAKES MONEY",
    "title": "Types of TFP events",
    "cols": 3,
    "texts": [
      "Weekly live webinar",
      "Evergreen + encore",
      "Challenge",
      "Summit",
      "A recurring live class that ends with an offer.",
      "A recorded webinar played on a schedule, plus a replay.",
      "A 3–5 day event with GA, VIP and Platinum tickets.",
      "Several speakers over one or more days.",
      "Bootcamp / buildathon",
      "In-person event",
      "Flash offer",
      "Community onboarding",
      "Hands-on, skill-building sessions over several days.",
      "Live event, sometimes with paid livestream tickets.",
      "A short sale, like Black Friday, with a fixed close.",
      "Welcome calls that help new members get started."
    ],
    "icons": [
      "gold_58404aa745",
      "gold_ad22066e26",
      "gold_aafe843bf9",
      "gold_01274a3910",
      "gold_54b5892ffc",
      "gold_e91566727a",
      "gold_0b0e41ce94",
      "gold_c218bdbf0f"
    ],
    "cards": []
  },
  "m2-s16": {
    "kind": "flow",
    "kicker": "PART 2 OF 5 · HOW A TFP FUNNEL MAKES MONEY",
    "title": "A campaign from start to finish",
    "texts": [
      "Registration opens",
      "Event days",
      "Offer opens",
      "Follow-up",
      "Cart closes",
      "Ads start; waitlist or sign-up page goes live",
      "Webinar, challenge or summit runs live",
      "Usually during or right after the event",
      "Daily emails, texts and your calls",
      "The offer ends on the announced date",
      "When the cart closes, it closes. Never invent a deadline, extension, discount, bonus, seat limit or result. If a lead asks for something that hasn't been announced, say you'll check, and ask your floor manager.",
      "When the cart closes, it closes.",
      "Never invent a deadline, extension, discount, bonus, seat limit or result. If a lead asks for something that hasn't been announced, say you'll check, and ask your floor manager."
    ],
    "icons": [
      "gold_d8e39e3480"
    ]
  },
  "m2-reflect": {
    "kind": "reflect",
    "kicker": "PART 2 OF 5 · HOW A TFP FUNNEL MAKES MONEY",
    "title": "Reflect: a funnel you've seen",
    "heading": "Pause and reflect",
    "intro": "Think of an ad that led you to sign up for something online: a webinar, a free class, a challenge. Map it to the TFP funnel.",
    "icon": "gold_cafe6570ca",
    "prompts": [
      "What was the free step that got you in?",
      "What did they offer you first, and how much was it?",
      "What was the bigger program they wanted you to join?"
    ]
  },
  "m2-s-p3": {
    "kind": "section",
    "num": "Who you sell for, and where their offers live",
    "title": "Part 3 · The coaches we support",
    "subtitle": ""
  },
  "m2-s19": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · THE COACHES WE SUPPORT",
    "title": "The TFP coach roster",
    "cols": 2,
    "texts": [
      "Michael Tucker",
      "Justin Burns",
      "MT",
      "JB",
      "Million Dollar Secrets · Lead Stacker",
      "Apps Built With AI · Goat Elite",
      "Helps entrepreneurs get seen and get more customers. Summits, livestreams, workshops and academies.",
      "Teaches people to build with AI. Bootcamps, masterclasses, buildathons, accelerator and certification.",
      "Joshua Alufa",
      "Tiffany Pellot",
      "JA",
      "TP",
      "Midas Treasury · Persuasion Protocol",
      "AI with Tiff",
      "Money and persuasion. Master Your Money Challenge with tiered tickets, plus weekly webinars.",
      "AI for everyday business. Weekly webinars, a community membership and an AI automation bootcamp.",
      "Roster as of December 2026. Accounts are added, paused and ended over time. Always confirm your assigned coach with your floor manager."
    ],
    "icons": [],
    "cards": []
  },
  "m2-s20": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · THE COACHES WE SUPPORT",
    "title": "Rule: One Coach, One Offer",
    "cols": 3,
    "texts": [
      "Confirm the lead's coach in the CRM before you dial",
      "Close the last coach's script and tabs when you switch",
      "One Coach, One Offer Approved line: \"I'm on [Coach]'s team, and I'm here to help you with [Program].\"",
      "One Coach,",
      "One Offer",
      "Approved line:",
      "\"I'm on [Coach]'s team, and I'm here to help you with [Program].\"",
      "If they're not a fit, end politely and note it in your EOD",
      "Mention, pitch or compare another coach's offer",
      "Share another coach's links, testimonials or client list",
      "Redirect a lead to another coach (leadership approval only)"
    ],
    "icons": [
      "gold_0f58fd08c9",
      "gold_d8e39e3480",
      "gold_0f58fd08c9",
      "gold_0f58fd08c9",
      "gold_0d0bc60720",
      "gold_0d0bc60720",
      "gold_0d0bc60720"
    ],
    "cards": []
  },
  "m2-s21": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · THE COACHES WE SUPPORT",
    "title": "Where to find offer details",
    "cols": 2,
    "texts": [
      "TFP Knowledge Base",
      "Coach marketing plans",
      "#fp-sales-team on Slack",
      "Each coach's products and target audience Low- and high-ticket offers and prices Landing pages and checkout links Payment plans and installment providers",
      "Each coach's products and target audience",
      "Low- and high-ticket offers and prices",
      "Landing pages and checkout links",
      "Payment plans and installment providers",
      "Upcoming webinars, challenges and summits Event dates and times (US Eastern) Ticket tiers for each event Campaign open and close dates",
      "Upcoming webinars, challenges and summits",
      "Event dates and times (US Eastern)",
      "Ticket tiers for each event",
      "Campaign open and close dates",
      "New offers and launches Price and payment-plan changes Special offers, like Black Friday Team-wide reminders",
      "New offers and launches",
      "Price and payment-plan changes",
      "Special offers, like Black Friday",
      "Team-wide reminders",
      "If it's not in the Knowledge Base, the plan or an announcement, don't say it. Ask your floor manager first."
    ],
    "icons": [
      "gold_63a457e6d2",
      "gold_8e69977799",
      "gold_a2aa43f297"
    ],
    "cards": []
  },
  "m2-qc-22": {
    "kind": "qc",
    "lead": "Decide whether each offer is free, low-ticket or high-ticket.",
    "options": [
      "Free",
      "Low-ticket",
      "High-ticket"
    ],
    "items": [
      {
        "prompt": "Summit general admission ticket",
        "answer": 0
      },
      {
        "prompt": "VIP upgrade for a webinar",
        "answer": 1
      },
      {
        "prompt": "Platinum ticket for a 5-day challenge",
        "answer": 1
      },
      {
        "prompt": "Certification program sold on a booked call",
        "answer": 2
      },
      {
        "prompt": "Mastermind with a deposit",
        "answer": 2
      }
    ],
    "kicker": "PART 3 OF 5 · THE COACHES WE SUPPORT",
    "title": "Quick check: free, low or high-ticket"
  },
  "m2-s-p4": {
    "kind": "section",
    "num": "Roles, tools, rhythm and rules",
    "title": "Part 4 · Working on the TFP floor",
    "subtitle": ""
  },
  "m2-s25": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "Roles on the TFP floor",
    "cols": 3,
    "texts": [
      "Low-ticket agent",
      "Appointment setter",
      "High-ticket closer",
      "Calls registrants and webinar leads. Sells tickets, upgrades and memberships.",
      "Qualifies interested leads and books calls on the closers' calendars.",
      "Takes booked calls and enrolls clients into high-ticket programs.",
      "The teams behind the floor",
      "Operations",
      "Customer support",
      "Marketing & copy",
      "Funnels & tech",
      "Schedules, events, team updates",
      "Logins, access, refunds, member help",
      "Ads, emails, texts, reminders",
      "Pages, checkouts, tracking"
    ],
    "icons": [
      "gold_aafe843bf9",
      "gold_a54eea2f63",
      "gold_d27ff99ca6",
      "gold_b2e36be718",
      "gold_96c762f6d8",
      "gold_4ee32e191b",
      "gold_54b5892ffc"
    ],
    "cards": []
  },
  "m2-s26": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "Your tools and channels",
    "cols": 3,
    "texts": [
      "GoHighLevel (GHL)",
      "Dialer",
      "Slack (TFP workspace)",
      "The CRM. Log every call, outcome and note. If it isn't logged, it didn't happen.",
      "How you call leads. Hit your dial targets every shift.",
      "#fp-sales-team for announcements, #client-[coach] channels, #salesteam-eod-daily for EOD reports.",
      "Zoom",
      "Knowledge Base & plans",
      "Separate browser",
      "Where webinars run. Join every assigned webinar live.",
      "Offer details, prices, links and event dates for each coach.",
      "Keep TFP logins in their own browser so accounts don't clash."
    ],
    "icons": [
      "gold_817ef34825",
      "gold_a097b9bd47",
      "gold_a2aa43f297",
      "gold_58404aa745",
      "gold_63a457e6d2",
      "gold_fa5b8ee748"
    ],
    "cards": []
  },
  "m2-s27": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "Your daily rhythm",
    "cols": 2,
    "texts": [
      "Before shift",
      "Check #fp-sales-team and your coach's plan for new offers and events.",
      "Your EOD report",
      "Shift start",
      "Ready and seated on time. 5+ minutes late = formal warning.",
      "Number of sales made Client breakdown (which coach) Number of calls made Calls answered Other activities (meetings, webinars attended) Overall win of the day",
      "Number of sales made",
      "Client breakdown (which coach)",
      "Number of calls made",
      "Calls answered",
      "Other activities (meetings, webinars attended)",
      "Overall win of the day",
      "During shift",
      "Dial your leads. Log every call, outcome and next step in GHL.",
      "Webinar nights",
      "Attend the webinar live. Then call leads for up to 1 hour, hot leads first.",
      "End of shift",
      "Post your EOD report in #salesteam-eod-daily.",
      "Post it in #salesteam-eod-daily before you log off."
    ],
    "icons": [],
    "cards": []
  },
  "m2-s28": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "Time zones: US Eastern to Manila",
    "cols": 2,
    "texts": [
      "Examples in December (ET + 13)",
      "Tue 7:00 PM ET",
      "Wed 8:00 AM Manila",
      "Manila = ET + 13 hrs US standard time (about Nov–Mar) Manila = ET + 12 hrs US daylight time (about Mar–Nov)",
      "Manila = ET + 13 hrs",
      "US standard time (about Nov–Mar)",
      "Manila = ET + 12 hrs",
      "US daylight time (about Mar–Nov)",
      "Thu 9:00 AM ET",
      "Thu 10:00 PM Manila",
      "Sat 12:00 PM ET",
      "Sun 1:00 AM Manila",
      "Watch the date: evening events in the US often land the next morning in Manila."
    ],
    "icons": [
      "gold_ad22066e26"
    ],
    "cards": []
  },
  "m2-s29": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "The TFP floor rules",
    "cols": 3,
    "texts": [
      "Attend every assigned webinar live",
      "Call leads for 1 hour after",
      "Mandatory. Only genuine emergencies are excused, and you watch the replay.",
      "Hot leads first. Log every attempt before the window closes.",
      "One Coach, One Offer",
      "Log everything in GHL",
      "Only the offer of the coach the lead belongs to.",
      "If it isn't logged, it didn't happen.",
      "Never invent anything",
      "On time, on target",
      "No made-up results, urgency, discounts or policies.",
      "Ready and seated at shift start. Meet dial targets on average across the week."
    ],
    "icons": [
      "gold_58404aa745",
      "gold_a097b9bd47",
      "gold_d8e39e3480",
      "gold_817ef34825",
      "gold_8ef98698fc",
      "gold_ad22066e26"
    ],
    "cards": []
  },
  "m2-qc-30": {
    "kind": "qc",
    "lead": "It's December, so use ET + 13 hours. What day and time is each event in Manila?",
    "items": [
      {
        "prompt": "Tuesday webinar at 7:00 PM ET",
        "options": [
          "Wed 8:00 AM",
          "Tue 8:00 AM",
          "Wed 7:00 PM",
          "Tue 7:00 AM"
        ],
        "answer": 0
      },
      {
        "prompt": "Thursday webinar at 9:00 AM ET",
        "options": [
          "Thu 10:00 PM",
          "Thu 9:00 AM",
          "Fri 10:00 AM",
          "Thu 10:00 AM"
        ],
        "answer": 0
      },
      {
        "prompt": "Saturday summit at 12:00 PM ET",
        "options": [
          "Sun 1:00 AM",
          "Sat 1:00 AM",
          "Sun 12:00 PM",
          "Sat 1:00 PM"
        ],
        "answer": 0
      },
      {
        "prompt": "Monday encore at 8:00 PM ET",
        "options": [
          "Tue 9:00 AM",
          "Mon 9:00 AM",
          "Tue 8:00 PM",
          "Mon 8:00 AM"
        ],
        "answer": 0
      }
    ],
    "kicker": "PART 4 OF 5 · WORKING ON THE TFP FLOOR",
    "title": "Quick check: convert to Manila time"
  },
  "m2-s-p5": {
    "kind": "section",
    "num": "Build your coach cheat sheet",
    "title": "Part 5 · Practice",
    "subtitle": ""
  },
  "m2-practice": {
    "kind": "practice",
    "kicker": "PART 5 OF 5 · PRACTICE",
    "title": "Practice activity: build your coach cheat sheet",
    "texts": [
      "Your steps",
      "Cheat sheet checklist",
      "Confirm your coach Ask your floor manager which account you're on",
      "Confirm your coach",
      "Ask your floor manager which account you're on",
      "Coach name, brand and target audience",
      "Current or next event, with dates",
      "Build the cheat sheet From the Knowledge Base and marketing plan",
      "Build the cheat sheet",
      "From the Knowledge Base and marketing plan",
      "Free, low-ticket and high-ticket offers",
      "Prices, tiers and payment plans",
      "Map the funnel Traffic to high-ticket, for this coach",
      "Map the funnel",
      "Traffic to high-ticket, for this coach",
      "Registration and checkout links",
      "Plan your week Events in Manila time, plus calling windows",
      "Plan your week",
      "Events in Manila time, plus calling windows",
      "Approved intro line for this coach",
      "Who to ask when something isn't listed"
    ],
    "module": "m2"
  },
  "m2-assess-intro": {
    "kind": "assess",
    "title": "Assessment · Check for understanding",
    "subtitle": "10 multiple-choice items  ·  Passing score: 8/10",
    "begin": "Begin the assessment  →"
  },
  "m2-quiz1": {
    "kind": "quiz",
    "title": "Assessment: questions 1–2",
    "indexes": [
      0,
      1
    ]
  },
  "m2-quiz2": {
    "kind": "quiz",
    "title": "Assessment: questions 3–4",
    "indexes": [
      2,
      3
    ]
  },
  "m2-quiz3": {
    "kind": "quiz",
    "title": "Assessment: questions 5–6",
    "indexes": [
      4,
      5
    ]
  },
  "m2-quiz4": {
    "kind": "quiz",
    "title": "Assessment: questions 7–8",
    "indexes": [
      6,
      7
    ]
  },
  "m2-quiz5": {
    "kind": "quiz",
    "title": "Assessment: questions 9–10",
    "indexes": [
      8,
      9
    ]
  },
  "m2-result": {
    "kind": "result",
    "title": "Your result"
  },
  "m2-takeaways": {
    "kind": "takeaways",
    "title": "Key takeaways",
    "items": [
      {
        "title": "You are the coach's team",
        "body": "Leads know the coach. Represent the brand."
      },
      {
        "title": "Know the funnel",
        "body": "Free, then low-ticket, then high-ticket."
      },
      {
        "title": "One Coach, One Offer",
        "body": "Only the lead's own coach. Only approved offers."
      },
      {
        "title": "Log it, or it didn't happen",
        "body": "GHL, webinars, EOD. Every shift."
      }
    ],
    "next": "Next step: send your cheat sheet, funnel map and week plan to your trainer"
  },
  "m3-title": {
    "kind": "title",
    "kicker": "LP7 SALES ACADEMY · MODULE 3",
    "title": "Meet the TFP Coaches",
    "subtitle": "Justin Burns, Joshua Alufa and Michael Tucker: their offers, funnels and calendars",
    "based": "Based on each coach's marketing plan as of December 17, 2026. Always check the live plan before a call.",
    "start": "Start module  →",
    "tagline": "TRAINED HUMANS · WORKING SYSTEMS"
  },
  "m3-objective": {
    "kind": "objective",
    "kicker": "INTRODUCTION",
    "title": "Course objective",
    "statement": "By the end of this module, you will know each coach's audience, funnel and offers well enough to sell the right offer, at the right price, through the right link, at the right time, using their marketing plan as your source.",
    "heading": "Learning objectives — you will be able to:",
    "icon": "gold_8c67f920ce",
    "items": [
      {
        "icon": "gold_01274a3910",
        "title": "Describe each coach",
        "body": "Brand, audience and what each coach teaches."
      },
      {
        "icon": "gold_561bb92b94",
        "title": "Trace each funnel",
        "body": "From first event to the high-ticket offer."
      },
      {
        "icon": "gold_aafe843bf9",
        "title": "Know the offers",
        "body": "Tiers, prices and upgrade paths for each coach."
      },
      {
        "icon": "gold_838797a7fe",
        "title": "Read the plan",
        "body": "Find dates and links, and convert ET to Manila."
      }
    ]
  },
  "m3-outputs": {
    "kind": "outputs",
    "kicker": "INTRODUCTION",
    "title": "Expected output by the end of the course",
    "texts": [
      "Coach comparison sheet",
      "Intro and offer lines",
      "1 sheet",
      "Brand, audience, main events, ticket tiers and prices, upgrade paths and high-ticket offer for all three coaches.",
      "3 lines",
      "One approved intro line and one offer line for each coach, written in your own words.",
      "Next events in Manila time",
      "Assessment passing score",
      "3 calendars",
      "Each coach's next events, converted from ET, with your calling windows.",
      "8/10",
      "Minimum score on the 10-item check for understanding at the end of this module."
    ],
    "icons": [
      "gold_838797a7fe",
      "gold_4ee32e191b",
      "gold_ad22066e26",
      "gold_7e92e8c815"
    ]
  },
  "m3-agenda": {
    "kind": "agenda",
    "kicker": "INTRODUCTION",
    "title": "What we'll cover",
    "texts": [
      "Reading a marketing plan",
      "Michael Tucker",
      "The tabs, and what to use them for · 8 min",
      "Million Dollar Secrets · 10 min",
      "Justin Burns",
      "Compare and practice",
      "Apps Built With AI · 12 min",
      "Side by side, then your comparison sheet · 12 min",
      "Joshua Alufa",
      "Assessment",
      "Master Your Money · 12 min",
      "10-item check for understanding · 5 min"
    ]
  },
  "m3-s-p1": {
    "kind": "section",
    "num": "Your single source of truth for every coach",
    "title": "Part 1 · Reading a marketing plan",
    "subtitle": ""
  },
  "m3-s6": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · READING A MARKETING PLAN",
    "title": "The tabs in a marketing plan",
    "cols": 3,
    "texts": [
      "Marketing Plan",
      "Challenge Info",
      "Funnel Pages",
      "Every event: date, time (ET), Zoom link, notes. Your calendar.",
      "Challenge name, host and ticket prices (GA, VIP, Platinum).",
      "Sales pages, upgrade links, portals, application and deposit links.",
      "Sales Hub",
      "Customer Service",
      "Itineraries",
      "Offer index, training video and custom payment links.",
      "Facebook groups, Telegram, support and FAQs.",
      "Minute-by-minute run of show for summits, bootcamps and challenges."
    ],
    "icons": [
      "gold_838797a7fe",
      "gold_aafe843bf9",
      "gold_3c3d49a6a5",
      "gold_a45cd5c64d",
      "gold_96c762f6d8",
      "gold_ffabe19e41"
    ],
    "cards": []
  },
  "m3-s7": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · READING A MARKETING PLAN",
    "title": "Rules for using the plan",
    "cols": 3,
    "texts": [
      "All times are US Eastern",
      "Right tier, right link",
      "Convert to Manila before you plan calls. In December, add 13 hours.",
      "GA, VIP, Platinum and Diamond often have separate sessions and Zoom links.",
      "Check before you upgrade",
      "Custom payment links: last resort",
      "Some upgrade links need the buyer's current tier verified first.",
      "Use standard checkouts first. Custom links only with your manager's OK.",
      "TBD or cancelled = don't promise",
      "Prices from the plan only",
      "If the plan says TBD, TBA or cancelled, don't give the lead a date.",
      "Quote prices from Challenge Info, Funnel Pages or the Sales Hub, never from memory."
    ],
    "icons": [
      "gold_ad22066e26",
      "gold_aafe843bf9",
      "gold_d8e39e3480",
      "gold_a45cd5c64d",
      "gold_8ef98698fc",
      "gold_63a457e6d2"
    ],
    "cards": []
  },
  "m3-s-p2": {
    "kind": "section",
    "num": "Apps Built With AI",
    "title": "Part 2 · Justin Burns",
    "subtitle": ""
  },
  "m3-s9": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · JUSTIN BURNS",
    "title": "Justin Burns: who he is and who he serves",
    "cols": 3,
    "texts": [
      "JB",
      "Justin Burns APPS BUILT WITH AI",
      "Teaches people to build and launch apps, and automate their business, with AI tools like Claude, ChatGPT and Grok.",
      "Summits",
      "Bootcamps",
      "Build events",
      "Masterclasses",
      "Multi-day virtual summits with GA, VIP and Diamond tiers. Example: Apps Built With AI Summit, Women Who Build Summit, Future Is Now Summit.",
      "Two- to three-day bootcamps on one AI tool, with GA and VIP. Example: Claude, ChatGPT, GrokBot and Marketing Agents bootcamps.",
      "Hands-on build days. Apps In A Day Build-A-Thon (GA, Gold, Platinum) and Build Week.",
      "Live and evergreen masterclasses that sell the Certification and the Accelerator."
    ],
    "icons": [
      "gold_df3b4eea45",
      "gold_54b5892ffc",
      "gold_1b6a79fc52",
      "gold_45276d3f92"
    ],
    "cards": []
  },
  "m3-s10": {
    "kind": "flow",
    "kicker": "PART 2 OF 5 · JUSTIN BURNS",
    "title": "Justin's funnel",
    "texts": [
      "Ads",
      "Ticket",
      "Upgrade",
      "Live event",
      "Masterclass",
      "High-ticket",
      "Paid ads and Justin's social channels",
      "Summit, bootcamp or build event",
      "GA to VIP, Diamond or Platinum",
      "Teaching, demos, VIP sessions",
      "Live or evergreen",
      "Certification or Accelerator",
      "Upgrade rule for summits: GA buyers can upgrade to VIP or straight to Diamond. The VIP-to-Diamond link only goes to buyers who are verified as VIP first. Portal logins are emailed to buyers automatically."
    ],
    "icons": [
      "gold_d8e39e3480"
    ]
  },
  "m3-s11": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · JUSTIN BURNS",
    "title": "Justin's offers and tiers",
    "cols": 2,
    "texts": [
      "FRONT END",
      "SUMMITS",
      "BOOTCAMPS",
      "BUILD-A-THON",
      "GA → VIP → Diamond",
      "GA → VIP",
      "GA → Gold → Platinum",
      "VIP-to-Diamond only after VIP is verified.",
      "VIP gets an extra VIP or Q&A session.",
      "Platinum gets VIP sessions and networking night.",
      "HIGH-TICKET",
      "CERTIFICATION",
      "ACCELERATOR",
      "$5,800 in full",
      "See Sales Hub",
      "Or a $1,000 deposit. Plans: 3 × $2,067 or 6 × $1,033.",
      "Sold on masterclasses. Next-step payments of $500 or $1,000 listed in the Sales Hub."
    ],
    "icons": [],
    "cards": []
  },
  "m3-s12": {
    "kind": "table",
    "kicker": "PART 2 OF 5 · JUSTIN BURNS",
    "title": "Justin's calendar: what's next",
    "lead": "From Justin's marketing plan, as of December 17, 2026. Dates and links change often: always check the live plan.",
    "headers": [
      "Event",
      "US Eastern (ET)",
      "Manila (ET + 13)"
    ],
    "rows": [
      [
        "Build Week: Young Innovator Summit",
        "Fri Dec 18, 7:00 PM",
        "Sat Dec 19, 8:00 AM"
      ],
      [
        "Masterclass: Certification (Evergreen)",
        "Sun Dec 20, 7:00 PM",
        "Mon Dec 21, 8:00 AM"
      ],
      [
        "Marketing Agents Bootcamp, Day 1",
        "Thu Jan 7, 7:00 PM",
        "Fri Jan 8, 8:00 AM"
      ],
      [
        "Marketing Agents Bootcamp, Day 2",
        "Fri Jan 8, 7:00 PM",
        "Sat Jan 9, 8:00 AM"
      ],
      [
        "Marketing Agents Bootcamp, VIP Q&A",
        "Fri Jan 8, 9:00 PM",
        "Sat Jan 9, 10:00 AM"
      ],
      [
        "Future Is Now Summit, Day 1",
        "Wed Jan 27, 7:00 PM",
        "Thu Jan 28, 8:00 AM"
      ],
      [
        "Future Is Now Summit, Day 2 + VIP Q&A",
        "Thu Jan 28, 7:00 / 9:00 PM",
        "Fri Jan 29, 8:00 / 10:00 AM"
      ],
      [
        "In-person mastermind (no livestream)",
        "Sat Jan 30",
        "—"
      ]
    ],
    "flips": false
  },
  "m3-s-p3": {
    "kind": "section",
    "num": "Master Your Money",
    "title": "Part 3 · Joshua Alufa",
    "subtitle": ""
  },
  "m3-s14": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · JOSHUA ALUFA",
    "title": "Joshua Alufa: who he is and who he serves",
    "cols": 3,
    "texts": [
      "JA",
      "Joshua Alufa MASTER YOUR MONEY · MIDAS TREASURY",
      "Helps people take control of their money and build wealth, through weekly webinars and a five-day challenge.",
      "Weekly webinar + encore",
      "5-day challenge",
      "Platinum extras",
      "High-ticket bootcamp",
      "A live webinar, usually Thursdays at 7 PM ET, with an encore replay the next day.",
      "The Master Your Money Challenge: a kick-off call, five daily sessions, a bonus session.",
      "Platinum Networking Night and a private Telegram group.",
      "The Master Your Money Bootcamp, offered on Day 4's Next Steps Call and the Group Enrollment Call."
    ],
    "icons": [
      "gold_58404aa745",
      "gold_aafe843bf9",
      "gold_01274a3910",
      "gold_45276d3f92"
    ],
    "cards": []
  },
  "m3-s15": {
    "kind": "flow",
    "kicker": "PART 3 OF 5 · JOSHUA ALUFA",
    "title": "Joshua's funnel",
    "texts": [
      "Webinar",
      "Ticket",
      "Upgrade",
      "Challenge",
      "Enrollment",
      "High-ticket",
      "Weekly masterclass + encore",
      "GA, VIP or Platinum",
      "GA → VIP, VIP → Platinum",
      "Kick-off + 5 days + bonus",
      "Next Steps + Group Enrollment calls",
      "Master Your Money Bootcamp",
      "The cart has two closes: Close Cart #1, then an announced Offer Extension, then Close Cart #2. Only mention the extension once TFP has announced it, and never promise another one."
    ],
    "icons": [
      "gold_d8e39e3480"
    ]
  },
  "m3-s16": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · JOSHUA ALUFA",
    "title": "Joshua's offers and prices",
    "cols": 2,
    "texts": [
      "MASTER YOUR MONEY CHALLENGE",
      "GENERAL ADMISSION",
      "VIP",
      "PLATINUM",
      "$97",
      "$197",
      "$497",
      "Daily sessions. In December, GA sessions run in the Facebook group.",
      "Live Zoom sessions at 6:30 PM ET, before GA.",
      "Everything in VIP, plus Networking Night and Telegram. Code VIP = $100 off.",
      "HIGH-TICKET",
      "MASTER YOUR MONEY BOOTCAMP",
      "CUSTOM PAYMENT LINKS",
      "$15,000 in full",
      "Last resort only",
      "Or a $1,000 deposit, then next-step payments. Apply at masteryourmoneychallenge.com/apply.",
      "The Sales Hub has custom amounts. Use them only when standard checkout won't work, with your manager's OK."
    ],
    "icons": [],
    "cards": []
  },
  "m3-s17": {
    "kind": "table",
    "kicker": "PART 3 OF 5 · JOSHUA ALUFA",
    "title": "Joshua's calendar: the December challenge",
    "lead": "From Joshua's marketing plan, as of December 17, 2026. Always check the live plan before a call.",
    "headers": [
      "Event",
      "US Eastern (ET)",
      "Manila (ET + 13)"
    ],
    "rows": [
      [
        "Day 4: Platinum Networking Night",
        "Thu Dec 17, 5:00 PM",
        "Fri Dec 18, 6:00 AM"
      ],
      [
        "Day 4: VIP/PLAT session  ·  GA session",
        "Thu Dec 17, 6:30 / 7:00 PM",
        "Fri Dec 18, 7:30 / 8:00 AM"
      ],
      [
        "Day 4: HTO Next Steps Call",
        "Thu Dec 17, 8:00 PM",
        "Fri Dec 18, 9:00 AM"
      ],
      [
        "Day 5: VIP/PLAT session  ·  GA session",
        "Fri Dec 18, 6:30 / 7:00 PM",
        "Sat Dec 19, 7:30 / 8:00 AM"
      ],
      [
        "Bonus session (all tiers)",
        "Sat Dec 19, 11:00 AM",
        "Sun Dec 20, 12:00 AM"
      ],
      [
        "Group Enrollment Call",
        "Sun Dec 20, 8:30 PM",
        "Mon Dec 21, 9:30 AM"
      ],
      [
        "HTO Close Cart #1",
        "Sun Dec 20, 11:59 PM",
        "Mon Dec 21, 12:59 PM"
      ],
      [
        "HTO Offer Extension opens",
        "Mon Dec 21, 8:00 AM",
        "Mon Dec 21, 9:00 PM"
      ],
      [
        "HTO Close Cart #2 (final)",
        "Sun Dec 27, 11:59 PM",
        "Mon Dec 28, 12:59 PM"
      ]
    ],
    "flips": false
  },
  "m3-qc-18": {
    "kind": "qc",
    "lead": "Without looking back, what's the price of each Master Your Money offer?",
    "options": [
      "$97",
      "$197",
      "$497",
      "$397",
      "$1,000"
    ],
    "items": [
      {
        "prompt": "General Admission challenge ticket",
        "answer": 0
      },
      {
        "prompt": "VIP challenge ticket",
        "answer": 1
      },
      {
        "prompt": "Platinum challenge ticket",
        "answer": 2
      },
      {
        "prompt": "Platinum with code VIP",
        "answer": 3
      },
      {
        "prompt": "Bootcamp deposit to secure a spot",
        "answer": 4
      }
    ],
    "kicker": "PART 3 OF 5 · JOSHUA ALUFA",
    "title": "Quick check: Joshua's prices"
  },
  "m3-s-p4": {
    "kind": "section",
    "num": "Million Dollar Secrets",
    "title": "Part 4 · Michael Tucker",
    "subtitle": ""
  },
  "m3-s21": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · MICHAEL TUCKER",
    "title": "Michael Tucker: who he is and who he serves",
    "cols": 3,
    "texts": [
      "MT",
      "Michael Tucker MILLION DOLLAR SECRETS",
      "Helps entrepreneurs, coaches and speakers get seen, get heard and get more customers, using AI in marketing and sales.",
      "Selling With AI Summit",
      "Masterclasses + workshops",
      "Grow Your Reach Grant",
      "Lead Stacker",
      "A multi-day summit with a VIP kick-off call and VIP Q&A sessions.",
      "Marketing With AI and Business Kickstart masterclasses, and the Goal Crusher Live Workshop.",
      "A grant program with an application and a livestream.",
      "Michael's marketing software, offered with a 30-day free trial."
    ],
    "icons": [
      "gold_df3b4eea45",
      "gold_45276d3f92",
      "gold_4936fce061",
      "gold_1b6a79fc52"
    ],
    "cards": []
  },
  "m3-s22": {
    "kind": "flow",
    "kicker": "PART 4 OF 5 · MICHAEL TUCKER",
    "title": "Michael's funnel and offers",
    "texts": [
      "Free / low-ticket event",
      "VIP upgrade",
      "Live event",
      "Academy",
      "Orientation",
      "Summit, masterclass or workshop",
      "VIP pages on each event",
      "Teaching, VIP Q&A, pitch",
      "Marketing & AI Academy",
      "Academy Orientation Call",
      "Stage Mastery Accelerator",
      "Grow Your Reach Grant",
      "Lead Stacker trial",
      "Main high-ticket offer, sold on the summit and masterclasses.",
      "High-ticket program with its own deposit page.",
      "Application only. No ticket to sell.",
      "Michael's software, offered as a 30-day free trial."
    ],
    "icons": []
  },
  "m3-s23": {
    "kind": "table",
    "kicker": "PART 4 OF 5 · MICHAEL TUCKER",
    "title": "Michael's calendar: what's next",
    "lead": "From Michael's marketing plan, as of December 17, 2026. Always check the live plan before a call.",
    "headers": [
      "Event",
      "US Eastern (ET)",
      "Manila (ET + 13)"
    ],
    "rows": [
      [
        "Goal Crusher Live Workshop, Day 1",
        "Mon Dec 28, 1:00 PM",
        "Tue Dec 29, 2:00 AM"
      ],
      [
        "Goal Crusher Live Workshop, Day 2",
        "Tue Dec 29, 1:00 PM",
        "Wed Dec 30, 2:00 AM"
      ],
      [
        "Grow Your Reach Grant: application deadline",
        "Sun Jan 3, 11:59 PM",
        "Mon Jan 4, 12:59 PM"
      ],
      [
        "Grow Your Reach Grant livestream",
        "Mon Jan 4, 8:30 PM",
        "Tue Jan 5, 9:30 AM"
      ],
      [
        "Selling With AI Live",
        "April 2027 (date TBA)",
        "Don't promise a date"
      ]
    ],
    "flips": false
  },
  "m3-s-p5": {
    "kind": "section",
    "num": "Three coaches, side by side",
    "title": "Part 5 · Compare and practice",
    "subtitle": ""
  },
  "m3-s25": {
    "kind": "table",
    "kicker": "PART 5 OF 5 · COMPARE AND PRACTICE",
    "title": "The three coaches side by side",
    "lead": "One Coach, One Offer: only discuss the offers of the coach the lead belongs to. Never compare coaches with a lead.",
    "headers": [
      "",
      "Justin Burns",
      "Joshua Alufa",
      "Michael Tucker"
    ],
    "rows": [
      [
        "Brand",
        "Apps Built With AI",
        "Master Your Money",
        "Million Dollar Secrets"
      ],
      [
        "Teaches",
        "Building apps and automating with AI",
        "Money mastery and wealth building",
        "Marketing and sales with AI"
      ],
      [
        "Main front-end events",
        "Summits, bootcamps, Build-A-Thon, Build Week",
        "Weekly webinar → 5-day challenge",
        "Selling With AI Summit, masterclasses, workshops"
      ],
      [
        "Ticket tiers",
        "GA / VIP / Diamond (summit); GA / Gold / Platinum (Build-A-Thon)",
        "GA $97 / VIP $197 / Platinum $497",
        "Free or GA + VIP upgrade (check KB for prices)"
      ],
      [
        "High-ticket",
        "Certification ($5,800 or $1,000 deposit); Accelerator",
        "Master Your Money Bootcamp ($15,000 or $1,000 deposit)",
        "Marketing & AI Academy; Stage Mastery Accelerator"
      ]
    ],
    "flips": false
  },
  "m3-qc-26": {
    "kind": "qc",
    "lead": "Which coach does each offer belong to?",
    "options": [
      "Justin Burns",
      "Joshua Alufa",
      "Michael Tucker"
    ],
    "items": [
      {
        "prompt": "Claude Mastery Bootcamp",
        "answer": 0
      },
      {
        "prompt": "Master Your Money Challenge",
        "answer": 1
      },
      {
        "prompt": "Goal Crusher Live Workshop",
        "answer": 2
      },
      {
        "prompt": "Certified Apps Builder Certification",
        "answer": 0
      },
      {
        "prompt": "Grow Your Reach Grant",
        "answer": 2
      }
    ],
    "kicker": "PART 5 OF 5 · COMPARE AND PRACTICE",
    "title": "Quick check: name the coach"
  },
  "m3-reflect": {
    "kind": "reflect",
    "kicker": "PART 5 OF 5 · COMPARE AND PRACTICE",
    "title": "Reflect: matching coach to lead",
    "heading": "Pause and reflect",
    "intro": "Think about the leads you've spoken to recently. Which coach's audience do you understand best, and which do you need to learn more about?",
    "icon": "gold_cafe6570ca",
    "prompts": [
      "Which coach's audience is easiest for you to connect with?",
      "Pause and reflect Think about the leads you've spoken to recently. Which coach's audience do you understand best, and which do you need to learn more about?",
      "Think about the leads you've spoken to recently. Which coach's audience do you understand best, and which do you need to learn more about?",
      "Which coach's offer ladder do you still find confusing?",
      "What will you look up in their marketing plan this week?"
    ]
  },
  "m3-practice": {
    "kind": "practice",
    "kicker": "PART 5 OF 5 · COMPARE AND PRACTICE",
    "title": "Practice activity: your coach comparison sheet",
    "texts": [
      "Your steps",
      "Comparison sheet checklist",
      "Open all three plans Marketing Plan, Challenge Info, Funnel Pages, Sales Hub",
      "Open all three plans",
      "Marketing Plan, Challenge Info, Funnel Pages, Sales Hub",
      "Brand and audience for each coach",
      "Main front-end events",
      "Build the comparison sheet One row per item, one column per coach",
      "Build the comparison sheet",
      "One row per item, one column per coach",
      "Ticket tiers and prices (from the plan)",
      "Upgrade paths and any upgrade rules",
      "Write your lines An intro line and an offer line for each coach",
      "Write your lines",
      "An intro line and an offer line for each coach",
      "High-ticket offer, price and deposit",
      "Plan the next events Next three events per coach, in Manila time",
      "Plan the next events",
      "Next three events per coach, in Manila time",
      "Where to find sales and checkout links",
      "Next three events, in Manila time"
    ],
    "module": "m3"
  },
  "m3-assess-intro": {
    "kind": "assess",
    "title": "Assessment · Check for understanding",
    "subtitle": "10 multiple-choice items  ·  Passing score: 8/10",
    "begin": "Begin the assessment  →"
  },
  "m3-quiz1": {
    "kind": "quiz",
    "title": "Assessment: questions 1–2",
    "indexes": [
      0,
      1
    ]
  },
  "m3-quiz2": {
    "kind": "quiz",
    "title": "Assessment: questions 3–4",
    "indexes": [
      2,
      3
    ]
  },
  "m3-quiz3": {
    "kind": "quiz",
    "title": "Assessment: questions 5–6",
    "indexes": [
      4,
      5
    ]
  },
  "m3-quiz4": {
    "kind": "quiz",
    "title": "Assessment: questions 7–8",
    "indexes": [
      6,
      7
    ]
  },
  "m3-quiz5": {
    "kind": "quiz",
    "title": "Assessment: questions 9–10",
    "indexes": [
      8,
      9
    ]
  },
  "m3-result": {
    "kind": "result",
    "title": "Your result"
  },
  "m3-takeaways": {
    "kind": "takeaways",
    "title": "Key takeaways",
    "items": [
      {
        "title": "The plan is the truth",
        "body": "Dates, prices and links come from the live plan."
      },
      {
        "title": "Know each ladder",
        "body": "Ticket, upgrade, event, high-ticket."
      },
      {
        "title": "Right tier, right link",
        "body": "Check the buyer's tier before sending links."
      },
      {
        "title": "One Coach, One Offer",
        "body": "Never mix or compare coaches with a lead."
      }
    ],
    "next": "Next step: send your comparison sheet, intro lines and calendars to your trainer"
  },
  "m4-title": {
    "kind": "title",
    "kicker": "LP7 SALES ACADEMY · MODULE 4",
    "title": "Closing the Sale",
    "subtitle": "Low-ticket and high-ticket closes with NEPQ",
    "based": "Based on the Neuro-Emotional Persuasion Questioning (NEPQ) method by Jeremy Miner",
    "start": "Start module  →",
    "tagline": "TRAINED HUMANS · WORKING SYSTEMS"
  },
  "m4-objective": {
    "kind": "objective",
    "kicker": "INTRODUCTION",
    "title": "Course objective",
    "statement": "By the end of this module, you will close low-ticket and high-ticket sales with NEPQ: earning the close through questions, presenting only what solves the lead's own problems, and getting a commitment the lead owns, at accurate prices and with no pressure.",
    "heading": "Learning objectives — you will be able to:",
    "icon": "gold_8c67f920ce",
    "items": [
      {
        "icon": "gold_cafe6570ca",
        "title": "Explain the NEPQ close",
        "body": "The 85 / 10 / 5 balance and the three closing stages."
      },
      {
        "icon": "gold_aafe843bf9",
        "title": "Close low-ticket",
        "body": "Recommend the right tier and get the purchase done on the call."
      },
      {
        "icon": "gold_45276d3f92",
        "title": "Close high-ticket",
        "body": "Run an enrollment call and handle payment options accurately."
      },
      {
        "icon": "gold_8ef98698fc",
        "title": "Handle objections",
        "body": "Use the 6-step pattern at the close, without arguing."
      }
    ]
  },
  "m4-outputs": {
    "kind": "outputs",
    "kicker": "INTRODUCTION",
    "title": "Expected output by the end of the course",
    "texts": [
      "Closing scripts",
      "Recorded practice closes",
      "2 scripts",
      "One low-ticket and one high-ticket closing script for your assigned coach, built on the NEPQ stages.",
      "2 calls",
      "One low-ticket and one high-ticket practice call, self-scored with the closing checklist and sent to your trainer.",
      "Objection word tracks",
      "Assessment passing score",
      "4 tracks",
      "Your 6-step responses to \"too expensive\", \"think about it\", \"ask my spouse\" and \"send me the link\".",
      "8/10",
      "Minimum score on the 10-item check for understanding at the end of this module."
    ],
    "icons": [
      "gold_3af48806f9",
      "gold_d2b8bc6189",
      "gold_8ef98698fc",
      "gold_7e92e8c815"
    ]
  },
  "m4-agenda": {
    "kind": "agenda",
    "kicker": "INTRODUCTION",
    "title": "What we'll cover",
    "texts": [
      "How an NEPQ close works",
      "Objections at the close",
      "85 / 10 / 5 and the closing stages · 10 min",
      "The 6-step pattern · 10 min",
      "Closing low-ticket offers",
      "Practice",
      "Tickets and upgrades on a short call · 12 min",
      "Record two practice closes · 10 min",
      "Closing high-ticket offers",
      "Assessment",
      "The enrollment call and payment options · 15 min",
      "10-item check for understanding · 5 min"
    ]
  },
  "m4-s-p1": {
    "kind": "section",
    "num": "The close is earned long before you ask",
    "title": "Part 1 · How an NEPQ close works",
    "subtitle": ""
  },
  "m4-s6": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · HOW AN NEPQ CLOSE WORKS",
    "title": "The NEPQ close: 85 / 10 / 5",
    "cols": 2,
    "texts": [
      "85%",
      "10%",
      "5%",
      "Questions",
      "Presentation",
      "Commitment",
      "Connection, situation, problem, solution, consequence and qualifying questions. The lead does most of the talking.",
      "A short presentation that ties the offer to the problems they described, in their words.",
      "Committing questions, then the ask. A clear next step, every time.",
      "If you get an objection at the close, you usually skipped a question earlier. Go back to the stage you skipped, instead of pushing harder."
    ],
    "icons": [
      "gold_cafe6570ca"
    ],
    "cards": []
  },
  "m4-s7": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · HOW AN NEPQ CLOSE WORKS",
    "title": "The three closing stages",
    "cols": 2,
    "texts": [
      "Transition",
      "Presentation",
      "Commitment",
      "Bridge from their problem to the offer",
      "Short, and only what solves their problems",
      "Let them say why it's right, then ask",
      "\"Based on what you shared about [their problem], would you like to hear how [Coach] helps with that?\" Use their exact words, not yours.",
      "\"Based on what you shared about [their problem], would you like to hear how [Coach] helps with that?\"",
      "Use their exact words, not yours.",
      "\"You said [problem 1]. In [offer], you'll [how it helps].\" Cover two or three of their problems. Skip features they didn't ask about.",
      "\"You said [problem 1]. In [offer], you'll [how it helps].\"",
      "Cover two or three of their problems. Skip features they didn't ask about.",
      "\"Do you feel this could be what you've been looking for?\" \"Why do you feel that way?\" \"Where would you like to go from here?\"",
      "\"Do you feel this could be what you've been looking for?\"",
      "\"Why do you feel that way?\"",
      "\"Where would you like to go from here?\""
    ],
    "icons": [],
    "cards": []
  },
  "m4-s8": {
    "kind": "cards",
    "kicker": "PART 1 OF 5 · HOW AN NEPQ CLOSE WORKS",
    "title": "The closing mindset",
    "cols": 2,
    "texts": [
      "Stay detached",
      "Let them sell themselves",
      "Be completely accurate",
      "You're helping them decide, not trying to win. No pressure, no chasing.",
      "When they say why it's right for them, they believe it. Ask, then listen.",
      "Prices, plans and dates from the marketing plan only. Never invent a discount, deadline or result."
    ],
    "icons": [
      "gold_8c67f920ce",
      "gold_fd5917c044",
      "gold_d8e39e3480"
    ],
    "cards": []
  },
  "m4-s-p2": {
    "kind": "section",
    "num": "Tickets, upgrades and memberships on a short call",
    "title": "Part 2 · Closing low-ticket offers",
    "subtitle": ""
  },
  "m4-s10": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · CLOSING LOW-TICKET OFFERS",
    "title": "What low-ticket closing looks like",
    "cols": 3,
    "texts": [
      "What you sell",
      "When",
      "Challenge tickets (GA, VIP, Platinum), event upgrades (VIP, Diamond, Gold), memberships and bundles.",
      "Mostly in the 1-hour calling window after a webinar, plus follow-ups and upgrade calls.",
      "How long",
      "Your goal",
      "Usually 5 to 15 minutes. Short discovery, short presentation, clear ask.",
      "The right tier, paid on the call, with access confirmed before you hang up."
    ],
    "icons": [
      "gold_aafe843bf9",
      "gold_ad22066e26",
      "gold_f04e11fa09",
      "gold_a45cd5c64d"
    ],
    "cards": []
  },
  "m4-s11": {
    "kind": "flow",
    "kicker": "PART 2 OF 5 · CLOSING LOW-TICKET OFFERS",
    "title": "The low-ticket close in 6 steps",
    "texts": [
      "Connect",
      "Quick discovery",
      "Transition",
      "Recommend a tier",
      "Commit + link",
      "Confirm + log",
      "\"What stood out to you in tonight's webinar?\"",
      "Problem, goal, why now",
      "Bridge with their words",
      "The one that fits their answers",
      "Ask, then send the link live",
      "Payment, access, CRM",
      "Never end with \"I'll send you the link.\" Send it while you're both on the call, walk them through checkout, and stay on until the payment is confirmed. A link sent later is a sale lost."
    ],
    "icons": [
      "gold_3c3d49a6a5"
    ]
  },
  "m4-s12": {
    "kind": "cards",
    "kicker": "PART 2 OF 5 · CLOSING LOW-TICKET OFFERS",
    "title": "Recommending the right tier",
    "cols": 2,
    "texts": [
      "EXAMPLE: MASTER YOUR MONEY CHALLENGE (JOSHUA ALUFA)",
      "IF THEY SAY…",
      "\"I just want to learn\"",
      "\"I want to be live and ask questions\"",
      "\"I want everything\"",
      "General Admission — $97. Daily sessions and the community.",
      "VIP — $197. Live Zoom sessions.",
      "Platinum — $497 (code VIP = $100 off for VIP buyers). Networking Night and Telegram.",
      "Check, don't assume: \"Based on what you said about [their goal], which of those sounds most like what you need?\" Recommend from their answer. Prices from the Challenge Info tab only.",
      "Check, don't assume:",
      "\"Based on what you said about [their goal], which of those sounds most like what you need?\"",
      "Recommend from their answer. Prices from the Challenge Info tab only."
    ],
    "icons": [
      "gold_9c4420f7ef"
    ],
    "cards": []
  },
  "m4-s13": {
    "kind": "sample",
    "kicker": "PART 2 OF 5 · CLOSING LOW-TICKET OFFERS",
    "title": "Sample low-ticket close (about 5 minutes)",
    "sample": "m4-s13"
  },
  "m4-qc-14": {
    "kind": "qc",
    "lead": "Read each moment from a low-ticket call. What should the agent do next?",
    "options": [
      "Send the link now",
      "Ask discovery questions",
      "Recommend from their answers",
      "Confirm access + log it"
    ],
    "items": [
      {
        "prompt": "The lead says, \"VIP sounds good.\"",
        "answer": 0
      },
      {
        "prompt": "The lead hasn't said what they want yet",
        "answer": 1
      },
      {
        "prompt": "You're about to recommend Platinum because it pays more",
        "answer": 2
      },
      {
        "prompt": "The payment just went through",
        "answer": 3
      }
    ],
    "kicker": "PART 2 OF 5 · CLOSING LOW-TICKET OFFERS",
    "title": "Quick check: the next step"
  },
  "m4-s-p3": {
    "kind": "section",
    "num": "The enrollment call",
    "title": "Part 3 · Closing high-ticket offers",
    "subtitle": ""
  },
  "m4-s17": {
    "kind": "table",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "Low-ticket vs high-ticket closing",
    "lead": "",
    "headers": [
      "",
      "Low-ticket",
      "High-ticket"
    ],
    "rows": [
      [
        "Examples",
        "Challenge tickets, VIP and Diamond upgrades",
        "MYM Bootcamp ($15,000), Certification ($5,800)"
      ],
      [
        "Call length",
        "5–15 minutes",
        "30–60 minutes"
      ],
      [
        "Where it happens",
        "Calls after webinars and events",
        "Booked calls, Next Steps and Group Enrollment calls"
      ],
      [
        "Discovery",
        "Short: problem, goal, why now",
        "Deep: problem, impact, consequence, past attempts"
      ],
      [
        "Qualifying",
        "Which tier fits them",
        "Commitment, timing, decision-makers, how they'd invest"
      ],
      [
        "The close",
        "Purchase on the call",
        "Paid in full, deposit, or approved payment plan"
      ]
    ],
    "flips": false
  },
  "m4-s18": {
    "kind": "flow",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "The high-ticket enrollment call flow",
    "texts": [
      "Connect + frame",
      "Deep discovery",
      "Consequence",
      "Qualify",
      "Transition + present",
      "Commit + close",
      "Set the agenda for the call",
      "Situation, problems, impact",
      "Cost of staying the same",
      "Commitment, timing, decision, investment",
      "Only what solves their problems",
      "Payment option, then reinforce",
      "Set the frame at the start: \"I'd love to learn more about where you are and where you want to be. If it looks like a fit, I'll walk you through how the program works. If not, I'll tell you. Fair?\""
    ],
    "icons": [
      "gold_9c4420f7ef"
    ]
  },
  "m4-s19": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "High-ticket questions: go deeper",
    "cols": 2,
    "texts": [
      "Consequence",
      "Qualify",
      "Help them feel the cost of staying the same",
      "Commitment, timing, decision and investment",
      "\"What happens if you're still in this same spot a year from now?\" \"What has this already cost you, in money, time or stress?\" \"What have you tried before? Why didn't it work?\"",
      "\"What happens if you're still in this same spot a year from now?\"",
      "\"What has this already cost you, in money, time or stress?\"",
      "\"What have you tried before? Why didn't it work?\"",
      "\"On a scale of 1 to 10, how committed are you to fixing this? Why that number?\" \"Why is now the right time?\" \"Is anyone else involved in a decision like this?\" \"If this is a fit, how would you want to handle the investment: in full, or with a payment option?\"",
      "\"On a scale of 1 to 10, how committed are you to fixing this? Why that number?\"",
      "\"Why is now the right time?\"",
      "\"Is anyone else involved in a decision like this?\"",
      "\"If this is a fit, how would you want to handle the investment: in full, or with a payment option?\""
    ],
    "icons": [],
    "cards": []
  },
  "m4-s20": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "Presenting and committing on a high-ticket call",
    "cols": 2,
    "texts": [
      "Present",
      "Commit",
      "Two or three of their problems, in their words",
      "Let them say why it's right, then ask",
      "\"You said [problem 1]. In the Bootcamp, you'll [how it helps].\" \"You mentioned [problem 2]. That's where [part of program] comes in.\" \"Does that make sense for where you are?\"",
      "\"You said [problem 1]. In the Bootcamp, you'll [how it helps].\"",
      "\"You mentioned [problem 2]. That's where [part of program] comes in.\"",
      "\"Does that make sense for where you are?\"",
      "\"Do you feel this could be what you've been looking for?\" \"Why do you feel that way?\" \"What part do you feel would help you the most?\" \"Where would you like to go from here?\"",
      "\"Do you feel this could be what you've been looking for?\"",
      "\"Why do you feel that way?\"",
      "\"What part do you feel would help you the most?\"",
      "\"Where would you like to go from here?\""
    ],
    "icons": [],
    "cards": []
  },
  "m4-s21": {
    "kind": "cards",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "Handling the investment",
    "cols": 2,
    "texts": [
      "EXAMPLES FROM THE MARKETING PLANS (CHECK THE LIVE PLAN BEFORE EVERY CALL)",
      "MASTER YOUR MONEY BOOTCAMP",
      "CERTIFIED APPS BUILDER CERTIFICATION",
      "$15,000 in full",
      "$5,800 in full",
      "Or a $1,000 deposit to secure a spot, then next-step payments (Joshua Alufa).",
      "Or a $1,000 deposit, or 3 × $2,067, or 6 × $1,033 (Justin Burns).",
      "Ask, don't assume",
      "Never invent terms",
      "Custom links: last resort",
      "\"Which option works best for you: in full, or the deposit to secure your spot?\"",
      "No made-up discounts, deadlines, seat limits or guarantees.",
      "Standard checkout first. Custom links only with your manager's OK."
    ],
    "icons": [
      "gold_9c4420f7ef",
      "gold_d8e39e3480",
      "gold_a45cd5c64d"
    ],
    "cards": []
  },
  "m4-s22": {
    "kind": "sample",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "Sample high-ticket close (key moments)",
    "sample": "m4-s22"
  },
  "m4-reflect": {
    "kind": "reflect",
    "kicker": "PART 3 OF 5 · CLOSING HIGH-TICKET OFFERS",
    "title": "Reflect: your closing habits",
    "heading": "Pause and reflect",
    "intro": "Think about your last few closing calls, low-ticket or high-ticket. Be honest about where you rush.",
    "icon": "gold_cafe6570ca",
    "prompts": [
      "Which stage do you most often rush or skip?",
      "Do you ask a committing question before you ask for the sale?",
      "How will you bring up the investment earlier next time?"
    ]
  },
  "m4-s-p4": {
    "kind": "section",
    "num": "Agree, clarify, and go back to the questions",
    "title": "Part 4 · Objections at the close",
    "subtitle": ""
  },
  "m4-s25": {
    "kind": "flow",
    "kicker": "PART 4 OF 5 · OBJECTIONS AT THE CLOSE",
    "title": "The 6-step objection pattern",
    "texts": [
      "Agree first",
      "Find the real concern",
      "Clarify",
      "Acknowledge, no rebuttal: \"That makes sense.\"",
      "\"Is it the program, or something else?\"",
      "\"What do you mean by that?\"",
      "Go back",
      "\"Let's suppose…\"",
      "Commit",
      "Return to the stage you skipped: problem or consequence",
      "\"Let's suppose that weren't an issue. Would this be right for you?\"",
      "Always agree a next step, with a time"
    ],
    "icons": []
  },
  "m4-s26": {
    "kind": "table",
    "kicker": "PART 4 OF 5 · OBJECTIONS AT THE CLOSE",
    "title": "Four common closing objections",
    "lead": "",
    "headers": [
      "When they say…",
      "You ask… (then commit to a next step)"
    ],
    "rows": [
      [
        "\"It's too expensive.\"",
        "\"That makes sense. Too expensive compared to what?\" … \"What has it cost you to stay where you are?\" … \"Let's suppose the money worked out. Would this be right for you?\""
      ],
      [
        "\"I need to think about it.\"",
        "\"Of course. What specifically do you want to think through?\" … \"Is it the program, the timing, or the investment?\""
      ],
      [
        "\"I need to ask my spouse.\"",
        "\"That's smart. What do you think they'll want to know?\" … \"How do you feel about it yourself?\" … \"Can we set a time to talk with both of you?\""
      ],
      [
        "\"Just send me the link.\"",
        "\"Happy to. Just so I know, is there anything stopping you from doing it together right now, while I'm here to help?\""
      ]
    ],
    "flips": true
  },
  "m4-s27": {
    "kind": "cards",
    "kicker": "PART 4 OF 5 · OBJECTIONS AT THE CLOSE",
    "title": "Integrity rules at the close",
    "cols": 3,
    "texts": [
      "No invented urgency",
      "No promised results",
      "No made-up deadlines, seat limits, bonuses or extensions.",
      "Never guarantee income, results or outcomes.",
      "Accurate prices only",
      "One Coach, One Offer",
      "Prices and payment terms from the marketing plan, every time.",
      "Only the lead's own coach's programs. Never compare coaches.",
      "Approved payment options",
      "Log every outcome",
      "Standard checkout first. Custom links only with your manager's OK.",
      "Disposition, notes and next step in the CRM before the next call."
    ],
    "icons": [
      "gold_d8e39e3480",
      "gold_8ef98698fc",
      "gold_ec89e4e837",
      "gold_e91566727a",
      "gold_a45cd5c64d",
      "gold_817ef34825"
    ],
    "cards": []
  },
  "m4-qc-28": {
    "kind": "qc",
    "lead": "Which step of the 6-step pattern is each line?",
    "options": [
      "Agree first",
      "Find the real concern",
      "Clarify",
      "Go back",
      "\"Let's suppose\"",
      "Commit"
    ],
    "items": [
      {
        "prompt": "\"That makes sense.\"",
        "answer": 0
      },
      {
        "prompt": "\"What do you mean by that?\"",
        "answer": 2
      },
      {
        "prompt": "\"Let's suppose the money worked out. Would this be right for you?\"",
        "answer": 4
      },
      {
        "prompt": "\"Can we talk again tomorrow at 7 PM?\"",
        "answer": 5
      }
    ],
    "kicker": "PART 4 OF 5 · OBJECTIONS AT THE CLOSE",
    "title": "Quick check: name the step"
  },
  "m4-s-p5": {
    "kind": "section",
    "num": "Record two practice closes",
    "title": "Part 5 · Practice",
    "subtitle": ""
  },
  "m4-practice": {
    "kind": "practice",
    "kicker": "PART 5 OF 5 · PRACTICE",
    "title": "Practice activity: record two closes",
    "texts": [
      "Your steps",
      "Closing checklist",
      "Write two scripts Low-ticket and high-ticket, for your coach",
      "Write two scripts",
      "Low-ticket and high-ticket, for your coach",
      "Lead talked more than I did",
      "Transition used the lead's own words",
      "Record two calls A teammate plays the lead, with 1+ objection each",
      "Record two calls",
      "A teammate plays the lead, with 1+ objection each",
      "Presented only what solved their problems",
      "Asked a committing question + \"why?\"",
      "Self-score Use the checklist on the right",
      "Self-score",
      "Use the checklist on the right",
      "Quoted prices accurately from the plan",
      "Submit Scripts, recordings and word tracks to your trainer",
      "Submit",
      "Scripts, recordings and word tracks to your trainer",
      "Handled the objection with the 6 steps",
      "Got payment or a next step with a time"
    ],
    "module": "m4"
  },
  "m4-assess-intro": {
    "kind": "assess",
    "title": "Assessment · Check for understanding",
    "subtitle": "10 multiple-choice items  ·  Passing score: 8/10",
    "begin": "Begin the assessment  →"
  },
  "m4-quiz1": {
    "kind": "quiz",
    "title": "Assessment: questions 1–2",
    "indexes": [
      0,
      1
    ]
  },
  "m4-quiz2": {
    "kind": "quiz",
    "title": "Assessment: questions 3–4",
    "indexes": [
      2,
      3
    ]
  },
  "m4-quiz3": {
    "kind": "quiz",
    "title": "Assessment: questions 5–6",
    "indexes": [
      4,
      5
    ]
  },
  "m4-quiz4": {
    "kind": "quiz",
    "title": "Assessment: questions 7–8",
    "indexes": [
      6,
      7
    ]
  },
  "m4-quiz5": {
    "kind": "quiz",
    "title": "Assessment: questions 9–10",
    "indexes": [
      8,
      9
    ]
  },
  "m4-result": {
    "kind": "result",
    "title": "Your result"
  },
  "m4-takeaways": {
    "kind": "takeaways",
    "title": "Key takeaways",
    "items": [
      {
        "title": "The close is earned early",
        "body": "85% questions. The ask is just 5%."
      },
      {
        "title": "Close on the call",
        "body": "Send the link live. Stay until it's done."
      },
      {
        "title": "Go deeper for high-ticket",
        "body": "Consequence, qualifying, then the investment."
      },
      {
        "title": "Agree, then ask",
        "body": "Six steps. No arguing. Always a next step."
      }
    ],
    "next": "Next step: send your scripts, recordings and objection word tracks to your trainer"
  }
};

export const ACADEMY_VIEWS: Record<string, AcademyView> = {
  ...ACADEMY_VIEWS_M2_M4,
  ...HRIS_VIEWS,
};

export const SAMPLE_CALLS = {
  "m4-s13": [
    { speaker: "Agent", text: "Hi Dana, it's Jay from Joshua's team. You were on tonight's Master Your Money class. What stood out to you?", tag: "Connect" },
    { speaker: "Lead", text: "The part about getting out of debt. That's me right now." },
    { speaker: "Agent", text: "Hmm. How long has the debt been weighing on you?", tag: "Problem" },
    { speaker: "Lead", text: "Two years. I keep paying but it never goes down." },
    { speaker: "Agent", text: "And if nothing changes, where does that leave you next year?", tag: "Consequence" },
    { speaker: "Lead", text: "Honestly, same place. Or worse." },
    { speaker: "Agent", text: "You said you keep paying but it never goes down. That's exactly what Joshua covers in the 5-day challenge. Want me to walk you through the options?", tag: "Transition" },
    { speaker: "Lead", text: "Sure." },
    { speaker: "Agent", text: "GA is $97, VIP is $197 for the live Zoom sessions. Which sounds more like what you need?", tag: "Recommend" },
    { speaker: "Lead", text: "VIP. I want to ask questions." },
    { speaker: "Agent", text: "Do you feel the challenge could help you finally get the debt moving? Why do you feel that way?", tag: "Commit" },
    { speaker: "Lead", text: "Yes, because I need a plan, not more guessing." },
    { speaker: "Agent", text: "Love that. I'm texting you the VIP link now. I'll stay on while you check out.", tag: "Close" },
  ],
  "m4-s22": [
    { speaker: "Agent", text: "Earlier you said you're making good money but none of it is staying. What happens if that's still true a year from now?", tag: "Consequence" },
    { speaker: "Lead", text: "Then I've wasted another year. I can't keep doing that." },
    { speaker: "Agent", text: "If this turns out to be a fit, how would you want to handle the investment: in full, or with a deposit?", tag: "Qualify" },
    { speaker: "Lead", text: "Probably a deposit to start." },
    { speaker: "Agent", text: "You said no budget and no plan. In the Bootcamp, Joshua builds both with you, step by step. Does that make sense for you?", tag: "Present" },
    { speaker: "Lead", text: "Yes, that's exactly what's missing." },
    { speaker: "Agent", text: "Do you feel this could be what you've been looking for? Why do you feel that way?", tag: "Commit" },
    { speaker: "Lead", text: "Yes. I've tried on my own and it's not working." },
    { speaker: "Agent", text: "Where would you like to go from here?", tag: "Commit" },
    { speaker: "Lead", text: "I want to get started." },
    { speaker: "Agent", text: "It's $15,000 in full, or a $1,000 deposit today to secure your spot. Which works best?", tag: "Close" },
    { speaker: "Lead", text: "The deposit." },
    { speaker: "Agent", text: "Great decision. I'm sending the deposit link now, and I'll stay on while you complete it.", tag: "Close" },
  ],
} as const;

export const OBJECTION_FLIPS = [
  { say: '"It\'s too expensive."', ask: ['"That makes sense. Too expensive compared to what?"', '"What has it cost you to stay where you are?"', '"Let\'s suppose the money worked out. Would this be right for you?"'] },
  { say: '"I need to think about it."', ask: ['"Of course. What specifically do you want to think through?"', '"Is it the program, the timing, or the investment?"'] },
  { say: '"I need to ask my spouse."', ask: ['"That\'s smart. What do you think they\'ll want to know?"', '"How do you feel about it yourself?"', '"Can we set a time to talk with both of you?"'] },
  { say: '"Just send me the link."', ask: ['"Happy to. Just so I know, is there anything stopping you from doing it together right now, while I\'m here to help?"'] },
] as const;
