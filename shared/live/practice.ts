export type Hotspot = {
  id: string;
  label: string;
  /** Percent of screenshot width/height, 0–100. */
  x: number;
  y: number;
  width: number;
  height: number;
  missHint: string;
  /** Hotspots that share a group are alternatives; hitting any one completes the group. */
  group?: string;
};

export type ShotPractice = {
  url: string;
  hotspots: Hotspot[];
};

export type CopyChip = {
  id: string;
  label: string;
  /** `{marker}` is replaced with the trainee's attempt marker. */
  value: string;
};

export type MicroPrompt = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};

export type ReadinessCheck = {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
};

export type MissionPractice = {
  shots: ShotPractice[];
  chips: CopyChip[];
  micro?: MicroPrompt;
  readiness: ReadinessCheck;
};

export type PracticeClick = { x: number; y: number };

const SIDEBAR = "Close! Look at the left sidebar...";
const TABS = "Close! Look along the top tabs...";
const RIGHT = "Close! Look at the icon strip on the right...";
const TOP_RIGHT = "Close! Look at the top-right action button...";

function box(
  id: string,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  missHint: string,
  group?: string,
): Hotspot {
  return { id, label, x, y, width, height, missHint, group };
}

const contactsNav = box("contacts-nav", "Contacts in the left menu", 0.2, 35.4, 11.4, 5.2, SIDEBAR);
const conversationsNav = box("conversations-nav", "Conversations in the left menu", 0.2, 27.7, 11.4, 5.2, SIDEBAR);
const calendarsNav = box("calendars-nav", "Calendars in the left menu", 0.2, 31.6, 11.4, 5.2, SIDEBAR);
const opportunitiesNav = box("opportunities-nav", "Opportunities in the left menu", 0.2, 39.2, 11.4, 5.2, SIDEBAR);
const paymentsNav = box("payments-nav", "Payments in the left menu", 0.2, 43.1, 11.4, 5.2, SIDEBAR);
const automationNav = box("automation-nav", "Automation in the left menu", 0.2, 61.5, 11.4, 5.2, SIDEBAR);
const marketingNav = box("marketing-nav", "Marketing in the left menu", 0.2, 57.7, 11.4, 5.2, SIDEBAR);
const sitesNav = box("sites-nav", "Sites in the left menu", 0.2, 65.3, 11.4, 5.2, SIDEBAR);
const membershipsNav = box("memberships-nav", "Memberships in the left menu", 0.2, 69.2, 11.4, 5.2, SIDEBAR);
const reputationNav = box("reputation-nav", "Reputation in the left menu", 0.2, 76.8, 11.4, 5.2, SIDEBAR);
const reportingNav = box("reporting-nav", "Reporting in the left menu", 0.2, 80.8, 11.4, 5.2, SIDEBAR);
const dashboardNav = box("dashboard-nav", "Dashboard in the left menu", 0.2, 23.9, 11.4, 5.2, SIDEBAR);
const settingsNav = box("settings-nav", "Settings at the bottom of the left menu", 0.6, 94.5, 10.4, 4.8, SIDEBAR);
const practiceContact = box("practice-contact", "Your practice contact row", 15.2, 24.2, 11.2, 5.2, "Close! Open the contact that carries your marker, not Sofia Toledo.");
const notesIcon = box("notes-icon", "Notes pencil on the right strip", 95.6, 17.8, 3.8, 5.4, RIGHT);
const tasksIcon = box("tasks-icon", "Tasks clipboard on the right strip", 95.6, 13.9, 3.8, 5.4, RIGHT);
const appointmentsIcon = box("appointments-icon", "Appointments calendar on the right strip", 95.6, 21.5, 3.8, 5.4, RIGHT);

