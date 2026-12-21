/** LP7 Sales Academy Modules 2–5. Assessment answer indexes stay on the server. */

import { hrisModule } from "./hris-module.ts";

type CourseSlide = {
  id: string;
  title: string;
  label?: string;
  sec: string;
  transcript: string;
  audio: boolean;
};

type CourseQuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  reviewSlideId: string;
};

const m2Screens: CourseSlide[] = [
  { id: "m2-title", sec: "intro", title: "Overview of The Funnel Pros", transcript: "Welcome to Module 2 of the LP7 Sales Academy: Overview of The Funnel Pros. In Module 1 you learned how to sell with NEPQ. In this module you'll learn who you're selling for: what The Funnel Pros does, how its funnels turn ads into sales, which coaches we support, and how the TFP sales floor runs day to day. Everything in this module is internal. Let's begin.", audio: true },
  { id: "m2-objective", sec: "intro", title: "Course objective", transcript: "Here's the goal of this module. By the end, you'll understand how The Funnel Pros works and where you fit in it, so you can walk onto the TFP floor ready to sell for any coach you're assigned. You'll learn four things: what TFP is and how LP7 partners with it, how a TFP funnel moves a lead from an ad to a sale, which coaches and offers we support and where to find the details, and the tools, rhythm and rules of the TFP floor.", audio: true },
  { id: "m2-outputs", sec: "intro", title: "Expected output by the end of the course", transcript: "Here's what you'll produce by the end of this module. First, a one-page cheat sheet for your assigned coach, filled in from the Knowledge Base. Second, a funnel map that shows how that coach's leads move from ad to sale. Third, your weekly calendar for that coach's events, converted to Manila time. And finally, a score of at least 8 out of 10 on the assessment.", audio: true },
  { id: "m2-agenda", sec: "intro", title: "What we'll cover", transcript: "This module has five parts and a final assessment. First, who The Funnel Pros are. Then how a TFP funnel makes money. Then the coaches we support. Then how the TFP floor runs. Then you'll practice by building your coach cheat sheet, and finish with the assessment. Plan for about 50 minutes.", audio: true },
  { id: "m2-howto", sec: "intro", title: "How to take this module", transcript: "Before we begin, a quick reminder of how this works. Go at your own pace and pause any time. Listen to the narration on each slide. Stop and answer the quick checks and reflections. At the end, build your coach cheat sheet, take the assessment, and send your work to your trainer.", audio: true },
  { id: "m2-s-p1", sec: "p1", title: "Part 1 · Who The Funnel Pros are", transcript: "Part 1. Who The Funnel Pros are. Let's start with what TFP does and how LP7 fits into the picture.", audio: true },
  { id: "m2-s7", sec: "p1", title: "What The Funnel Pros does", transcript: "The Funnel Pros, or TFP, calls itself the number one agency for done-for-you virtual event funnels. It builds webinar and challenge funnels for coaches, course creators and influencers. It builds the funnels and landing pages, runs the ads, plans the events like webinars, challenges and summits, sends the email and text follow-ups, and runs the sales floor that turns leads into buyers. That last part is where you come in.", audio: true },
  { id: "m2-s8", sec: "p1", title: "How TFP partners with coaches", transcript: "TFP works with each coach in four steps. Consultation, to understand the coach and their goals. Strategy, to plan the event and the offers. Execution, where TFP builds the funnel and runs the event from start to finish, supplying the staff, strategy and resources. And Support, to keep improving results. On its website, TFP says it has generated over 40 million dollars in cash collected for its clients. That's useful context for you, but it's TFP's own marketing claim, so don't quote it to leads. Leads are buying from the coach, not from TFP.", audio: true },
  { id: "m2-s9", sec: "p1", title: "How LP7 and TFP work together", transcript: "Here's how the three parties fit together. The coach is the expert. They own the brand, the content and the programs. TFP is the marketing partner. It builds the funnel, runs the events and sets the offers. LP7 provides the trained sales agents who work on the TFP floor. On every call, you speak on behalf of the coach's brand, using the offers TFP has approved. Get this right and the lead experiences one smooth team.", audio: true },
  { id: "m2-qc-10", sec: "p1", title: "Quick check: true or false", transcript: "Quick check. Decide whether each statement is true or false. Number 1: TFP builds funnels, runs events and sets the offers for its coach clients. Number 2: On a call, you introduce yourself as calling from The Funnel Pros. Number 3: LP7 provides the trained sales agents who work on the TFP floor. Number 4: You can offer any program you think would help the lead. Select an answer for each item to check it.", audio: true },
  { id: "m2-s-p2", sec: "p2", title: "Part 2 · How a TFP funnel makes money", transcript: "Part 2. How a TFP funnel makes money. Understanding the funnel tells you where each lead is, and what the next step should be.", audio: true },
  { id: "m2-s13", sec: "p2", title: "The TFP funnel, step by step", transcript: "Every TFP campaign follows the same basic path. Ads and the coach's audience bring people to a registration page. Email, text and calls remind them to show up. The live event, a webinar, challenge or summit, teaches and builds trust. At the end, the coach makes an offer, usually a low-ticket ticket, membership or upgrade. Buyers and serious leads then book a call, and closers enroll the right people into the coach's high-ticket program. Your calls happen at almost every step.", audio: true },
  { id: "m2-s14", sec: "p2", title: "The offer ladder", transcript: "TFP offers are built like a ladder. The bottom step is free: the webinar or a general admission summit ticket. The middle step is low-ticket: paid challenge tickets in tiers like General Admission, VIP and Platinum, VIP upgrades, memberships and toolkits. These front-end sales help pay for the ads. The top step is high-ticket: accelerators, certifications, masterminds and inner circles. This is where most of the profit is, and it's the long-term goal of every funnel. Exact offers and prices change, so always check the Knowledge Base.", audio: true },
  { id: "m2-s15", sec: "p2", title: "Types of TFP events", transcript: "TFP runs several kinds of events, and each one changes your calling plan. Weekly live webinars and evergreen webinars with encore replays are the most common. Challenges run three to five days and sell tiered tickets. Summits bring several speakers together. Bootcamps and buildathons teach hands-on skills. Coaches also run in-person events, sometimes with livestream tickets, and short flash offers like a Black Friday sale. Your marketing plan tells you which events are coming for your coach.", audio: true },
  { id: "m2-s16", sec: "p2", title: "A campaign from start to finish", transcript: "Most campaigns follow a similar lifecycle. Registration or a waitlist opens and ads start. The event runs. The offer opens, often during the event itself. Emails and texts go out every day while the cart is open. Then the cart closes. One firm rule: when TFP says the cart closes, it closes. Never invent a deadline, an extension, a discount or a bonus that hasn't been announced. If a lead asks for something that isn't approved, tell them you'll check, and ask your floor manager.", audio: true },
  { id: "m2-reflect", sec: "p2", title: "Reflect: a funnel you've seen", transcript: "Let's pause and reflect. Think of a time an ad led you to sign up for something online, like a free webinar or class. What was the free step that got you in? What did they offer you first, and at what price? And what was the bigger program they really wanted you to join? Seeing the ladder from the buyer's side will help you understand your leads.", audio: true },
  { id: "m2-s-p3", sec: "p3", title: "Part 3 · The coaches we support", transcript: "Part 3. The coaches we support. Let's look at the coach accounts on the TFP floor, the rules for talking about them, and where to find their offer details.", audio: true },
  { id: "m2-s19", sec: "p3", title: "The TFP coach roster", transcript: "Here are the main TFP coach accounts as of December 2026. Michael Tucker, through Million Dollar Secrets and Lead Stacker, helps entrepreneurs get seen and get more customers, with summits, livestreams and academies. Justin Burns, through Apps Built With AI and Goat Elite, teaches people to build with AI through bootcamps, masterclasses, an accelerator and a certification. Joshua Alufa, through Midas Treasury and the Persuasion Protocol, runs the Master Your Money Challenge and weekly webinars. Tiffany Pellot, through AI with Tiff, runs weekly webinars, a community and an AI automation bootcamp. The roster changes, so always confirm your assigned coach with your floor manager.", audio: true },
  { id: "m2-s20", sec: "p3", title: "Rule: One Coach, One Offer", transcript: "This is one of the most important rules on the floor. Every lead belongs to one coach, and you only ever talk about that coach's offer. Never mention, pitch, compare or share another coach's offer, link, testimonials or client list. Confirm which coach the lead belongs to in the CRM before you dial, and close the last coach's script and tabs when you switch. If a lead isn't a fit, end the call politely and note it. Don't redirect them to another coach. Only LP7 leadership can approve a referral between coaches.", audio: true },
  { id: "m2-s21", sec: "p3", title: "Where to find offer details", transcript: "Offers and prices change often, so never sell from memory. Use these three sources. First, the TFP Knowledge Base, which lists each coach's products, target audience, low- and high-ticket offers, prices, landing pages and payment plans. Second, each coach's marketing plan, which shows the upcoming events and dates. Third, announcements in the TFP sales team Slack channel, where new offers, launches and changes are posted. If it isn't in one of these places, don't say it. Ask your floor manager.", audio: true },
  { id: "m2-qc-22", sec: "p3", title: "Quick check: free, low or high-ticket", transcript: "Quick check. Decide whether each offer is free, low-ticket or high-ticket. Number 1: Summit general admission ticket Number 2: VIP upgrade for a webinar Number 3: Platinum ticket for a 5-day challenge Number 4: Certification program sold on a booked call Number 5: Mastermind with a deposit Select an answer for each item to check it.", audio: true },
  { id: "m2-s-p4", sec: "p4", title: "Part 4 · Working on the TFP floor", transcript: "Part 4. Working on the TFP floor. Now let's look at the roles on the floor, the tools you'll use, your daily rhythm, and the rules everyone follows.", audio: true },
  { id: "m2-s25", sec: "p4", title: "Roles on the TFP floor", transcript: "The sales floor has three main roles. Low-ticket agents call registrants and webinar leads and sell tickets, upgrades and memberships. Appointment setters qualify interested leads and book calls on the closers' calendars. High-ticket closers take those calls and enroll clients into the coach's high-ticket program. Behind the floor, TFP's other teams support you: operations, customer support, marketing and copy, and funnels and tech. Know who to ask, so you never guess.", audio: true },
  { id: "m2-s26", sec: "p4", title: "Your tools and channels", transcript: "Here are the tools you'll use every shift. GoHighLevel, or GHL, is the CRM. Every call you make must be logged there. If it isn't logged, it didn't happen. The dialer is how you call leads. Slack is where the team talks: the TFP sales team channel for announcements, each coach's client channel, and the daily EOD channel for your end-of-day report. Zoom is where the webinars run. And the Knowledge Base and marketing plans hold the offer details. A tip from the team: use a separate browser for your TFP accounts so logins don't clash.", audio: true },
  { id: "m2-s27", sec: "p4", title: "Your daily rhythm", transcript: "Here's what a typical shift looks like. Before your shift, check the sales team channel and your coach's plan for anything new. Be ready and seated when your shift starts. Being five or more minutes late leads to a formal warning. During the shift, dial your leads and log every call in GHL. On webinar nights, attend the webinar live. It's mandatory. Then call webinar leads for up to one hour after it ends, hot leads first. At the end of your shift, post your EOD report in the EOD channel.", audio: true },
  { id: "m2-s28", sec: "p4", title: "Time zones: US Eastern to Manila", transcript: "TFP schedules everything in US Eastern Time, but you work in Manila. During US standard time, roughly November to March, Manila is thirteen hours ahead of Eastern. During US daylight time, roughly March to November, Manila is twelve hours ahead. So a Tuesday webinar at 7 PM Eastern in December starts at 8 AM Wednesday in Manila. Always check which date the event lands on in Manila, and plan your calling window from there.", audio: true },
  { id: "m2-s29", sec: "p4", title: "The TFP floor rules", transcript: "Let's sum up the floor rules. Attend every assigned webinar live. Call webinar leads for up to one hour after it ends. Follow One Coach, One Offer. Log every call in GHL. Never invent results, urgency, discounts or policies, and quote prices and terms only from approved sources. Meet your dial targets on average across the week, and be ready and seated on time. And keep client information inside its own channel: never discuss one coach's details in another coach's channel, and never share the client list with leads.", audio: true },
  { id: "m2-qc-30", sec: "p4", title: "Quick check: convert to Manila time", transcript: "Quick check. It's December, so use ET + 13 hours. What day and time is each event in Manila? Number 1: Tuesday webinar at 7:00 PM ET Number 2: Thursday webinar at 9:00 AM ET Number 3: Saturday summit at 12:00 PM ET Number 4: Monday encore at 8:00 PM ET Select an answer for each item to check it.", audio: true },
  { id: "m2-s-p5", sec: "p5", title: "Part 5 · Practice", transcript: "Part 5. Practice. Now you'll put it all together for the coach you're assigned to.", audio: true },
  { id: "m2-practice", sec: "p5", title: "Practice activity: build your coach cheat sheet", transcript: "Here's your practice activity. Confirm your assigned coach with your floor manager. Then open the Knowledge Base and that coach's marketing plan, and build a one-page cheat sheet. Next, draw a simple funnel map for the coach, from traffic to high-ticket. Then build your week plan, converting every event to Manila time and marking your calling windows. Use the checklist on the right to make sure nothing is missing, then send all three to your trainer.", audio: true },
  { id: "m2-assess-intro", sec: "assess", title: "Assessment · Check for understanding", transcript: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.", audio: true },
  { id: "m2-quiz1", sec: "assess", title: "Assessment: questions 1–2", transcript: "Question 1. What is LP7's role in its partnership with The Funnel Pros? A: Building the coaches' funnels and running their ads. B: Providing trained sales agents who call and sell for TFP's coach clients. C: Creating the coaches' course content. D: Processing refunds for coach programs. Question 2. Which order shows how a typical TFP funnel works? A: Live event → Ads → Offer → Registration page. B: Offer → Registration page → Ads → Live event. C: Registration page → Offer → Live event → Ads. D: Ads → Registration page → Live event → Offer. Choose one answer for each question.", audio: true, label: "Assessment: questions 1–2" },
  { id: "m2-quiz2", sec: "assess", title: "Assessment: questions 3–4", transcript: "Question 3. Which of these is a high-ticket offer? A: A VIP upgrade for a webinar. B: A general admission summit ticket. C: A certification program sold on a booked call. D: A challenge VIP ticket. Question 4. A lead asks about a program from a different coach. What do you do? A: Share the other coach's link so they can check it out. B: Compare the two programs to help them decide. C: Stay with the offer of the coach the lead belongs to and don't discuss the other one. D: Transfer them to the other coach's agent. Choose one answer for each question.", audio: true, label: "Assessment: questions 3–4" },
  { id: "m2-quiz3", sec: "assess", title: "Assessment: questions 5–6", transcript: "Question 5. Where should you check current prices before a call? A: The Knowledge Base, the coach's marketing plan, and #fp-sales-team announcements. B: Your memory of last month's campaign. C: Whatever the lead says they saw. D: Another coach's sales page. Question 6. It's December. A webinar starts Tuesday at 7:00 PM ET. When is that in Manila? A: Tuesday 7:00 AM. B: Wednesday 8:00 AM. C: Wednesday 7:00 PM. D: Tuesday 8:00 PM. Choose one answer for each question.", audio: true, label: "Assessment: questions 5–6" },
  { id: "m2-quiz4", sec: "assess", title: "Assessment: questions 7–8", transcript: "Question 7. What must you do right after an assigned webinar ends? A: Log off; the webinar was your last task. B: Wait until the next day to call. C: Email the leads instead of calling. D: Call webinar leads for up to 1 hour, hot leads first, and log every attempt. Question 8. A call you made isn't logged in GHL. What does that mean? A: It counts as if it never happened. B: It's fine as long as you remember it. C: Your manager will log it for you. D: It only matters for high-ticket calls. Choose one answer for each question.", audio: true, label: "Assessment: questions 7–8" },
  { id: "m2-quiz5", sec: "assess", title: "Assessment: questions 9–10", transcript: "Question 9. The cart has closed and a lead asks for an extension. What do you do? A: Make up a new deadline to keep the sale. B: Offer a discount to close it. C: Don't invent anything; say you'll check and ask your floor manager. D: Tell them yes and sort it out later. Question 10. Who takes booked calls and enrolls clients into high-ticket programs? A: Customer support. B: High-ticket closers. C: The copywriting team. D: The funnels and tech team. Choose one answer for each question.", audio: true, label: "Assessment: questions 9–10" },
  { id: "m2-result", sec: "assess", title: "Your assessment result", transcript: "", audio: false },
  { id: "m2-takeaways", sec: "wrap", title: "Key takeaways", transcript: "Great work. Let's close with four key takeaways. On every call, you are the coach's team. Know the funnel: free, then low-ticket, then high-ticket. Follow One Coach, One Offer. And log everything, because if it isn't logged, it didn't happen. Your next step is to send your cheat sheet, funnel map and week plan to your trainer.", audio: true },
];

const m2Quiz: CourseQuizQuestion[] = [
  { id: "m2-q1", prompt: "What is LP7's role in its partnership with The Funnel Pros?", choices: ["Building the coaches' funnels and running their ads","Providing trained sales agents who call and sell for TFP's coach clients","Creating the coaches' course content","Processing refunds for coach programs"], answer: 1, reviewSlideId: "m2-s9" },
  { id: "m2-q2", prompt: "Which order shows how a typical TFP funnel works?", choices: ["Live event → Ads → Offer → Registration page","Offer → Registration page → Ads → Live event","Registration page → Offer → Live event → Ads","Ads → Registration page → Live event → Offer"], answer: 3, reviewSlideId: "m2-s13" },
  { id: "m2-q3", prompt: "Which of these is a high-ticket offer?", choices: ["A VIP upgrade for a webinar","A general admission summit ticket","A certification program sold on a booked call","A challenge VIP ticket"], answer: 2, reviewSlideId: "m2-s14" },
  { id: "m2-q4", prompt: "A lead asks about a program from a different coach. What do you do?", choices: ["Share the other coach's link so they can check it out","Compare the two programs to help them decide","Stay with the offer of the coach the lead belongs to and don't discuss the other one","Transfer them to the other coach's agent"], answer: 2, reviewSlideId: "m2-s20" },
  { id: "m2-q5", prompt: "Where should you check current prices before a call?", choices: ["The Knowledge Base, the coach's marketing plan, and #fp-sales-team announcements","Your memory of last month's campaign","Whatever the lead says they saw","Another coach's sales page"], answer: 0, reviewSlideId: "m2-s21" },
  { id: "m2-q6", prompt: "It's December. A webinar starts Tuesday at 7:00 PM ET. When is that in Manila?", choices: ["Tuesday 7:00 AM","Wednesday 8:00 AM","Wednesday 7:00 PM","Tuesday 8:00 PM"], answer: 1, reviewSlideId: "m2-s28" },
  { id: "m2-q7", prompt: "What must you do right after an assigned webinar ends?", choices: ["Log off; the webinar was your last task","Wait until the next day to call","Email the leads instead of calling","Call webinar leads for up to 1 hour, hot leads first, and log every attempt"], answer: 3, reviewSlideId: "m2-s27" },
  { id: "m2-q8", prompt: "A call you made isn't logged in GHL. What does that mean?", choices: ["It counts as if it never happened","It's fine as long as you remember it","Your manager will log it for you","It only matters for high-ticket calls"], answer: 0, reviewSlideId: "m2-s26" },
  { id: "m2-q9", prompt: "The cart has closed and a lead asks for an extension. What do you do?", choices: ["Make up a new deadline to keep the sale","Offer a discount to close it","Don't invent anything; say you'll check and ask your floor manager","Tell them yes and sort it out later"], answer: 2, reviewSlideId: "m2-s16" },
  { id: "m2-q10", prompt: "Who takes booked calls and enrolls clients into high-ticket programs?", choices: ["Customer support","High-ticket closers","The copywriting team","The funnels and tech team"], answer: 1, reviewSlideId: "m2-s25" },
];

const m3Screens: CourseSlide[] = [
  { id: "m3-title", sec: "intro", title: "Meet the TFP Coaches", transcript: "Welcome to Module 3 of the LP7 Sales Academy: Meet the TFP Coaches. In Module 2 you learned how The Funnel Pros works. Now you'll get to know three of the coaches you'll sell for: Justin Burns, Joshua Alufa and Michael Tucker. For each one, you'll learn who they serve, how their funnel works, what they sell and at what price, and how to read their calendar. Everything here comes from each coach's marketing plan as of December 2026. Plans change often, so always check the live plan before a call.", audio: true },
  { id: "m3-objective", sec: "intro", title: "Course objective", transcript: "Here's the goal of this module. By the end, you'll know each coach's audience, funnel and offers well enough to sell the right offer, at the right price, through the right link, at the right time. You'll learn to describe each coach and their audience, trace each coach's funnel from first event to high-ticket offer, name each coach's ticket tiers, prices and upgrade paths, and find dates and links in the marketing plan and convert them to Manila time.", audio: true },
  { id: "m3-outputs", sec: "intro", title: "Expected output by the end of the course", transcript: "Here's what you'll produce by the end of this module. First, a coach comparison sheet covering all three coaches. Second, a written intro and offer line for each coach, using the One Coach, One Offer approved line. Third, a calendar of each coach's next events in Manila time. And finally, at least 8 out of 10 on the assessment.", audio: true },
  { id: "m3-agenda", sec: "intro", title: "What we'll cover", transcript: "This module has five parts and a final assessment. First, how to read a coach's marketing plan. Then one part each for Justin Burns, Joshua Alufa and Michael Tucker. Then you'll compare the three and practice. Plan for about 60 minutes.", audio: true },
  { id: "m3-s-p1", sec: "p1", title: "Part 1 · Reading a marketing plan", transcript: "Part 1. Reading a marketing plan. Every coach has one, and it's where you'll find dates, links and offers. Let's learn how it's organized.", audio: true },
  { id: "m3-s6", sec: "p1", title: "The tabs in a marketing plan", transcript: "Every coach's marketing plan is a Google Sheet with the same set of tabs. The Marketing Plan tab lists every event, with its date, time in US Eastern, Zoom link and notes. Challenge Info lists the challenge name and ticket prices. Funnel Pages lists every sales page, upgrade link, portal and deposit link. The Sales Hub has the offer index and custom payment links. Customer Service lists the community groups, Telegram links and support. And the itinerary tabs show the run of show for each event, minute by minute.", audio: true },
  { id: "m3-s7", sec: "p1", title: "Rules for using the plan", transcript: "A few rules for using the plan. All times are US Eastern, so always convert to Manila. Many events have separate sessions and links for each ticket tier, so send the right link to the right person. Upgrade links can depend on the current tier: for example, Justin's VIP to Diamond link only goes to verified VIPs. Custom payment links in the Sales Hub are a last resort, used only when the standard checkout won't work and your manager agrees. And if a date says TBD or a row is marked cancelled, don't promise it.", audio: true },
  { id: "m3-s-p2", sec: "p2", title: "Part 2 · Justin Burns", transcript: "Part 2. Justin Burns. Justin's brand is Apps Built With AI. He runs the busiest event calendar of the three coaches.", audio: true },
  { id: "m3-s9", sec: "p2", title: "Justin Burns: who he is and who he serves", transcript: "Justin Burns runs Apps Built With AI. He teaches everyday people and entrepreneurs how to build and launch apps and automate their businesses using AI tools like Claude, ChatGPT and Grok, even without a tech background. His calendar is packed with paid events: summits, bootcamps for specific AI tools, build-a-thons and build weeks, and masterclasses that lead into his high-ticket Certification and Accelerator programs.", audio: true },
  { id: "m3-s10", sec: "p2", title: "Justin's funnel", transcript: "Here's how Justin's funnel works. Ads drive people to a ticket page for a summit, bootcamp or build event. Buyers can upgrade from General Admission to VIP, or to Diamond or Platinum on bigger events. During the event, Justin invites people to a masterclass. The masterclass sells his two high-ticket programs: the Certified Apps Builder Certification, and the Apps Built With AI Accelerator. Your job is to move leads one step up the ladder at a time.", audio: true },
  { id: "m3-s11", sec: "p2", title: "Justin's offers and tiers", transcript: "Here are Justin's offers. Front end: summit tickets in General Admission, VIP and Diamond. Bootcamp tickets in General Admission and VIP. Build-A-Thon tickets in General Admission, Gold and Platinum. Ticket prices change by event, so check the event's page and the Sales Hub. On the high-ticket side, the Certified Apps Builder Certification is 5,800 dollars paid in full, or a 1,000 dollar deposit, with payment plans like three payments of 2,067 dollars or six payments of 1,033 dollars. The Accelerator is the other high-ticket program, with next-step payments listed in the Sales Hub.", audio: true },
  { id: "m3-s12", sec: "p2", title: "Justin's calendar: what's next", transcript: "Here's Justin's calendar from his marketing plan for the rest of December and January, with each time converted to Manila. Notice how evening events in the US land the next morning in Manila. Build Week runs December 14 to 18. The evergreen Certification masterclass is December 20. Then in January, the Marketing Agents Bootcamp on the 7th and 8th, the Future Is Now Summit on the 27th and 28th, and an in-person mastermind on January 30th with no livestream.", audio: true },
  { id: "m3-s-p3", sec: "p3", title: "Part 3 · Joshua Alufa", transcript: "Part 3. Joshua Alufa. Joshua runs the Master Your Money Challenge, and his funnel is the clearest example of the webinar-to-challenge model.", audio: true },
  { id: "m3-s14", sec: "p3", title: "Joshua Alufa: who he is and who he serves", transcript: "Joshua Alufa runs Master Your Money, under Midas Treasury. He helps people take control of their money and build wealth. His funnel follows a steady rhythm: weekly webinars with an encore replay, then a five-day Master Your Money Challenge with three ticket tiers, ending with an offer to join his high-ticket Master Your Money Bootcamp.", audio: true },
  { id: "m3-s15", sec: "p3", title: "Joshua's funnel", transcript: "Here's Joshua's funnel. Ads bring people to the Master Your Money masterclass, his weekly webinar. At the webinar, he sells challenge tickets. Buyers can upgrade from General Admission to VIP, or from VIP to Platinum. The five-day challenge runs live. On Day 4, there's an HTO Next Steps Call, and after the bonus session, a Group Enrollment Call. That's where people apply and pay a deposit for the Master Your Money Bootcamp. The cart closes, then there's an announced extension, then a final close.", audio: true },
  { id: "m3-s16", sec: "p3", title: "Joshua's offers and prices", transcript: "Here are Joshua's prices from the Challenge Info tab. General Admission is 97 dollars. VIP is 197 dollars. Platinum is 497 dollars, and VIP buyers can use the code VIP for 100 dollars off Platinum. In December, General Admission sessions run in the Facebook group, while VIP and Platinum get the live Zoom. The high-ticket Master Your Money Bootcamp is 15,000 dollars paid in full, or a 1,000 dollar deposit to secure a spot, with next-step payments after that. Custom payment links are a last resort only.", audio: true },
  { id: "m3-s17", sec: "p3", title: "Joshua's calendar: the December challenge", transcript: "Here's Joshua's December challenge, converted to Manila. It runs from a kick-off call on December 13 through Day 5 on December 18, with VIP and Platinum sessions at 6:30 PM Eastern, which is 7:30 AM in Manila, and General Admission at 7 PM Eastern, 8 AM Manila. Day 4 has the Platinum Networking Night and the HTO Next Steps Call. The bonus session is Saturday the 19th, the Group Enrollment Call is the 20th, and the cart closes at 11:59 PM Eastern on the 20th, which is 12:59 PM on the 21st in Manila. The extension opens on the 21st, and the final close is the 27th.", audio: true },
  { id: "m3-qc-18", sec: "p3", title: "Quick check: Joshua's prices", transcript: "Quick check. Without looking back, what's the price of each Master Your Money offer? Number 1: General Admission challenge ticket Number 2: VIP challenge ticket Number 3: Platinum challenge ticket Number 4: Platinum with code VIP Number 5: Bootcamp deposit to secure a spot Select an answer for each item to check it.", audio: true },
  { id: "m3-s-p4", sec: "p4", title: "Part 4 · Michael Tucker", transcript: "Part 4. Michael Tucker. Michael runs Million Dollar Secrets, and he also hosts on other coaches' events, so you'll hear his name a lot.", audio: true },
  { id: "m3-s21", sec: "p4", title: "Michael Tucker: who he is and who he serves", transcript: "Michael Tucker runs Million Dollar Secrets. He helps entrepreneurs, coaches and speakers get seen, get heard and get more customers, especially by using AI in their marketing and sales. You'll also see him host and emcee other coaches' challenges, like Joshua's. His offers include the Selling With AI Summit, masterclasses and workshops, the Grow Your Reach Grant, his Lead Stacker software, and high-ticket programs like the Marketing and AI Academy and the Stage Mastery Accelerator.", audio: true },
  { id: "m3-s22", sec: "p4", title: "Michael's funnel and offers", transcript: "Michael's funnel starts with a free or low-cost event: the Selling With AI Summit, a masterclass, or a workshop. Buyers can upgrade to VIP. At the event, he sells his main high-ticket program, the Marketing and AI Academy, and new members join an Academy Orientation Call. He also runs the Grow Your Reach Grant, which people apply for, and the Stage Mastery Accelerator. Prices for Michael's offers aren't listed in his marketing plan, so always check the Knowledge Base or ask your floor manager before quoting one.", audio: true },
  { id: "m3-s23", sec: "p4", title: "Michael's calendar: what's next", transcript: "Here's Michael's calendar for the next few weeks. The Goal Crusher Live Workshop runs December 28 and 29 at 1 PM Eastern, which is 2 AM the next day in Manila. The Grow Your Reach Grant application deadline is January 3 at 11:59 PM Eastern, then the grant livestream is January 4 at 8:30 PM Eastern, 9:30 AM January 5 in Manila. Selling With AI Live is planned for April 2027, but no date is set yet, so don't promise one.", audio: true },
  { id: "m3-s-p5", sec: "p5", title: "Part 5 · Compare and practice", transcript: "Part 5. Compare and practice. Let's put the three coaches side by side, check your understanding, and then build your comparison sheet.", audio: true },
  { id: "m3-s25", sec: "p5", title: "The three coaches side by side", transcript: "Here are the three coaches side by side. Justin, with Apps Built With AI, sells summits, bootcamps and build events, and his high-ticket offers are the Certification and the Accelerator. Joshua, with Master Your Money, sells challenge tickets from weekly webinars, and his high-ticket offer is the Master Your Money Bootcamp. Michael, with Million Dollar Secrets, sells summits, masterclasses and workshops, and his high-ticket offer is the Marketing and AI Academy. Remember: each lead belongs to one coach, and you only talk about that coach's offers.", audio: true },
  { id: "m3-qc-26", sec: "p5", title: "Quick check: name the coach", transcript: "Quick check. Which coach does each offer belong to? Number 1: Claude Mastery Bootcamp Number 2: Master Your Money Challenge Number 3: Goal Crusher Live Workshop Number 4: Certified Apps Builder Certification Number 5: Grow Your Reach Grant Select an answer for each item to check it.", audio: true },
  { id: "m3-reflect", sec: "p5", title: "Reflect: matching coach to lead", transcript: "Let's pause and reflect. Think about the leads you've spoken to recently. Which coach's audience is easiest for you to connect with, and why? Which coach's offer ladder do you still find confusing? And what's one thing you'll look up in their marketing plan this week? Write your answers down.", audio: true },
  { id: "m3-practice", sec: "p5", title: "Practice activity: your coach comparison sheet", transcript: "Here's your practice activity. Open all three marketing plans. Build a one-page comparison sheet with each coach's brand, audience, main events, ticket tiers and prices, upgrade paths, high-ticket offer, and where to find the links. Then write one intro line and one offer line for each coach, using the One Coach, One Offer approved line. Finally, list each coach's next three events in Manila time. Check your sheet against the checklist on the right, then send it to your trainer.", audio: true },
  { id: "m3-assess-intro", sec: "assess", title: "Assessment · Check for understanding", transcript: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.", audio: true },
  { id: "m3-quiz1", sec: "assess", title: "Assessment: questions 1–2", transcript: "Question 1. How much is a VIP ticket for Joshua's Master Your Money Challenge? A: $97. B: $197. C: $497. D: $15,000. Question 2. Platinum is $497. A VIP buyer uses the code VIP. What do they pay? A: $297. B: $447. C: $497. D: $397. Choose one answer for each question.", audio: true, label: "Assessment: questions 1–2" },
  { id: "m3-quiz2", sec: "assess", title: "Assessment: questions 3–4", transcript: "Question 3. What is Joshua Alufa's high-ticket offer? A: The Master Your Money Bootcamp. B: The Certification program. C: The Marketing & AI Academy. D: Lead Stacker. Question 4. What is the top ticket tier on Justin's Apps Built With AI Summit? A: Platinum. B: Gold. C: Diamond. D: VIP. Choose one answer for each question.", audio: true, label: "Assessment: questions 3–4" },
  { id: "m3-quiz3", sec: "assess", title: "Assessment: questions 5–6", transcript: "Question 5. A summit buyer asks for the VIP-to-Diamond upgrade link. What must happen first? A: Nothing, send it right away. B: They must pay a deposit. C: They must apply. D: Verify that they are a VIP ticket holder. Question 6. Michael Tucker's Selling With AI Summit mainly leads into which offer? A: Master Your Money Bootcamp. B: Marketing & AI Academy. C: Certified Apps Builder Certification. D: Build Week. Choose one answer for each question.", audio: true, label: "Assessment: questions 5–6" },
  { id: "m3-quiz4", sec: "assess", title: "Assessment: questions 7–8", transcript: "Question 7. How does someone get into the Grow Your Reach Grant? A: They buy a VIP ticket. B: They pay a $1,000 deposit. C: They submit an application. D: They join a bootcamp. Question 8. Where in a marketing plan do you find upgrade and checkout links? A: The Funnel Pages tab. B: The Webinar Stats tab. C: The Graphics tab. D: The Chargebacks tab. Choose one answer for each question.", audio: true, label: "Assessment: questions 7–8" },
  { id: "m3-quiz5", sec: "assess", title: "Assessment: questions 9–10", transcript: "Question 9. When should you use a custom payment link from the Sales Hub? A: For every sale, because it's faster. B: Only as a last resort, with your manager's OK. C: Whenever a lead asks for a discount. D: Never; they are for customer support. Question 10. Joshua's HTO Close Cart #1 is Sun Dec 20, 11:59 PM ET. When is that in Manila? A: Sun Dec 20, 11:59 AM. B: Sun Dec 20, 11:59 PM. C: Mon Dec 21, 12:59 PM. D: Mon Dec 21, 11:59 AM. Choose one answer for each question.", audio: true, label: "Assessment: questions 9–10" },
  { id: "m3-result", sec: "assess", title: "Your assessment result", transcript: "", audio: false },
  { id: "m3-takeaways", sec: "wrap", title: "Key takeaways", transcript: "Great work. Let's close with four takeaways. The marketing plan is the source of truth: dates, prices and links always come from the live plan. Know each coach's ladder: ticket, upgrade, event, high-ticket. Send the right link to the right tier. And follow One Coach, One Offer. Your next step is to send your comparison sheet, intro lines and calendars to your trainer.", audio: true },
];

const m3Quiz: CourseQuizQuestion[] = [
  { id: "m3-q1", prompt: "How much is a VIP ticket for Joshua's Master Your Money Challenge?", choices: ["$97","$197","$497","$15,000"], answer: 1, reviewSlideId: "m3-s16" },
  { id: "m3-q2", prompt: "Platinum is $497. A VIP buyer uses the code VIP. What do they pay?", choices: ["$297","$447","$497","$397"], answer: 3, reviewSlideId: "m3-s16" },
  { id: "m3-q3", prompt: "What is Joshua Alufa's high-ticket offer?", choices: ["The Master Your Money Bootcamp","The Certification program","The Marketing & AI Academy","Lead Stacker"], answer: 0, reviewSlideId: "m3-s16" },
  { id: "m3-q4", prompt: "What is the top ticket tier on Justin's Apps Built With AI Summit?", choices: ["Platinum","Gold","Diamond","VIP"], answer: 2, reviewSlideId: "m3-s11" },
  { id: "m3-q5", prompt: "A summit buyer asks for the VIP-to-Diamond upgrade link. What must happen first?", choices: ["Nothing, send it right away","They must pay a deposit","They must apply","Verify that they are a VIP ticket holder"], answer: 3, reviewSlideId: "m3-s10" },
  { id: "m3-q6", prompt: "Michael Tucker's Selling With AI Summit mainly leads into which offer?", choices: ["Master Your Money Bootcamp","Marketing & AI Academy","Certified Apps Builder Certification","Build Week"], answer: 1, reviewSlideId: "m3-s22" },
  { id: "m3-q7", prompt: "How does someone get into the Grow Your Reach Grant?", choices: ["They buy a VIP ticket","They pay a $1,000 deposit","They submit an application","They join a bootcamp"], answer: 2, reviewSlideId: "m3-s22" },
  { id: "m3-q8", prompt: "Where in a marketing plan do you find upgrade and checkout links?", choices: ["The Funnel Pages tab","The Webinar Stats tab","The Graphics tab","The Chargebacks tab"], answer: 0, reviewSlideId: "m3-s6" },
  { id: "m3-q9", prompt: "When should you use a custom payment link from the Sales Hub?", choices: ["For every sale, because it's faster","Only as a last resort, with your manager's OK","Whenever a lead asks for a discount","Never; they are for customer support"], answer: 1, reviewSlideId: "m3-s7" },
  { id: "m3-q10", prompt: "Joshua's HTO Close Cart #1 is Sun Dec 20, 11:59 PM ET. When is that in Manila?", choices: ["Sun Dec 20, 11:59 AM","Sun Dec 20, 11:59 PM","Mon Dec 21, 12:59 PM","Mon Dec 21, 11:59 AM"], answer: 2, reviewSlideId: "m3-s17" },
];

const m4Screens: CourseSlide[] = [
  { id: "m4-title", sec: "intro", title: "Closing the Sale", transcript: "Welcome to Module 4 of the LP7 Sales Academy: Closing the Sale with NEPQ. In Module 1 you learned to invite registrants with NEPQ questions. In Modules 2 and 3 you learned who you sell for and what they offer. Now you'll learn how to close: first low-ticket offers like challenge tickets and VIP upgrades, and then high-ticket programs like bootcamps and certifications. All of it uses Jeremy Miner's NEPQ method, where the lead persuades themselves.", audio: true },
  { id: "m4-objective", sec: "intro", title: "Course objective", transcript: "Here's the goal of this module. By the end, you'll be able to close both low-ticket and high-ticket sales using NEPQ: earning the close through questions, presenting only what connects to the lead's own problems, and asking for a commitment the lead owns, at an accurate price, with no pressure and no invented promises. You'll learn four things: how an NEPQ close works, how to close a low-ticket sale on a short call, how to run a high-ticket enrollment call, and how to handle objections at the close with LP7's six-step pattern.", audio: true },
  { id: "m4-outputs", sec: "intro", title: "Expected output by the end of the course", transcript: "Here's what you'll produce by the end of this module. First, two closing scripts for your assigned coach: one for a low-ticket offer and one for a high-ticket offer. Second, two recorded practice calls, one of each type, scored with the closing checklist. Third, your own word tracks for the four most common closing objections. And finally, at least 8 out of 10 on the assessment.", audio: true },
  { id: "m4-agenda", sec: "intro", title: "What we'll cover", transcript: "This module has five parts and a final assessment. First, how an NEPQ close works. Then closing low-ticket offers, then closing high-ticket offers. Then handling objections at the close. Then you'll practice, and finish with the assessment. Plan for about 60 minutes.", audio: true },
  { id: "m4-s-p1", sec: "p1", title: "Part 1 · How an NEPQ close works", transcript: "Part 1. How an NEPQ close works. In NEPQ, the close isn't a trick at the end of the call. It's the natural result of the questions you asked before it.", audio: true },
  { id: "m4-s6", sec: "p1", title: "The NEPQ close: 85 / 10 / 5", transcript: "In NEPQ, most of the close happens before you ever mention price. About 85 percent of the call is questions: connecting, understanding the lead's situation, helping them see the problem, what it would mean to solve it, and what it costs to leave it. About 10 percent is presenting, briefly, and only what connects to the problems they described. And about 5 percent is asking for the commitment. If you skip the questions, the close feels like pressure. If you do them well, the close feels like the lead's own idea.", audio: true },
  { id: "m4-s7", sec: "p1", title: "The three closing stages", transcript: "Every NEPQ close, low-ticket or high-ticket, ends with three stages. First, the transition: you bridge from their problem to the offer, using their own words. Second, the presentation: a short explanation of how the offer solves the specific problems they told you about, nothing more. Third, commitment: committing questions that let them say why it's right for them, followed by a clear ask and a next step. Let's look at the key questions for each.", audio: true },
  { id: "m4-s8", sec: "p1", title: "The closing mindset", transcript: "Three mindset rules make NEPQ closes work. First, stay detached from the outcome. Your job is to help them decide, not to win. That lowers pressure and keeps them honest. Second, let them sell themselves. When they explain why the offer is right for them, they believe it far more than anything you could say. Third, be completely accurate. Quote prices, payment options and deadlines only from the coach's marketing plan and Knowledge Base, and never invent a discount, a deadline, a seat limit or a result.", audio: true },
  { id: "m4-s-p2", sec: "p2", title: "Part 2 · Closing low-ticket offers", transcript: "Part 2. Closing low-ticket offers. These are the challenge tickets, VIP upgrades and memberships you'll sell most often, usually on a short call right after a webinar.", audio: true },
  { id: "m4-s10", sec: "p2", title: "What low-ticket closing looks like", transcript: "Low-ticket offers are things like Joshua's challenge tickets at 97, 197 and 497 dollars, or a VIP or Diamond upgrade on Justin's summits. These calls are short, often five to fifteen minutes, and usually happen right after a webinar or event, when interest is highest. The decision is quick, so your goal is simple: understand what they want, recommend the tier that fits, and complete the purchase while you're still on the call.", audio: true },
  { id: "m4-s11", sec: "p2", title: "The low-ticket close in 6 steps", transcript: "Here's the low-ticket close in six steps. One: connect and ask what they took from the webinar. Two: ask a few quick questions about their problem and what they want. Three: transition, using their words. Four: recommend the tier that fits what they told you, and explain it in one or two sentences. Five: ask the committing question, then send the checkout link while you're still on the phone. Six: stay on the line until the purchase goes through, confirm their access, and log the sale.", audio: true },
  { id: "m4-s12", sec: "p2", title: "Recommending the right tier", transcript: "When you recommend a tier, base it on what the lead told you, not on what pays the most. If they want the content and the community, General Admission may be enough. If they want live access and more support, VIP fits. If they want the most access, including networking, Platinum fits. Ask a question to check, like: which of those sounds most like what you need? And remember upgrade rules: some upgrades, like Justin's VIP to Diamond, need the buyer's current tier verified first. Here's Joshua's challenge as an example.", audio: true },
  { id: "m4-s13", sec: "p2", title: "Sample low-ticket close (about 5 minutes)", transcript: "Here's a short sample close for a challenge ticket. Notice how the agent asks first, uses the lead's words in the transition, lets the lead choose the tier, asks a committing question, and sends the link while still on the call. The names are made up, but the offer and prices come from Joshua's marketing plan.", audio: true },
  { id: "m4-qc-14", sec: "p2", title: "Quick check: the next step", transcript: "Quick check. Read each moment from a low-ticket call. What should the agent do next? Number 1: The lead says, \"VIP sounds good.\" Number 2: The lead hasn't said what they want yet Number 3: You're about to recommend Platinum because it pays more Number 4: The payment just went through Select an answer for each item to check it.", audio: true },
  { id: "m4-s-p3", sec: "p3", title: "Part 3 · Closing high-ticket offers", transcript: "Part 3. Closing high-ticket offers. High-ticket programs cost thousands of dollars, so the call is longer, the questions go deeper, and qualifying matters more.", audio: true },
  { id: "m4-s17", sec: "p3", title: "Low-ticket vs high-ticket closing", transcript: "Here's how high-ticket closing differs. Low-ticket offers cost under about 500 dollars, and the decision takes minutes. High-ticket offers, like Joshua's 15,000 dollar Bootcamp or Justin's 5,800 dollar Certification, are a serious commitment. So the call is longer, usually 30 to 60 minutes. Discovery goes much deeper, especially consequence and qualifying questions. You qualify their commitment and how they'd handle the investment. And the close often starts with a deposit or a payment plan instead of the full amount.", audio: true },
  { id: "m4-s18", sec: "p3", title: "The high-ticket enrollment call flow", transcript: "Here's the flow of a high-ticket enrollment call. Connect and set the frame for the call. Go deep on their situation and problems. Explore the consequence of not changing. Qualify their commitment, timing, who else is involved in the decision, and how they'd want to handle the investment. Transition with their words. Present only what solves their problems. Ask committing questions. Then close with the payment option that fits, and reinforce their decision.", audio: true },
  { id: "m4-s19", sec: "p3", title: "High-ticket questions: go deeper", transcript: "On a high-ticket call, your questions go deeper. For consequence, ask what happens if nothing changes, and what it's already costing them. For qualifying, ask how committed they are, why now, and who else is involved in the decision. Then ask how they'd want to handle the investment if it turns out to be a fit. That question avoids surprises at the close, without pressure, because it's still a 'what if'.", audio: true },
  { id: "m4-s20", sec: "p3", title: "Presenting and committing on a high-ticket call", transcript: "When you present a high-ticket program, keep it short and personal. Pick the two or three problems they told you about, and for each one, explain how the program solves it, in their words. Then ask committing questions and let them answer fully. Only after they've said why it's right for them do you ask where they'd like to go from here, and then present the payment options.", audio: true },
  { id: "m4-s21", sec: "p3", title: "Handling the investment", transcript: "When it's time to talk about money, present only the options in the coach's marketing plan, and say the numbers clearly. For Joshua's Bootcamp, that's 15,000 dollars in full, or a 1,000 dollar deposit to secure a spot, then next-step payments. For Justin's Certification, it's 5,800 dollars in full, a 1,000 dollar deposit, or payment plans of three payments of 2,067 dollars or six payments of 1,033 dollars. Let them choose. Never invent a discount, a deadline or a guarantee, and use custom payment links only as a last resort, with your manager's okay.", audio: true },
  { id: "m4-s22", sec: "p3", title: "Sample high-ticket close (key moments)", transcript: "Here are the key moments from a high-ticket close. The full call would run 30 to 60 minutes, so this shows only the end, after deep discovery. Notice how the agent qualifies the investment early, uses the lead's own words to transition and present, asks committing questions, and lets the lead choose the payment option. The names are made up, but the offer and prices come from Joshua's marketing plan.", audio: true },
  { id: "m4-reflect", sec: "p3", title: "Reflect: your closing habits", transcript: "Let's pause and reflect. Think about your last few closing calls. Which stage do you most often rush or skip? Do you ask a committing question before you ask for the sale, or do you jump straight to price? And how could you bring up the investment earlier, so there are no surprises at the end? Write your answers down.", audio: true },
  { id: "m4-s-p4", sec: "p4", title: "Part 4 · Objections at the close", transcript: "Part 4. Objections at the close. Objections are normal, especially on high-ticket calls. NEPQ handles them with questions, not arguments.", audio: true },
  { id: "m4-s25", sec: "p4", title: "The 6-step objection pattern", transcript: "LP7 uses a six-step NEPQ pattern for every objection. One: agree first. Acknowledge what they said, with no rebuttal. Two: find the real concern behind the words. Three: clarify by asking what they mean. Four: go back to the engagement stage you skipped, like their problem or the consequence. Five: ask a 'let's suppose' question, for example, let's suppose the money wasn't an issue, would this be right for you? Six: commit to a next step, every time.", audio: true },
  { id: "m4-s26", sec: "p4", title: "Four common closing objections", transcript: "Here are four objections you'll hear at the close, with NEPQ responses. For 'it's too expensive', agree, then ask what they're comparing it to, and go back to the cost of staying the same. For 'I need to think about it', agree, then ask what specifically they want to think through. For 'I need to ask my spouse', agree, then ask what their spouse will want to know, and offer to set a time to talk together. For 'just send me the link', ask what's stopping them from doing it together now. In every case, end with a next step.", audio: true },
  { id: "m4-s27", sec: "p4", title: "Integrity rules at the close", transcript: "Closing pressure is where agents are most tempted to cut corners, so these rules matter most here. Never invent a discount, a deadline, a seat limit, a bonus or an extension. Never promise results or income. Quote prices and payment terms only from the marketing plan. Only offer the coach's own programs. And log every call, with the outcome and next step, in the CRM. Breaking these rules can void a sale and put the account at risk.", audio: true },
  { id: "m4-qc-28", sec: "p4", title: "Quick check: name the step", transcript: "Quick check. Which step of the 6-step pattern is each line? Number 1: \"That makes sense.\" Number 2: \"What do you mean by that?\" Number 3: \"Let's suppose the money worked out. Would this be right for you?\" Number 4: \"Can we talk again tomorrow at 7 PM?\" Select an answer for each item to check it.", audio: true },
  { id: "m4-s-p5", sec: "p5", title: "Part 5 · Practice", transcript: "Part 5. Practice. Now you'll put it all together with two recorded practice closes: one low-ticket and one high-ticket.", audio: true },
  { id: "m4-practice", sec: "p5", title: "Practice activity: record two closes", transcript: "Here's your practice activity. Write two closing scripts for your assigned coach: one for a low-ticket offer and one for a high-ticket offer, using real offers and prices from the marketing plan. Record two practice calls with a teammate playing the lead. Ask your teammate to raise at least one objection on each call. Score yourself with the checklist on the right, then send your scripts, recordings and objection word tracks to your trainer.", audio: true },
  { id: "m4-assess-intro", sec: "assess", title: "Assessment · Check for understanding", transcript: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.", audio: true },
  { id: "m4-quiz1", sec: "assess", title: "Assessment: questions 1–2", transcript: "Question 1. In an NEPQ close, roughly how is the call split? A: 50% questions, 40% presenting, 10% closing. B: 85% questions, 10% presenting, 5% commitment. C: 20% questions, 70% presenting, 10% closing. D: Mostly presenting, with questions at the end. Question 2. When should you transition to presenting the offer? A: As soon as the lead picks up. B: After they've described their problem, its cost and why it matters. C: Right after you say your name. D: Only if they ask for the price. Choose one answer for each question.", audio: true, label: "Assessment: questions 1–2" },
  { id: "m4-quiz2", sec: "assess", title: "Assessment: questions 3–4", transcript: "Question 3. Which is an NEPQ committing question? A: \"So, are you ready to buy?\". B: \"This offer ends tonight, okay?\". C: \"Do you feel this could be what you've been looking for? Why?\". D: \"Can I send you the link later?\". Question 4. On a low-ticket call, the lead says, \"VIP sounds good.\" What do you do? A: Say you'll email the link tomorrow. B: Ask them to check out on their own later. C: Pitch Platinum instead. D: Send the link now and stay on until the purchase is confirmed. Choose one answer for each question.", audio: true, label: "Assessment: questions 3–4" },
  { id: "m4-quiz3", sec: "assess", title: "Assessment: questions 5–6", transcript: "Question 5. Which tier should you recommend on a low-ticket call? A: The one that fits what the lead told you they need. B: Always the most expensive tier. C: Always the cheapest tier. D: Whichever has the highest commission. Question 6. How is a high-ticket close different from a low-ticket close? A: It's shorter, with fewer questions. B: It skips discovery and goes straight to price. C: Deeper discovery and qualifying, a longer call, often a deposit or plan. D: There is no difference. Choose one answer for each question.", audio: true, label: "Assessment: questions 5–6" },
  { id: "m4-quiz4", sec: "assess", title: "Assessment: questions 7–8", transcript: "Question 7. A lead says, \"It's too expensive.\" What is step 1 of the 6-step pattern? A: Agree first, with no rebuttal. B: Offer a discount. C: Explain why it's worth it. D: End the call politely. Question 8. A lead says, \"I need to think about it.\" Which response fits NEPQ? A: \"Okay, I'll call you next month.\". B: \"Of course. What specifically do you want to think through?\". C: \"The price goes up tomorrow.\". D: \"Most people regret waiting.\". Choose one answer for each question.", audio: true, label: "Assessment: questions 7–8" },
  { id: "m4-quiz5", sec: "assess", title: "Assessment: questions 9–10", transcript: "Question 9. A lead can't pay Joshua's $15,000 Bootcamp in full. What do you offer? A: A discount you create on the spot. B: Nothing; end the call. C: A 50% price cut. D: The approved $1,000 deposit option from the plan. Question 10. Which of these is never allowed at the close? A: Asking a committing question. B: Quoting the price from the marketing plan. C: Promising income results or inventing a deadline. D: Offering the approved payment plan. Choose one answer for each question.", audio: true, label: "Assessment: questions 9–10" },
  { id: "m4-result", sec: "assess", title: "Your assessment result", transcript: "", audio: false },
  { id: "m4-takeaways", sec: "wrap", title: "Key takeaways", transcript: "Great work. Let's close with four takeaways. The close is earned early: most of the call is questions, and the ask is only a small part. On low-ticket calls, close on the call: send the link live and stay until it's done. On high-ticket calls, go deeper: consequence, qualifying, and the investment. And for objections, agree, then ask, following the six steps, always ending with a next step. Your next step is to send your scripts, recordings and objection word tracks to your trainer.", audio: true },
];

const m4Quiz: CourseQuizQuestion[] = [
  { id: "m4-q1", prompt: "In an NEPQ close, roughly how is the call split?", choices: ["50% questions, 40% presenting, 10% closing","85% questions, 10% presenting, 5% commitment","20% questions, 70% presenting, 10% closing","Mostly presenting, with questions at the end"], answer: 1, reviewSlideId: "m4-s6" },
  { id: "m4-q2", prompt: "When should you transition to presenting the offer?", choices: ["As soon as the lead picks up","After they've described their problem, its cost and why it matters","Right after you say your name","Only if they ask for the price"], answer: 1, reviewSlideId: "m4-s7" },
  { id: "m4-q3", prompt: "Which is an NEPQ committing question?", choices: ["\"So, are you ready to buy?\"","\"This offer ends tonight, okay?\"","\"Do you feel this could be what you've been looking for? Why?\"","\"Can I send you the link later?\""], answer: 2, reviewSlideId: "m4-s7" },
  { id: "m4-q4", prompt: "On a low-ticket call, the lead says, \"VIP sounds good.\" What do you do?", choices: ["Say you'll email the link tomorrow","Ask them to check out on their own later","Pitch Platinum instead","Send the link now and stay on until the purchase is confirmed"], answer: 3, reviewSlideId: "m4-s11" },
  { id: "m4-q5", prompt: "Which tier should you recommend on a low-ticket call?", choices: ["The one that fits what the lead told you they need","Always the most expensive tier","Always the cheapest tier","Whichever has the highest commission"], answer: 0, reviewSlideId: "m4-s12" },
  { id: "m4-q6", prompt: "How is a high-ticket close different from a low-ticket close?", choices: ["It's shorter, with fewer questions","It skips discovery and goes straight to price","Deeper discovery and qualifying, a longer call, often a deposit or plan","There is no difference"], answer: 2, reviewSlideId: "m4-s17" },
  { id: "m4-q7", prompt: "A lead says, \"It's too expensive.\" What is step 1 of the 6-step pattern?", choices: ["Agree first, with no rebuttal","Offer a discount","Explain why it's worth it","End the call politely"], answer: 0, reviewSlideId: "m4-s25" },
  { id: "m4-q8", prompt: "A lead says, \"I need to think about it.\" Which response fits NEPQ?", choices: ["\"Okay, I'll call you next month.\"","\"Of course. What specifically do you want to think through?\"","\"The price goes up tomorrow.\"","\"Most people regret waiting.\""], answer: 1, reviewSlideId: "m4-s26" },
  { id: "m4-q9", prompt: "A lead can't pay Joshua's $15,000 Bootcamp in full. What do you offer?", choices: ["A discount you create on the spot","Nothing; end the call","A 50% price cut","The approved $1,000 deposit option from the plan"], answer: 3, reviewSlideId: "m4-s21" },
  { id: "m4-q10", prompt: "Which of these is never allowed at the close?", choices: ["Asking a committing question","Quoting the price from the marketing plan","Promising income results or inventing a deadline","Offering the approved payment plan"], answer: 2, reviewSlideId: "m4-s27" },
];

function lessonsFor(moduleId: string, screens: CourseSlide[]) {
  const plan: Record<string, { id: string; title: string; minutes: number; summary: string; scenarioId?: string }[]> = {
  "tfp-m2": [
    {
      "id": "m2-intro",
      "title": "Module 2 · Introduction",
      "minutes": 5,
      "summary": "What this module is for, what you will produce, and how to take it."
    },
    {
      "id": "m2-tfp",
      "title": "Module 2 · Part 1 · Who The Funnel Pros are",
      "minutes": 7,
      "summary": "What TFP does and how LP7 fits."
    },
    {
      "id": "m2-funnel",
      "title": "Module 2 · Part 2 · How a TFP funnel makes money",
      "minutes": 12,
      "summary": "Funnel, offer ladder, events."
    },
    {
      "id": "m2-coaches",
      "title": "Module 2 · Part 3 · The coaches we support",
      "minutes": 10,
      "summary": "Roster, offer rules, Knowledge Base."
    },
    {
      "id": "m2-floor",
      "title": "Module 2 · Part 4 · Working on the TFP floor",
      "minutes": 10,
      "summary": "Roles, tools, rhythm, rules."
    },
    {
      "id": "m2-practice",
      "title": "Module 2 · Part 5 · Practice",
      "minutes": 10,
      "summary": "Build your coach cheat sheet."
    },
    {
      "id": "m2-assessment",
      "title": "Module 2 · Assessment · Check for understanding",
      "minutes": 5,
      "summary": "Ten multiple-choice items. Eight correct to pass."
    },
    {
      "id": "m2-takeaways",
      "title": "Module 2 · Key takeaways",
      "minutes": 3,
      "summary": "The four lines to leave with, after the assessment."
    }
  ],
  "coaches-m3": [
    {
      "id": "m3-intro",
      "title": "Module 3 · Introduction",
      "minutes": 5,
      "summary": "What this module is for and what you will produce."
    },
    {
      "id": "m3-plan",
      "title": "Module 3 · Part 1 · Reading a marketing plan",
      "minutes": 8,
      "summary": "The tabs, and what to use them for."
    },
    {
      "id": "m3-justin",
      "title": "Module 3 · Part 2 · Justin Burns",
      "minutes": 12,
      "summary": "Apps Built With AI."
    },
    {
      "id": "m3-joshua",
      "title": "Module 3 · Part 3 · Joshua Alufa",
      "minutes": 12,
      "summary": "Master Your Money."
    },
    {
      "id": "m3-michael",
      "title": "Module 3 · Part 4 · Michael Tucker",
      "minutes": 10,
      "summary": "Million Dollar Secrets."
    },
    {
      "id": "m3-compare",
      "title": "Module 3 · Part 5 · Compare and practice",
      "minutes": 12,
      "summary": "Side by side, then your comparison sheet."
    },
    {
      "id": "m3-assessment",
      "title": "Module 3 · Assessment · Check for understanding",
      "minutes": 5,
      "summary": "Ten multiple-choice items. Eight correct to pass."
    },
    {
      "id": "m3-takeaways",
      "title": "Module 3 · Key takeaways",
      "minutes": 3,
      "summary": "The four lines to leave with, after the assessment."
    }
  ],
  "nepq-m4": [
    {
      "id": "m4-intro",
      "title": "Module 4 · Introduction",
      "minutes": 5,
      "summary": "What this module is for and what you will produce."
    },
    {
      "id": "m4-close",
      "title": "Module 4 · Part 1 · How an NEPQ close works",
      "minutes": 10,
      "summary": "85 / 10 / 5 and the closing stages."
    },
    {
      "id": "m4-low",
      "title": "Module 4 · Part 2 · Closing low-ticket offers",
      "minutes": 12,
      "summary": "Tickets and upgrades on a short call."
    },
    {
      "id": "m4-high",
      "title": "Module 4 · Part 3 · Closing high-ticket offers",
      "minutes": 15,
      "summary": "The enrollment call and payment options."
    },
    {
      "id": "m4-objections",
      "title": "Module 4 · Part 4 · Objections at the close",
      "minutes": 10,
      "summary": "The 6-step pattern."
    },
    {
      "id": "m4-practice",
      "title": "Module 4 · Part 5 · Practice",
      "minutes": 10,
      "summary": "Record two practice closes.",
      "scenarioId": "nepq-close-low-ticket"
    },
    {
      "id": "m4-assessment",
      "title": "Module 4 · Assessment · Check for understanding",
      "minutes": 5,
      "summary": "Ten multiple-choice items. Eight correct to pass."
    },
    {
      "id": "m4-takeaways",
      "title": "Module 4 · Key takeaways",
      "minutes": 3,
      "summary": "The four lines to leave with, after the assessment."
    }
  ]
};
  return (plan[moduleId] ?? []).map((lesson) => ({
    ...lesson,
    slides: screens.filter((screen) => {
      if (lesson.id.endsWith("-intro")) return screen.sec === "intro";
      if (lesson.id.endsWith("-assessment")) return screen.sec === "assess";
      if (lesson.id.endsWith("-takeaways")) return screen.sec === "wrap";
      const order = (plan[moduleId] ?? []).findIndex((item) => item.id === lesson.id);
      return screen.sec === "p" + order;
    }),
  }));
}

export const academyModules = [
  {
    id: "tfp-m2",
    title: "Overview of The Funnel Pros",
    subtitle: "Who we sell for, how the funnel works, and how the floor runs",
    summary: "Module 2 of LP7 Sales Academy. Learn what The Funnel Pros does, how its funnels turn ads into sales, which coaches we support, and how the TFP sales floor runs.",
    minutes: 50,
    passCorrect: 8,
    audio: "tts" as const,
    sections: [{"id":"intro","name":"Introduction"},{"id":"p1","name":"Part 1 · Who The Funnel Pros are"},{"id":"p2","name":"Part 2 · How a TFP funnel makes money"},{"id":"p3","name":"Part 3 · The coaches we support"},{"id":"p4","name":"Part 4 · Working on the TFP floor"},{"id":"p5","name":"Part 5 · Practice"},{"id":"assess","name":"Assessment · Check for understanding"},{"id":"wrap","name":"Key takeaways"}],
    lessons: lessonsFor("tfp-m2", m2Screens),
    quizIntro: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
    quizNarration: [
        {
            "id": "m2-assess-intro",
            "audio": true,
            "transcript": "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time."
        },
        {
            "id": "m2-quiz1",
            "audio": true,
            "transcript": "Question 1. What is LP7's role in its partnership with The Funnel Pros? A: Building the coaches' funnels and running their ads. B: Providing trained sales agents who call and sell for TFP's coach clients. C: Creating the coaches' course content. D: Processing refunds for coach programs. Question 2. Which order shows how a typical TFP funnel works? A: Live event → Ads → Offer → Registration page. B: Offer → Registration page → Ads → Live event. C: Registration page → Offer → Live event → Ads. D: Ads → Registration page → Live event → Offer. Choose one answer for each question."
        },
        {
            "id": "m2-quiz2",
            "audio": true,
            "transcript": "Question 3. Which of these is a high-ticket offer? A: A VIP upgrade for a webinar. B: A general admission summit ticket. C: A certification program sold on a booked call. D: A challenge VIP ticket. Question 4. A lead asks about a program from a different coach. What do you do? A: Share the other coach's link so they can check it out. B: Compare the two programs to help them decide. C: Stay with the offer of the coach the lead belongs to and don't discuss the other one. D: Transfer them to the other coach's agent. Choose one answer for each question."
        },
        {
            "id": "m2-quiz3",
            "audio": true,
            "transcript": "Question 5. Where should you check current prices before a call? A: The Knowledge Base, the coach's marketing plan, and #fp-sales-team announcements. B: Your memory of last month's campaign. C: Whatever the lead says they saw. D: Another coach's sales page. Question 6. It's December. A webinar starts Tuesday at 7:00 PM ET. When is that in Manila? A: Tuesday 7:00 AM. B: Wednesday 8:00 AM. C: Wednesday 7:00 PM. D: Tuesday 8:00 PM. Choose one answer for each question."
        },
        {
            "id": "m2-quiz4",
            "audio": true,
            "transcript": "Question 7. What must you do right after an assigned webinar ends? A: Log off; the webinar was your last task. B: Wait until the next day to call. C: Email the leads instead of calling. D: Call webinar leads for up to 1 hour, hot leads first, and log every attempt. Question 8. A call you made isn't logged in GHL. What does that mean? A: It counts as if it never happened. B: It's fine as long as you remember it. C: Your manager will log it for you. D: It only matters for high-ticket calls. Choose one answer for each question."
        },
        {
            "id": "m2-quiz5",
            "audio": true,
            "transcript": "Question 9. The cart has closed and a lead asks for an extension. What do you do? A: Make up a new deadline to keep the sale. B: Offer a discount to close it. C: Don't invent anything; say you'll check and ask your floor manager. D: Tell them yes and sort it out later. Question 10. Who takes booked calls and enrolls clients into high-ticket programs? A: Customer support. B: High-ticket closers. C: The copywriting team. D: The funnels and tech team. Choose one answer for each question."
        }
    ],
    quiz: m2Quiz,
  },
  {
    id: "coaches-m3",
    title: "Meet the TFP Coaches",
    subtitle: "Justin Burns, Joshua Alufa and Michael Tucker: their offers, funnels and calendars",
    summary: "Module 3 of LP7 Sales Academy. Know each coach's audience, funnel, offers, prices and calendar well enough to sell the right offer from the marketing plan.",
    minutes: 60,
    passCorrect: 8,
    audio: "tts" as const,
    sections: [{"id":"intro","name":"Introduction"},{"id":"p1","name":"Part 1 · Reading a marketing plan"},{"id":"p2","name":"Part 2 · Justin Burns"},{"id":"p3","name":"Part 3 · Joshua Alufa"},{"id":"p4","name":"Part 4 · Michael Tucker"},{"id":"p5","name":"Part 5 · Compare and practice"},{"id":"assess","name":"Assessment · Check for understanding"},{"id":"wrap","name":"Key takeaways"}],
    lessons: lessonsFor("coaches-m3", m3Screens),
    quizIntro: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
    quizNarration: [
        {
            "id": "m3-assess-intro",
            "audio": true,
            "transcript": "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time."
        },
        {
            "id": "m3-quiz1",
            "audio": true,
            "transcript": "Question 1. How much is a VIP ticket for Joshua's Master Your Money Challenge? A: $97. B: $197. C: $497. D: $15,000. Question 2. Platinum is $497. A VIP buyer uses the code VIP. What do they pay? A: $297. B: $447. C: $497. D: $397. Choose one answer for each question."
        },
        {
            "id": "m3-quiz2",
            "audio": true,
            "transcript": "Question 3. What is Joshua Alufa's high-ticket offer? A: The Master Your Money Bootcamp. B: The Certification program. C: The Marketing & AI Academy. D: Lead Stacker. Question 4. What is the top ticket tier on Justin's Apps Built With AI Summit? A: Platinum. B: Gold. C: Diamond. D: VIP. Choose one answer for each question."
        },
        {
            "id": "m3-quiz3",
            "audio": true,
            "transcript": "Question 5. A summit buyer asks for the VIP-to-Diamond upgrade link. What must happen first? A: Nothing, send it right away. B: They must pay a deposit. C: They must apply. D: Verify that they are a VIP ticket holder. Question 6. Michael Tucker's Selling With AI Summit mainly leads into which offer? A: Master Your Money Bootcamp. B: Marketing & AI Academy. C: Certified Apps Builder Certification. D: Build Week. Choose one answer for each question."
        },
        {
            "id": "m3-quiz4",
            "audio": true,
            "transcript": "Question 7. How does someone get into the Grow Your Reach Grant? A: They buy a VIP ticket. B: They pay a $1,000 deposit. C: They submit an application. D: They join a bootcamp. Question 8. Where in a marketing plan do you find upgrade and checkout links? A: The Funnel Pages tab. B: The Webinar Stats tab. C: The Graphics tab. D: The Chargebacks tab. Choose one answer for each question."
        },
        {
            "id": "m3-quiz5",
            "audio": true,
            "transcript": "Question 9. When should you use a custom payment link from the Sales Hub? A: For every sale, because it's faster. B: Only as a last resort, with your manager's OK. C: Whenever a lead asks for a discount. D: Never; they are for customer support. Question 10. Joshua's HTO Close Cart #1 is Sun Dec 20, 11:59 PM ET. When is that in Manila? A: Sun Dec 20, 11:59 AM. B: Sun Dec 20, 11:59 PM. C: Mon Dec 21, 12:59 PM. D: Mon Dec 21, 11:59 AM. Choose one answer for each question."
        }
    ],
    quiz: m3Quiz,
  },
  {
    id: "nepq-m4",
    title: "Closing the Sale with NEPQ",
    subtitle: "Low-ticket and high-ticket closes with NEPQ",
    summary: "Module 4 of LP7 Sales Academy. Close low-ticket and high-ticket sales with NEPQ: questions first, accurate prices, and a commitment the lead owns.",
    minutes: 60,
    passCorrect: 8,
    audio: "tts" as const,
    sections: [{"id":"intro","name":"Introduction"},{"id":"p1","name":"Part 1 · How an NEPQ close works"},{"id":"p2","name":"Part 2 · Closing low-ticket offers"},{"id":"p3","name":"Part 3 · Closing high-ticket offers"},{"id":"p4","name":"Part 4 · Objections at the close"},{"id":"p5","name":"Part 5 · Practice"},{"id":"assess","name":"Assessment · Check for understanding"},{"id":"wrap","name":"Key takeaways"}],
    lessons: lessonsFor("nepq-m4", m4Screens),
    quizIntro: "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time.",
    quizNarration: [
        {
            "id": "m4-assess-intro",
            "audio": true,
            "transcript": "You've reached the final assessment. There are ten multiple-choice questions. Choose one answer for each. You need at least eight correct to complete the module. Take your time."
        },
        {
            "id": "m4-quiz1",
            "audio": true,
            "transcript": "Question 1. In an NEPQ close, roughly how is the call split? A: 50% questions, 40% presenting, 10% closing. B: 85% questions, 10% presenting, 5% commitment. C: 20% questions, 70% presenting, 10% closing. D: Mostly presenting, with questions at the end. Question 2. When should you transition to presenting the offer? A: As soon as the lead picks up. B: After they've described their problem, its cost and why it matters. C: Right after you say your name. D: Only if they ask for the price. Choose one answer for each question."
        },
        {
            "id": "m4-quiz2",
            "audio": true,
            "transcript": "Question 3. Which is an NEPQ committing question? A: \"So, are you ready to buy?\". B: \"This offer ends tonight, okay?\". C: \"Do you feel this could be what you've been looking for? Why?\". D: \"Can I send you the link later?\". Question 4. On a low-ticket call, the lead says, \"VIP sounds good.\" What do you do? A: Say you'll email the link tomorrow. B: Ask them to check out on their own later. C: Pitch Platinum instead. D: Send the link now and stay on until the purchase is confirmed. Choose one answer for each question."
        },
        {
            "id": "m4-quiz3",
            "audio": true,
            "transcript": "Question 5. Which tier should you recommend on a low-ticket call? A: The one that fits what the lead told you they need. B: Always the most expensive tier. C: Always the cheapest tier. D: Whichever has the highest commission. Question 6. How is a high-ticket close different from a low-ticket close? A: It's shorter, with fewer questions. B: It skips discovery and goes straight to price. C: Deeper discovery and qualifying, a longer call, often a deposit or plan. D: There is no difference. Choose one answer for each question."
        },
        {
            "id": "m4-quiz4",
            "audio": true,
            "transcript": "Question 7. A lead says, \"It's too expensive.\" What is step 1 of the 6-step pattern? A: Agree first, with no rebuttal. B: Offer a discount. C: Explain why it's worth it. D: End the call politely. Question 8. A lead says, \"I need to think about it.\" Which response fits NEPQ? A: \"Okay, I'll call you next month.\". B: \"Of course. What specifically do you want to think through?\". C: \"The price goes up tomorrow.\". D: \"Most people regret waiting.\". Choose one answer for each question."
        },
        {
            "id": "m4-quiz5",
            "audio": true,
            "transcript": "Question 9. A lead can't pay Joshua's $15,000 Bootcamp in full. What do you offer? A: A discount you create on the spot. B: Nothing; end the call. C: A 50% price cut. D: The approved $1,000 deposit option from the plan. Question 10. Which of these is never allowed at the close? A: Asking a committing question. B: Quoting the price from the marketing plan. C: Promising income results or inventing a deadline. D: Offering the approved payment plan. Choose one answer for each question."
        }
    ],
    quiz: m4Quiz,
  },
  hrisModule,
];