export const missionPractice: Record<string, MissionPractice> = {
  "live-contact-create": {
    shots: [
      {
        url: "/guide/live/live-contact-create-1.webp",
        hotspots: [
          contactsNav,
          box("add-contact", "Add contact person-plus icon", 82.6, 7.8, 4.4, 5.8, TOP_RIGHT),
        ],
      },
    ],
    chips: [
      { id: "email", label: "Practice email", value: "{marker}@practice.example" },
      { id: "tag", label: "Required tag", value: "lp7-practice" },
      { id: "marker", label: "Your marker", value: "{marker}" },
    ],
    micro: {
      id: "tag-pick",
      prompt: "Which tag belongs on the contact you create?",
      choices: ["lp7-practice", "customer", "do-not-contact"],
      answer: 0,
      explanation: "Only lp7-practice goes on the contact that carries your marker. Leave every other tag alone.",
    },
    readiness: {
      prompt: "Where should your marker go on the new contact?",
      choices: ["On an existing customer so the check can find them", "In the last name or company field of the new contact", "Only in a private note after you text them"],
      answer: 1,
      explanation: "The live check looks for your marker on the contact you create. Do not edit anyone who was already in LP7 Demo.",
    },
  },
  "live-contact-task": {
    shots: [
      { url: "/guide/live/live-contact-task-1.webp", hotspots: [contactsNav, practiceContact] },
      { url: "/guide/live/live-contact-task-2.webp", hotspots: [tasksIcon] },
    ],
    chips: [{ id: "task-title", label: "Task title", value: "Call back {marker}" }],
    micro: {
      id: "task-where",
      prompt: "Where does the task have to live?",
      choices: ["On any contact, as long as the title has the marker", "On the contact that already carries your marker", "On Sofia Toledo, because she is already in the list"],
      answer: 1,
      explanation: "The check only reads tasks on the contact with your marker.",
    },
    readiness: {
      prompt: "What must the task title include?",
      choices: ["Your marker", "A real customer's phone number", "The words Send SMS"],
      answer: 0,
      explanation: "Put the marker in the task title on your practice contact only.",
    },
  },
  "live-contact-book": {
    shots: [
      { url: "/guide/live/live-contact-book-1.webp", hotspots: [contactsNav, practiceContact] },
      {
        url: "/guide/live/live-contact-book-2.webp",
        hotspots: [
          appointmentsIcon,
          box("add-appointment", "+ Add on the Appointments panel", 91.6, 9.6, 5.2, 5.2, TOP_RIGHT),
          box("calendar-field", "Calendar picker", 26.0, 20.4, 26.2, 6.0, "Close! Choose a calendar in the Book appointment dialog."),
          box("book-save", "Book appointment", 65.4, 80.8, 9.0, 5.8, "Close! Save with Book appointment at the bottom right of the dialog."),
        ],
      },
    ],
    chips: [{ id: "appt-title", label: "Appointment title", value: "{marker}" }],
    micro: {
      id: "book-path",
      prompt: "Where should this booking start?",
      choices: ["Calendars → click an empty slot", "The practice contact → Appointments → + Add", "A payment link emailed to the contact"],
      answer: 1,
      explanation: "This mission starts on the contact record. Booking from the Calendars page is a different path.",
    },
    readiness: {
      prompt: "Who may you book?",
      choices: ["Any lead already in LP7 Demo", "Only the contact that carries your marker", "A teammate's personal calendar guest"],
      answer: 1,
      explanation: "Book only your marked practice contact. Never book a real customer.",
    },
  },
  "live-note": {
    shots: [
      { url: "/guide/live/live-note-1.webp", hotspots: [contactsNav, practiceContact] },
      { url: "/guide/live/live-note-2.webp", hotspots: [notesIcon] },
    ],
    chips: [{ id: "note-body", label: "Note text", value: "practice note {marker}" }],
    micro: {
      id: "note-not-sms",
      prompt: "How do you log this without messaging anyone?",
      choices: ["Type in the conversation box and press send", "Add a contact note that includes the marker and practice note", "Email the contact from Marketing"],
      answer: 1,
      explanation: "A note stays on the contact. Do not open a compose box and do not press send.",
    },
    readiness: {
      prompt: "What words must the note include?",
      choices: ["practice note and your marker", "A real customer's email", "Please review us"],
      answer: 0,
      explanation: "The check looks for a note on your marked contact. Include both the marker and practice note.",
    },
  },
  "live-convo-self": {
    shots: [
      {
        url: "/guide/live/live-convo-self-1.webp",
        hotspots: [
          conversationsNav,
          box("thread", "A conversation thread to read", 14.6, 23.4, 19.2, 10.2, "Close! Open a thread in the inbox list. Do not type in the message box."),
        ],
      },
    ],
    chips: [],
    micro: {
      id: "no-send",
      prompt: "You opened Conversations. What do you do next?",
      choices: ["Reply to the newest thread so it is not unread", "Read only, and do not send SMS, email, or a social message", "Forward the thread to a customer"],
      answer: 1,
      explanation: "This mission is look, don't send.",
    },
    readiness: {
      prompt: "Which thread may you open?",
      choices: ["Any unread customer thread", "Your practice contact if they appear, and nobody else's thread to change", "Every starred conversation"],
      answer: 1,
      explanation: "Do not open or change a thread that is not your practice contact.",
    },
  },
  "live-appointment": {
    shots: [
      {
        url: "/guide/live/live-appointment-1.webp",
        hotspots: [calendarsNav, box("new-slot", "+ New on the calendar view", 94.2, 9.8, 5.4, 5.4, TOP_RIGHT)],
      },
      {
        url: "/guide/live/live-appointment-2.webp",
        hotspots: [
          calendarsNav,
          box("list-view", "Appointment list view tab", 23.2, 3.7, 8.6, 4.4, TABS),
          box("new-appointment", "+ New appointment", 89.0, 11.0, 10.0, 5.2, TOP_RIGHT),
        ],
      },
    ],
    chips: [{ id: "appt-title", label: "Appointment title", value: "{marker}" }],
    micro: {
      id: "who-book",
      prompt: "Whose name goes on the appointment?",
      choices: ["The first contact in the list", "Only your practice contact", "A sample customer from the demo"],
      answer: 1,
      explanation: "Book the contact that carries your marker. Prefer a calendar with reminders off.",
    },
    readiness: {
      prompt: "What should you put in the appointment title if the form allows it?",
      choices: ["Your marker", "Send confirmation SMS", "A real customer's company"],
      answer: 0,
      explanation: "The marker on the title keeps the booking tied to your attempt.",
    },
  },
  "live-calendar-self": {
    shots: [
      {
        url: "/guide/live/live-calendar-self-1.webp",
        hotspots: [calendarsNav, box("calendar-settings", "Calendar settings tab", 32.0, 3.7, 8.8, 4.4, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "look-only",
      prompt: "You found a calendar's hours. What next?",
      choices: ["Move an existing appointment to a quieter time", "Read availability and leave every booking as you found it", "Turn on a new reminder so you can see the email"],
      answer: 1,
      explanation: "This mission is read-only. Do not move, cancel, or message an existing appointment.",
    },
    readiness: {
      prompt: "May you turn on a new reminder during this mission?",
      choices: ["Yes, reminders help the team", "No. Do not turn on a new reminder or notification", "Only if the calendar is empty"],
      answer: 1,
      explanation: "Leave notifications as they are.",
    },
  },
  "live-opportunity": {
    shots: [
      {
        url: "/guide/live/live-opportunity-1.webp",
        hotspots: [
          opportunitiesNav,
          box("pipeline-menu", "Pipeline menu", 12.2, 9.3, 14.8, 5.2, "Close! Choose All-Star Pipeline in the pipeline menu."),
          box("add-deal", "+ Add opportunity", 88.5, 9.4, 9.0, 5.2, TOP_RIGHT),
        ],
      },
    ],
    chips: [
      { id: "pipeline", label: "Pipeline", value: "All-Star Pipeline" },
      { id: "deal-name", label: "Deal name", value: "Deal {marker}" },
    ],
    micro: {
      id: "pipeline-pick",
      prompt: "Which pipeline should hold the practice deal?",
      choices: ["Email Complaint List", "All-Star Pipeline", "Any pipeline, as long as the name has the marker"],
      answer: 1,
      explanation: "The check requires All-Star Pipeline and a deal name that includes your marker.",
    },
    readiness: {
      prompt: "Who should the deal be attached to?",
      choices: ["An existing customer so the pipeline looks busy", "Your practice contact", "No contact at all"],
      answer: 1,
      explanation: "Attach the deal to your practice contact, not an existing customer.",
    },
  },
  "live-opportunity-value": {
    shots: [
      {
        url: "/guide/live/live-opportunity-value-1.webp",
        hotspots: [
          opportunitiesNav,
          box("search-deals", "Search opportunities", 75.6, 18.7, 13.8, 5.2, "Close! Search for your marker, then open that deal."),
        ],
      },
    ],
    chips: [
      { id: "value", label: "Minimum value", value: "100" },
      { id: "marker", label: "Search for", value: "{marker}" },
    ],
    micro: {
      id: "value-pick",
      prompt: "What value passes this mission?",
      choices: ["49", "100 or more", "0, as long as the deal exists"],
      answer: 1,
      explanation: "Set the monetary value to 100 or more on the deal named with your marker.",
    },
    readiness: {
      prompt: "Which deal do you edit?",
      choices: ["Any open deal in All-Star Pipeline", "The deal whose name contains your marker", "A teammate's deal so the report changes"],
      answer: 1,
      explanation: "Leave every other deal as you found it.",
    },
  },
  "live-product": {
    shots: [
      {
        url: "/guide/live/live-product-1.webp",
        hotspots: [paymentsNav, box("products-tab", "Products tab", 58.0, 3.7, 7.6, 4.6, TABS)],
      },
    ],
    chips: [
      { id: "product-name", label: "Product name", value: "Product {marker}" },
      { id: "price", label: "Price", value: "49" },
    ],
    micro: {
      id: "price-pick",
      prompt: "What price does the check look for?",
      choices: ["100", "49", "Any price above zero"],
      answer: 1,
      explanation: "Name the product with your marker and set the price to 49. Do not email it.",
    },
    readiness: {
      prompt: "After you save the product, what must you not do?",
      choices: ["Leave the product in the catalog", "Send an invoice or payment link to anyone", "Copy the product name"],
      answer: 1,
      explanation: "Do not send an invoice or a payment link.",
    },
  },
  "live-payment-self": {
    shots: [
      {
        url: "/guide/live/live-payment-self-1.webp",
        hotspots: [paymentsNav, box("payment-links", "Payment Links tab", 46.6, 3.7, 6.8, 4.6, TABS)],
      },
    ],
    chips: [{ id: "link-name", label: "Link name if you draft one", value: "Link {marker}" }],
    micro: {
      id: "draft-only",
      prompt: "You drafted a payment link. What now?",
      choices: ["Send it to a practice email so you can see the page", "Leave it unsent", "Text the link to the first contact"],
      answer: 1,
      explanation: "You may draft a payment link. You may not send it.",
    },
    readiness: {
      prompt: "What is out of bounds on this mission?",
      choices: ["Opening Payment Links", "Sending an invoice, receipt, or payment link", "Naming a draft with your marker"],
      answer: 1,
      explanation: "Do not send an invoice, receipt, or payment link.",
    },
  },
  "live-workflow-name": {
    shots: [
      {
        url: "/guide/live/live-workflow-name-1.webp",
        hotspots: [automationNav, box("create-workflow", "Create workflow", 86.5, 10.5, 10.0, 5.6, TOP_RIGHT)],
      },
    ],
    chips: [{ id: "workflow-name", label: "Workflow name", value: "Quiet {marker}" }],
    micro: {
      id: "no-send-action",
      prompt: "Which action is allowed if you need one?",
      choices: ["Send SMS", "Send Email", "A wait, or a tag on your practice contact"],
      answer: 2,
      explanation: "Do not add a send action. A draft or an inert workflow is enough.",
    },
    readiness: {
      prompt: "What must the workflow name include?",
      choices: ["Your marker", "Send SMS", "A customer's first name"],
      answer: 0,
      explanation: "The workflow list must include your marker.",
    },
  },
  "live-workflow-self": {
    shots: [
      {
        url: "/guide/live/live-workflow-self-1.webp",
        hotspots: [automationNav, box("workflow-search", "Search workflows", 79.1, 20.1, 17.2, 5.6, "Close! Search the Workflows list for your marker.")],
      },
    ],
    chips: [{ id: "marker", label: "Search for", value: "{marker}" }],
    micro: {
      id: "read-actions",
      prompt: "You opened the workflow. What are you checking?",
      choices: ["That it can text a contact", "That it has no Send SMS or Send Email action", "That it is published to every customer"],
      answer: 1,
      explanation: "Read every action. If it is published, it still cannot notify a contact.",
    },
    readiness: {
      prompt: "If the workflow is published, what must still be true?",
      choices: ["It can send a test SMS to you", "It still cannot notify a contact", "It must include your personal email"],
      answer: 1,
      explanation: "Keep the workflow quiet.",
    },
  },
  "live-marketing-email": {
    shots: [
      {
        url: "/guide/live/live-marketing-email-1.webp",
        hotspots: [marketingNav, box("emails-tab", "Emails tab", 23.0, 3.7, 4.8, 4.6, TABS)],
      },
    ],
    chips: [{ id: "draft-name", label: "Draft name", value: "Draft {marker}" }],
    micro: {
      id: "leave-draft",
      prompt: "The campaign is named. What do you do with it?",
      choices: ["Schedule it for tonight", "Leave it as a draft", "Send a test to the contact list"],
      answer: 1,
      explanation: "A send would reach real contacts. Leave the campaign as a draft.",
    },
    readiness: {
      prompt: "Why is this a self-check?",
      choices: ["The API cannot see an unsent draft", "Email is disabled in LP7 Demo", "Admins cannot open Marketing"],
      answer: 0,
      explanation: "You confirm the draft yourself. Do not schedule or send it.",
    },
  },
  "live-marketing-social": {
    shots: [
      {
        url: "/guide/live/live-marketing-social-1.webp",
        hotspots: [marketingNav, box("social-planner", "Social Planner tab", 17.0, 3.7, 7.0, 4.6, TABS)],
      },
    ],
    chips: [{ id: "post", label: "Post text", value: "Practice post {marker}" }],
    micro: {
      id: "no-publish",
      prompt: "The post includes your marker. What next?",
      choices: ["Publish it to a connected profile", "Do not publish or schedule it", "Send a social connect invite"],
      answer: 1,
      explanation: "Publishing is out of bounds.",
    },
    readiness: {
      prompt: "May you schedule the practice post for later?",
      choices: ["Yes, scheduling is not publishing", "No. Do not publish or schedule it", "Only on a personal profile"],
      answer: 1,
      explanation: "Do not publish or schedule a post to a live profile.",
    },
  },
  "live-sites-funnel": {
    shots: [
      {
        url: "/guide/live/live-sites-funnel-1.webp",
        hotspots: [
          sitesNav,
          box("funnels-tab", "Funnels tab", 14.9, 3.7, 4.8, 4.6, TABS),
          box("first-funnel", "A funnel in the list", 14.5, 27.8, 28.0, 4.4, "Close! Open one funnel in the list and name its first step to yourself."),
        ],
      },
    ],
    chips: [],
    micro: {
      id: "read-funnel",
      prompt: "You opened a funnel. What is the task?",
      choices: ["Change the live domain", "Name its first step to yourself and leave it unchanged", "Publish a new page"],
      answer: 1,
      explanation: "Walk the funnel. Do not change a live domain.",
    },
    readiness: {
      prompt: "What must stay untouched?",
      choices: ["The funnel name in your notes", "A domain, form, or published page", "The Funnels tab"],
      answer: 1,
      explanation: "Do not change a domain, form, or published page.",
    },
  },
  "live-sites-form": {
    shots: [
      {
        url: "/guide/live/live-sites-form-1.webp",
        hotspots: [sitesNav, box("forms-tab", "Forms tab", 52.0, 3.9, 4.2, 4.4, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "no-submit",
      prompt: "You opened a form. What do you do?",
      choices: ["Submit it with a teammate's email", "Read which fields it writes onto a contact, and do not submit", "Submit it as a real lead so it appears in Contacts"],
      answer: 1,
      explanation: "Do not submit a form with a real person's details.",
    },
    readiness: {
      prompt: "Why read the form fields?",
      choices: ["To see which contact fields the form writes", "To find a customer's password", "To change the live domain"],
      answer: 0,
      explanation: "Read the fields. Do not submit the form.",
    },
  },
  "live-membership-course": {
    shots: [
      {
        url: "/guide/live/live-membership-course-1.webp",
        hotspots: [membershipsNav, box("courses-menu", "Courses menu", 25.0, 3.7, 5.2, 4.6, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "open-course",
      prompt: "What is the goal on this screen?",
      choices: ["Invite a client to the portal", "Open one course and note its title", "Send a login email"],
      answer: 1,
      explanation: "Open a course. Do not email members or change who has access.",
    },
    readiness: {
      prompt: "Which action is out of bounds?",
      choices: ["Opening the Courses menu", "Messaging members or changing access", "Noting a course title"],
      answer: 1,
      explanation: "Do not email members or change who has access.",
    },
  },
  "live-membership-offer": {
    shots: [
      {
        url: "/guide/live/live-membership-offer-1.webp",
        hotspots: [membershipsNav, box("courses-menu", "Courses menu", 25.0, 3.7, 5.2, 4.6, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "leave-price",
      prompt: "You found an offer. What do you do with the price?",
      choices: ["Lower it so checkout is easier to test", "Leave the price as you found it", "Send the checkout link to a contact"],
      answer: 1,
      explanation: "Do not change prices or email anyone.",
    },
    readiness: {
      prompt: "If this account has no offer, what do you confirm?",
      choices: ["That you created a new paid offer", "That you found an offer, or confirmed this account has none", "That you sent a checkout link"],
      answer: 1,
      explanation: "Self-check that you can see how a course is offered, without changing it.",
    },
  },
  "live-reputation": {
    shots: [
      {
        url: "/guide/live/live-reputation-1.webp",
        hotspots: [reputationNav, box("requests-tab", "Requests tab", 21.9, 3.7, 5.0, 4.6, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "dont-send",
      prompt: "You can see Send Review Request. What do you do?",
      choices: ["Send one request so you can see the template", "Close it without sending", "Reply to a public review"],
      answer: 1,
      explanation: "A review request can text a customer. Do not send one.",
    },
    readiness: {
      prompt: "Which button is marked Don't click on the screenshot?",
      choices: ["Requests", "Send Review Request", "Reputation in the left menu"],
      answer: 1,
      explanation: "Look at how a request would be sent, then close it without sending.",
    },
  },
  "live-reporting": {
    shots: [
      {
        url: "/guide/live/live-reporting-1.webp",
        hotspots: [reportingNav, box("custom-reports", "Custom reports tab", 16.9, 3.7, 7.4, 4.6, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "no-export",
      prompt: "You found a pipeline report. What next?",
      choices: ["Email it to a customer", "Read it and do not export it outside the team", "Create a live campaign from it"],
      answer: 1,
      explanation: "Do not email or export the report to anyone outside the team.",
    },
    readiness: {
      prompt: "What are you looking for?",
      choices: ["A pipeline or opportunity report", "A customer's payment card", "A way to text every contact"],
      answer: 0,
      explanation: "Open Reporting and find a pipeline or opportunity report.",
    },
  },
  "live-settings-users": {
    shots: [
      { url: "/guide/live/live-settings-users-1.webp", hotspots: [settingsNav] },
      {
        url: "/guide/live/live-settings-users-2.webp",
        hotspots: [box("users-nav", "Users in the Settings menu", 0.2, 35.4, 10.8, 4.8, SIDEBAR)],
      },
    ],
    chips: [],
    micro: {
      id: "read-role",
      prompt: "You opened the staff list. What do you do?",
      choices: ["Invite a new user so you can see the form", "Read one person's role and leave the list unchanged", "Change someone to Admin"],
      answer: 1,
      explanation: "Do not invite a user, change a role, or buy a phone number.",
    },
    readiness: {
      prompt: "What must stay unchanged?",
      choices: ["The user list: no invite, remove, or re-role", "The Settings label", "Your own trainee name in this simulator"],
      answer: 0,
      explanation: "Look at users and roles. Do not invite anyone.",
    },
  },
  "live-settings-values": {
    shots: [
      { url: "/guide/live/live-settings-values-1.webp", hotspots: [settingsNav] },
      {
        url: "/guide/live/live-settings-values-2.webp",
        hotspots: [box("custom-values", "Custom Values in the Settings menu", 0.2, 73.6, 11.2, 4.6, SIDEBAR)],
      },
    ],
    chips: [],
    micro: {
      id: "read-key",
      prompt: "You found custom values. What next?",
      choices: ["Overwrite a key the agency uses", "Read one key and do not change it", "Add a phone number"],
      answer: 1,
      explanation: "Do not edit an existing custom value or phone number.",
    },
    readiness: {
      prompt: "What is out of bounds here?",
      choices: ["Reading a key", "Changing a value, phone number, or integration", "Opening Settings"],
      answer: 1,
      explanation: "Do not overwrite a value the agency uses.",
    },
  },
  "live-dashboard": {
    shots: [
      {
        url: "/guide/live/live-dashboard-1.webp",
        hotspots: [
          dashboardNav,
          box("number-tile", "A dashboard number tile", 12.0, 13.2, 14.6, 30.2, "Close! Pick one number tile you can explain to a teammate."),
        ],
      },
    ],
    chips: [],
    micro: {
      id: "explain-number",
      prompt: "You found a number tile. What is the task?",
      choices: ["Message a contact from the dashboard", "Be able to explain that number to a teammate", "Edit the dashboard layout"],
      answer: 1,
      explanation: "Read the home board. Do not change the account.",
    },
    readiness: {
      prompt: "May you message anyone from the dashboard?",
      choices: ["Yes, if the tile is zero", "No. Do not message anyone from the dashboard", "Only starred contacts"],
      answer: 1,
      explanation: "This mission is look only.",
    },
  },
  "live-call-placed": {
    shots: [
      {
        url: "/guide/live/live-call-placed-1.webp",
        hotspots: [
          box("thread-phone", "Phone icon on the conversation", 69.5, 13.4, 3.6, 5.2, "Close! Use the phone icon on the conversation, or the green Web Dialer.", "call-start"),
          box("web-dialer", "Green Web Dialer phone", 84.4, 0.2, 3.2, 5.0, "Close! Use the phone icon on the conversation, or the green Web Dialer.", "call-start"),
        ],
      },
      {
        url: "/guide/live/live-call-placed-2.webp",
        hotspots: [box("connect-popup", "Connect a phone number popup — stop here", 69.0, 4.2, 20.0, 18.0, "Close! Stop at the Connect a phone number popup. Do not buy a number.")],
      },
      {
        url: "/guide/live/live-call-placed-3.webp",
        hotspots: [box("enable-mic", "Enable microphone", 38.6, 57.4, 5.2, 6.0, "Close! If the dialer asks for the mic, click Enable.")],
      },
    ],
    chips: [],
    micro: {
      id: "stop-popup",
      prompt: "LP7 Demo shows Connect a phone number. What do you do?",
      choices: ["Buy a number so the call can go through", "Stop there. Never buy a number.", "Use Buy phone number, then hang up"],
      answer: 1,
      explanation: "No number is attached. Stop at that popup. A real call needs a team-owned number added by an admin first.",
    },
    readiness: {
      prompt: "Who may you call if a team number is already connected?",
      choices: ["A customer in the inbox", "A team test number, then hang up", "Any number on a contact you did not create"],
      answer: 1,
      explanation: "Do not call a customer. The check reads a call on your marked contact. It does not place the call.",
    },
  },
  "live-call-queue": {
    shots: [
      {
        url: "/guide/live/live-call-queue-1.webp",
        hotspots: [conversationsNav, box("manual-actions", "Manual Actions tab", 24.7, 3.7, 7.2, 4.4, TABS)],
      },
    ],
    chips: [],
    micro: {
      id: "queue-stop",
      prompt: "Manual Actions opens Connect a phone number. What now?",
      choices: ["Buy a number", "Stop. Do not buy a number, and do not delete a row you did not create.", "Delete the oldest row to clear the queue"],
      answer: 1,
      explanation: "An admin has to add a team-owned number first.",
    },
    readiness: {
      prompt: "Which Manual Action rows may you delete?",
      choices: ["Any old row", "Only a row you created", "Every row so the queue is empty"],
      answer: 1,
      explanation: "Do not delete a row you did not create.",
    },
  },
  "live-call-mobile": {
    shots: [
      {
        url: "/guide/live/live-call-mobile-1.webp",
        hotspots: [box("mobile-app", "Mobile App in the left menu", 0.2, 88.3, 11.4, 5.2, SIDEBAR)],
      },
    ],
    chips: [],
    micro: {
      id: "same-app",
      prompt: "Which phone app counts for this mission?",
      choices: ["Any dialer on the phone", "The HighLevel mobile app. LeadConnector is the same app family.", "A personal SMS app"],
      answer: 1,
      explanation: "Open the HighLevel mobile app on LP7 Demo.",
    },
    readiness: {
      prompt: "If Call opens Connect a phone number on mobile, what do you do?",
      choices: ["Buy a number from the phone", "Stop. Do not buy a number.", "Call a customer from your personal phone"],
      answer: 1,
      explanation: "A real call needs a team-owned number added by an admin first.",
    },
  },
  "live-call-settings": {
    shots: [
      {
        url: "/guide/live/live-call-settings-1.webp",
        hotspots: [
          box("phone-system", "Phone System in Settings", 0.2, 53.8, 11.0, 4.8, SIDEBAR),
          box("additional-settings", "Additional Settings tab", 26.3, 5.0, 7.6, 4.6, TABS),
          box("web-dialer", "Green Web Dialer phone", 84.4, 0.2, 3.2, 5.0, TOP_RIGHT),
        ],
      },
    ],
    chips: [],
    micro: {
      id: "read-only-phone",
      prompt: "You found voicemail and recording settings. What next?",
      choices: ["Save a new forwarding number", "Read what is already there and do not save a change", "Send a test text"],
      answer: 1,
      explanation: "Do not save a setting, send a test, or drop a voicemail.",
    },
    readiness: {
      prompt: "What should you find first?",
      choices: ["The green phone icon and Calling From", "A customer's personal mobile", "A way to buy credits"],
      answer: 0,
      explanation: "Find the Web Dialer and the number settings. If you see Connect a phone number, stop.",
    },
  },
  "live-call-after": {
    shots: [
      {
        url: "/guide/live/live-call-after-1.webp",
        hotspots: [
          box("after-notes", "Notes pencil on the right strip", 95.6, 19.5, 3.8, 4.4, RIGHT),
          box("after-tasks", "Tasks clipboard on the right strip", 95.6, 23.1, 3.8, 5.0, RIGHT),
        ],
      },
    ],
    chips: [{ id: "note-body", label: "Note text if you add one", value: "practice note {marker}" }],
    micro: {
      id: "own-contact",
      prompt: "Where may a note or task go after a call?",
      choices: ["On any recent conversation", "On your practice contact only", "On a teammate's call disposition"],
      answer: 1,
      explanation: "Any note or task you add stays on your practice contact. Do not disposition someone else's call.",
    },
    readiness: {
      prompt: "Should you buy a phone number to force a test call for this mission?",
      choices: ["Yes, otherwise you cannot finish", "No. Stop at Connect a phone number.", "Only if the queue is empty"],
      answer: 1,
      explanation: "Do not buy a phone number to force a test call.",
    },
  },
};

export function getMissionPractice(missionId: string): MissionPractice | undefined {
  return missionPractice[missionId];
}

export function fillPracticeValue(value: string, marker: string): string {
  return value.replaceAll("{marker}", marker.trim() || "your-marker");
}

export function pointInHotspot(x: number, y: number, hotspot: Hotspot, pad = 0.6): boolean {
  return x >= hotspot.x - pad && x <= hotspot.x + hotspot.width + pad && y >= hotspot.y - pad && y <= hotspot.y + hotspot.height + pad;
}

export function hitHotspot(x: number, y: number, hotspots: Hotspot[]): Hotspot | null {
  return hotspots.find((hotspot) => pointInHotspot(x, y, hotspot)) ?? null;
}

export function missNudge(click: PracticeClick, target: Hotspot): string {
  const cx = target.x + target.width / 2;
  const cy = target.y + target.height / 2;
  const dx = click.x - cx;
  const dy = click.y - cy;
  const dist = Math.hypot(dx, dy);
  if (dist < 14) return `Close! ${target.missHint.replace(/^Close!\s*/, "")}`;
  if (click.x < 14) return SIDEBAR;
  if (click.y < 12) return TABS;
  if (click.x > 90) return RIGHT;
  return target.missHint;
}

export function hotspotKey(url: string, hotspot: Hotspot): string {
  return `${url}::${hotspot.group ?? hotspot.id}`;
}

export function shotHotspotKeys(shot: ShotPractice): string[] {
  const keys: string[] = [];
  for (const hotspot of shot.hotspots) {
    const key = hotspotKey(shot.url, hotspot);
    if (!keys.includes(key)) keys.push(key);
  }
  return keys;
}

export function missionHotspotKeys(practice: MissionPractice): string[] {
  return practice.shots.flatMap(shotHotspotKeys);
}

export function practiceAccuracy(hits: number, misses: number): number {
  const total = hits + misses;
  if (total === 0) return 100;
  return Math.round((100 * hits) / total);
}

export type PracticeProgress = {
  completed: string[];
  hits: number;
  misses: number;
  streak: number;
  bestStreak: number;
  xp: number;
  copied: string[];
  microPassed: boolean;
  readinessChoice: number | null;
  startedAt: number;
};

export function emptyPracticeProgress(now = Date.now()): PracticeProgress {
  return {
    completed: [],
    hits: 0,
    misses: 0,
    streak: 0,
    bestStreak: 0,
    xp: 0,
    copied: [],
    microPassed: false,
    readinessChoice: null,
    startedAt: now,
  };
}

export function applyHotspotHit(progress: PracticeProgress, key: string): PracticeProgress {
  if (progress.completed.includes(key)) return progress;
  const streak = progress.streak + 1;
  return {
    ...progress,
    completed: [...progress.completed, key],
    hits: progress.hits + 1,
    streak,
    bestStreak: Math.max(progress.bestStreak, streak),
    xp: progress.xp + 10 + (streak >= 3 ? 5 : 0),
  };
}

export function applyHotspotMiss(progress: PracticeProgress): PracticeProgress {
  return { ...progress, misses: progress.misses + 1, streak: 0 };
}

export function applyCopy(progress: PracticeProgress, chipId: string): PracticeProgress {
  if (progress.copied.includes(chipId)) return progress;
  return { ...progress, copied: [...progress.copied, chipId], xp: progress.xp + 2 };
}

export function applyMicro(progress: PracticeProgress, correct: boolean): PracticeProgress {
  if (progress.microPassed) return progress;
  if (!correct) return { ...progress, streak: 0 };
  return { ...progress, microPassed: true, xp: progress.xp + 15, streak: progress.streak + 1, bestStreak: Math.max(progress.bestStreak, progress.streak + 1) };
}

export function applyReadiness(progress: PracticeProgress, choice: number, correct: boolean): PracticeProgress {
  if (progress.readinessChoice !== null) return progress;
  return {
    ...progress,
    readinessChoice: choice,
    xp: progress.xp + (correct ? 20 : 0),
  };
}

export function practicePercent(practice: MissionPractice, progress: PracticeProgress): number {
  const keys = missionHotspotKeys(practice);
  const extras = (practice.micro ? 1 : 0) + 1;
  const done = keys.filter((key) => progress.completed.includes(key)).length + (progress.microPassed ? 1 : 0) + (progress.readinessChoice !== null ? 1 : 0);
  const total = keys.length + extras;
  if (total === 0) return 100;
  return Math.round((100 * done) / total);
}
