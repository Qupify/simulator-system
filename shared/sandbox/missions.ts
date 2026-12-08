import type { AreaId, Mission, MissionPublic, SandboxState } from "./types.ts";
import { areas } from "./types.ts";

function hasContact(state: SandboxState, first: string, last: string): SandboxState["contacts"][number] | undefined {
  return state.contacts.find(
    (contact) => contact.firstName.toLowerCase() === first && contact.lastName.toLowerCase() === last,
  );
}

function stepTypes(state: SandboxState, trigger: string): string[] | null {
  const workflow = state.workflows.find((item) => item.trigger === trigger && item.status === "published");
  return workflow ? workflow.steps.map((step) => step.type) : null;
}

export const missions: Mission[] = [
  {
    id: "dash-tasks",
    area: "dashboard",
    title: "Clear the morning board",
    summary: "Finish Jordan's callback task and switch the board to the last 7 days.",
    targetSeconds: 180,
    steps: [
      {
        id: "done",
        instruction: "Mark the task “Call Jordan Hale about the form he submitted” complete.",
        hint: "The task list is on the dashboard. Check the box next to Jordan.",
        hintTarget: "task-jordan",
        screen: "dashboard",
        check: (state) => state.dashboard.tasks.some((task) => task.id === "task-jordan" && task.done),
      },
      {
        id: "range",
        instruction: "Set the dashboard range to the last 7 days.",
        hint: "Use the range control at the top of the dashboard.",
        hintTarget: "dash-range",
        screen: "dashboard",
        check: (state) => state.dashboard.range === "7d",
      },
    ],
  },
  {
    id: "dash-pin",
    area: "dashboard",
    title: "Pin the lead card",
    summary: "Pin New leads and look at the last 30 days.",
    targetSeconds: 150,
    steps: [
      {
        id: "pin",
        instruction: "Pin the New leads card so it stays at the top of the board.",
        hint: "Each stat card has a Pin button. Use it on New leads.",
        hintTarget: "pin-new-leads",
        screen: "dashboard",
        check: (state) => state.dashboard.pinned.includes("new-leads"),
      },
      {
        id: "month",
        instruction: "Set the dashboard range to the last 30 days.",
        hint: "The range control is above the cards.",
        hintTarget: "dash-range",
        screen: "dashboard",
        check: (state) => state.dashboard.range === "30d",
      },
    ],
  },
  {
    id: "inbox-reply",
    area: "conversations",
    title: "Answer Maria's text",
    summary: "Reply on the unread SMS thread and ask a question.",
    targetSeconds: 180,
    steps: [
      {
        id: "send",
        instruction: "Send an SMS reply on Maria Alvarez's thread.",
        hint: "Open Conversations, select Maria, type in the reply box, and send.",
        hintTarget: "reply-box",
        screen: "conversations",
        check: (state) =>
          state.threads.some(
            (thread) => thread.id === "thread-maria" && thread.messages.some((message) => message.direction === "out"),
          ),
      },
      {
        id: "ask",
        instruction: "Make sure that reply asks a question.",
        hint: "Include a question mark so she knows what to answer.",
        hintTarget: "reply-box",
        screen: "conversations",
        check: (state) =>
          state.threads.some(
            (thread) =>
              thread.id === "thread-maria" &&
              thread.messages.some((message) => message.direction === "out" && message.body.includes("?")),
          ),
      },
    ],
  },
  {
    id: "inbox-template",
    area: "conversations",
    title: "Save a reply and use it",
    summary: "Create an SMS template, then email Luis with the same idea.",
    targetSeconds: 240,
    steps: [
      {
        id: "template",
        instruction: "Create an SMS template named Booking confirm whose body mentions a calendar.",
        hint: "The template form is under the thread list. Name it exactly enough to match “Booking confirm”.",
        hintTarget: "template-form",
        screen: "conversations",
        check: (state) =>
          state.templates.some(
            (template) =>
              template.channel === "sms" &&
              template.name.toLowerCase().includes("booking confirm") &&
              template.body.toLowerCase().includes("calendar"),
          ),
      },
      {
        id: "email",
        instruction: "Send Luis Ortega an email reply that mentions a calendar.",
        hint: "Open Luis's email thread and send a reply that includes the word calendar.",
        hintTarget: "reply-box",
        screen: "conversations",
        check: (state) =>
          state.threads.some(
            (thread) =>
              thread.id === "thread-luis" &&
              thread.messages.some(
                (message) => message.direction === "out" && message.body.toLowerCase().includes("calendar"),
              ),
          ),
      },
    ],
  },
  {
    id: "cal-create",
    area: "calendars",
    title: "Build a discovery calendar",
    summary: "Add a 15-minute phone calendar for discovery calls.",
    targetSeconds: 180,
    steps: [
      {
        id: "name",
        instruction: "Create a calendar whose name includes Discovery.",
        hint: "Use the new-calendar form. The name should include the word Discovery.",
        hintTarget: "calendar-form",
        screen: "calendars",
        check: (state) => state.calendars.some((calendar) => calendar.name.toLowerCase().includes("discovery")),
      },
      {
        id: "length",
        instruction: "That calendar is 15 minutes and the location is Phone.",
        hint: "Duration 15, location Phone, on the Discovery calendar.",
        hintTarget: "calendar-form",
        screen: "calendars",
        check: (state) =>
          state.calendars.some(
            (calendar) =>
              calendar.name.toLowerCase().includes("discovery") && calendar.duration === 15 && calendar.location.toLowerCase() === "phone",
          ),
      },
    ],
  },
  {
    id: "cal-book",
    area: "calendars",
    title: "Book Maria and confirm",
    summary: "Put Maria on the discovery calendar and confirm the appointment.",
    targetSeconds: 220,
    steps: [
      {
        id: "book",
        instruction: "Book Maria Alvarez on a calendar named Discovery.",
        hint: "Pick the Discovery calendar, choose Maria, and set a start time.",
        hintTarget: "book-form",
        screen: "calendars",
        check: (state) => {
          const calendar = state.calendars.find((item) => item.name.toLowerCase().includes("discovery"));
          if (!calendar) return false;
          return state.appointments.some((appt) => appt.calendarId === calendar.id && appt.contactId === "contact-maria");
        },
      },
      {
        id: "confirm",
        instruction: "Set that appointment's status to Confirmed.",
        hint: "Use the status control on Maria's appointment.",
        hintTarget: "appt-status",
        screen: "calendars",
        check: (state) =>
          state.appointments.some((appt) => appt.contactId === "contact-maria" && appt.status === "confirmed"),
      },
    ],
  },
  {
    id: "contacts-create",
    area: "contacts",
    title: "Add Riley and book the deal",
    summary: "Create Riley Chen, tag hot-lead, and put the deal on Booked.",
    targetSeconds: 280,
    steps: [
      {
        id: "person",
        instruction: "Create a contact named Riley Chen with an email and a phone number.",
        hint: "Contacts → New contact. First name Riley, last name Chen, plus email and phone.",
        hintTarget: "contact-form",
        screen: "contacts",
        check: (state) => {
          const contact = hasContact(state, "riley", "chen");
          return Boolean(contact && contact.email.includes("@") && contact.phone.length >= 7);
        },
      },
      {
        id: "tag",
        instruction: "Tag Riley Chen with hot-lead.",
        hint: "Add the tag hot-lead on Riley's row or while creating the contact.",
        hintTarget: "contact-tag",
        screen: "contacts",
        check: (state) => Boolean(hasContact(state, "riley", "chen")?.tags.includes("hot-lead")),
      },
      {
        id: "deal",
        instruction: "Add Riley to the Sales pipeline at the Booked stage.",
        hint: "Open Opportunities, create a deal for Riley, and choose the Booked stage.",
        hintTarget: "deal-form",
        screen: "opportunities",
        check: (state) => {
          const contact = hasContact(state, "riley", "chen");
          if (!contact) return false;
          return state.opportunities.some((opp) => opp.contactId === contact.id && opp.stageId === "stage-booked");
        },
      },
    ],
  },
  {
    id: "contacts-list",
    area: "contacts",
    title: "List the hot leads",
    summary: "Save a smart list for hot-lead and bulk-tag two people for nurture.",
    targetSeconds: 240,
    steps: [
      {
        id: "list",
        instruction: "Save a smart list named Hot leads filtered to the tag hot-lead.",
        hint: "The smart list form is on the Contacts screen. Name it Hot leads and filter by hot-lead.",
        hintTarget: "list-form",
        screen: "contacts",
        check: (state) =>
          state.smartLists.some((list) => list.name.toLowerCase() === "hot leads" && list.tag === "hot-lead"),
      },
      {
        id: "bulk",
        instruction: "Add the tag status-nurture to both Maria Alvarez and Priya Shah.",
        hint: "Select Maria and Priya, then use Add tag with status-nurture.",
        hintTarget: "bulk-tag",
        screen: "contacts",
        check: (state) =>
          ["contact-maria", "contact-priya"].every((id) => state.contacts.find((contact) => contact.id === id)?.tags.includes("status-nurture")),
      },
    ],
  },
  {
    id: "deals-win",
    area: "opportunities",
    title: "Close Hale",
    summary: "Move the Hale deal to Won and set the value to at least 2500.",
    targetSeconds: 180,
    steps: [
      {
        id: "stage",
        instruction: "Move Hale follow-up system to the Won stage.",
        hint: "On the Hale card, change the stage to Won.",
        hintTarget: "opp-jordan",
        screen: "opportunities",
        check: (state) => state.opportunities.some((opp) => opp.id === "opp-jordan" && opp.stageId === "stage-won"),
      },
      {
        id: "value",
        instruction: "Set that deal's value to at least 2500.",
        hint: "Update the value on the Hale card before or when you move it.",
        hintTarget: "opp-jordan",
        screen: "opportunities",
        check: (state) => state.opportunities.some((opp) => opp.id === "opp-jordan" && opp.value >= 2500 && opp.status === "won"),
      },
    ],
  },
  {
    id: "deals-luis",
    area: "opportunities",
    title: "Open the market deal",
    summary: "Create a Connected opportunity for Luis Ortega.",
    targetSeconds: 180,
    steps: [
      {
        id: "create",
        instruction: "Create an opportunity for Luis Ortega named Catering follow-up.",
        hint: "New deal, contact Luis Ortega, name Catering follow-up.",
        hintTarget: "deal-form",
        screen: "opportunities",
        check: (state) =>
          state.opportunities.some(
            (opp) => opp.contactId === "contact-luis" && opp.name.toLowerCase().includes("catering"),
          ),
      },
      {
        id: "stage",
        instruction: "Put that deal in the Connected stage with a value of at least 800.",
        hint: "Stage Connected, value 800 or more.",
        hintTarget: "deal-form",
        screen: "opportunities",
        check: (state) =>
          state.opportunities.some(
            (opp) => opp.contactId === "contact-luis" && opp.stageId === "stage-connected" && opp.value >= 800,
          ),
      },
    ],
  },
  {
    id: "pay-product",
    area: "payments",
    title: "Price the starter",
    summary: "Add the Starter follow-up product at 497.",
    targetSeconds: 160,
    steps: [
      {
        id: "name",
        instruction: "Create a product whose name includes Starter follow-up.",
        hint: "Payments → new product. Include the words Starter follow-up.",
        hintTarget: "product-form",
        screen: "payments",
        check: (state) => state.products.some((product) => product.name.toLowerCase().includes("starter follow-up")),
      },
      {
        id: "price",
        instruction: "Set that product's price to 497.",
        hint: "Price field is 497, not a discount.",
        hintTarget: "product-form",
        screen: "payments",
        check: (state) => state.products.some((product) => product.name.toLowerCase().includes("starter follow-up") && product.price === 497),
      },
    ],
  },
  {
    id: "pay-collect",
    area: "payments",
    title: "Send the invoice and a link",
    summary: "Invoice Jordan for that product and publish a payment link.",
    targetSeconds: 220,
    steps: [
      {
        id: "invoice",
        instruction: "Create a sent invoice for Jordan Hale using the Starter follow-up product.",
        hint: "Invoice contact Jordan, product Starter follow-up, status Sent.",
        hintTarget: "invoice-form",
        screen: "payments",
        check: (state) => {
          const product = state.products.find((item) => item.name.toLowerCase().includes("starter follow-up"));
          if (!product) return false;
          return state.invoices.some((invoice) => invoice.contactId === "contact-jordan" && invoice.productId === product.id && invoice.status === "sent");
        },
      },
      {
        id: "link",
        instruction: "Create a payment link named Starter link for that same product.",
        hint: "Payment link name Starter link, same product.",
        hintTarget: "link-form",
        screen: "payments",
        check: (state) => {
          const product = state.products.find((item) => item.name.toLowerCase().includes("starter follow-up"));
          if (!product) return false;
          return state.paymentLinks.some((link) => link.productId === product.id && link.name.toLowerCase().includes("starter link"));
        },
      },
    ],
  },
  {
    id: "mkt-campaign",
    area: "marketing",
    title: "Schedule the check-in",
    summary: "Schedule an email to inbound leads about an appointment.",
    targetSeconds: 200,
    steps: [
      {
        id: "draft",
        instruction: "Create a campaign named Spring check-in with a subject that includes appointment.",
        hint: "Campaign name Spring check-in. Subject must include appointment.",
        hintTarget: "campaign-form",
        screen: "marketing",
        check: (state) =>
          state.campaigns.some(
            (campaign) =>
              campaign.name.toLowerCase() === "spring check-in" && campaign.subject.toLowerCase().includes("appointment"),
          ),
      },
      {
        id: "schedule",
        instruction: "Schedule it to the src-inbound tag.",
        hint: "Status Scheduled, audience tag src-inbound.",
        hintTarget: "campaign-form",
        screen: "marketing",
        check: (state) =>
          state.campaigns.some(
            (campaign) => campaign.name.toLowerCase() === "spring check-in" && campaign.status === "scheduled" && campaign.audienceTag === "src-inbound",
          ),
      },
    ],
  },
  {
    id: "mkt-social",
    area: "marketing",
    title: "Queue a post and a template",
    summary: "Schedule an Instagram post and save a no-show email template.",
    targetSeconds: 220,
    steps: [
      {
        id: "post",
        instruction: "Schedule an Instagram post that mentions booking.",
        hint: "Social planner: channel Instagram, body includes booking, and a date or time.",
        hintTarget: "social-form",
        screen: "marketing",
        check: (state) =>
          state.socialPosts.some((post) => post.channel === "instagram" && post.body.toLowerCase().includes("booking") && post.when.length > 0),
      },
      {
        id: "template",
        instruction: "Save an email template named No-show note.",
        hint: "Email templates, name No-show note, with any subject and body.",
        hintTarget: "email-template-form",
        screen: "marketing",
        check: (state) => state.emailTemplates.some((template) => template.name.toLowerCase() === "no-show note" && template.subject.length > 0),
      },
    ],
  },
  {
    id: "auto-speed",
    area: "automation",
    title: "Speed-to-lead workflow",
    summary: "Form submitted, then tag, SMS, a one-day wait, and an email. Publish it.",
    targetSeconds: 300,
    steps: [
      {
        id: "shape",
        instruction: "Build a workflow triggered by Form submitted with steps in order: Add tag, Send SMS, Wait, Send email.",
        hint: "Create the workflow, choose Form submitted, then add those four steps in that order. Wait detail should include 1 day.",
        hintTarget: "workflow-builder",
        screen: "automation",
        check: (state) => {
          const workflow = state.workflows.find((item) => item.trigger === "form_submitted");
          if (!workflow) return false;
          const types = workflow.steps.map((step) => step.type).join(",");
          const wait = workflow.steps.find((step) => step.type === "wait");
          return types === "add_tag,send_sms,wait,send_email" && Boolean(wait && /1\s*day/i.test(wait.detail));
        },
      },
      {
        id: "live",
        instruction: "Publish that workflow.",
        hint: "Publishing turns it on. Draft does not run.",
        hintTarget: "workflow-publish",
        screen: "automation",
        check: (state) => {
          const types = stepTypes(state, "form_submitted");
          return types?.join(",") === "add_tag,send_sms,wait,send_email";
        },
      },
    ],
  },
  {
    id: "auto-branch",
    area: "automation",
    title: "Branch on a stage change",
    summary: "When a pipeline stage changes, if/else, then send an email. Publish it.",
    targetSeconds: 240,
    steps: [
      {
        id: "branch",
        instruction: "Create a workflow triggered by Pipeline stage changed whose first step is If/else and whose second step is Send email.",
        hint: "Trigger Pipeline stage changed. Add If/else, then Send email.",
        hintTarget: "workflow-builder",
        screen: "automation",
        check: (state) => {
          const workflow = state.workflows.find((item) => item.trigger === "pipeline_stage_changed");
          if (!workflow) return false;
          return workflow.steps[0]?.type === "if_else" && workflow.steps[1]?.type === "send_email";
        },
      },
      {
        id: "live",
        instruction: "Publish that workflow.",
        hint: "Use Publish on the stage-change workflow.",
        hintTarget: "workflow-publish",
        screen: "automation",
        check: (state) => {
          const types = stepTypes(state, "pipeline_stage_changed");
          return types?.[0] === "if_else" && types[1] === "send_email";
        },
      },
    ],
  },
  {
    id: "sites-funnel",
    area: "sites",
    title: "Ship a two-step funnel",
    summary: "Opt-in, thank-you, and a form that asks for name, phone, and email.",
    targetSeconds: 260,
    steps: [
      {
        id: "pages",
        instruction: "Create a funnel named New patient with an opt-in step and a thank-you step.",
        hint: "Name the funnel New patient, then add an Opt-in step and a Thank-you step.",
        hintTarget: "funnel-form",
        screen: "sites",
        check: (state) => {
          const funnel = state.funnels.find((item) => item.name.toLowerCase() === "new patient");
          if (!funnel) return false;
          const kinds = funnel.steps.map((step) => step.kind);
          return kinds.includes("optin") && kinds.includes("thankyou");
        },
      },
      {
        id: "form",
        instruction: "Create a form named Consult form with the fields name, phone, and email.",
        hint: "Form name Consult form. Include all three fields.",
        hintTarget: "form-builder",
        screen: "sites",
        check: (state) => {
          const form = state.forms.find((item) => item.name.toLowerCase() === "consult form");
          if (!form) return false;
          const fields = form.fields.map((field) => field.toLowerCase());
          return ["name", "phone", "email"].every((field) => fields.includes(field));
        },
      },
    ],
  },
  {
    id: "sites-survey",
    area: "sites",
    title: "Publish a site and a survey",
    summary: "Three survey questions and a published website.",
    targetSeconds: 220,
    steps: [
      {
        id: "survey",
        instruction: "Create a survey named Fit check with at least 3 questions.",
        hint: "Survey name Fit check. Add three questions.",
        hintTarget: "survey-form",
        screen: "sites",
        check: (state) => state.surveys.some((survey) => survey.name.toLowerCase() === "fit check" && survey.questions.length >= 3),
      },
      {
        id: "site",
        instruction: "Create a website named Harbor site and publish it.",
        hint: "Website name Harbor site, published on.",
        hintTarget: "website-form",
        screen: "sites",
        check: (state) => state.websites.some((site) => site.name.toLowerCase() === "harbor site" && site.published),
      },
    ],
  },
  {
    id: "member-course",
    area: "memberships",
    title: "Publish onboarding",
    summary: "Create the new-client course and publish it.",
    targetSeconds: 160,
    steps: [
      {
        id: "name",
        instruction: "Create a course named New client onboarding.",
        hint: "Memberships → course name New client onboarding.",
        hintTarget: "course-form",
        screen: "memberships",
        check: (state) => state.courses.some((course) => course.name.toLowerCase() === "new client onboarding"),
      },
      {
        id: "live",
        instruction: "Publish that course.",
        hint: "Turn publish on for New client onboarding.",
        hintTarget: "course-form",
        screen: "memberships",
        check: (state) => state.courses.some((course) => course.name.toLowerCase() === "new client onboarding" && course.published),
      },
    ],
  },
  {
    id: "member-offer",
    area: "memberships",
    title: "Attach an offer",
    summary: "Sell access to the onboarding course.",
    targetSeconds: 160,
    steps: [
      {
        id: "offer",
        instruction: "Create an offer named Onboarding access.",
        hint: "Offer name Onboarding access.",
        hintTarget: "offer-form",
        screen: "memberships",
        check: (state) => state.offers.some((offer) => offer.name.toLowerCase() === "onboarding access"),
      },
      {
        id: "link",
        instruction: "Link that offer to the New client onboarding course.",
        hint: "Choose the New client onboarding course on the offer.",
        hintTarget: "offer-form",
        screen: "memberships",
        check: (state) => {
          const course = state.courses.find((item) => item.name.toLowerCase() === "new client onboarding");
          if (!course) return false;
          return state.offers.some((offer) => offer.name.toLowerCase() === "onboarding access" && offer.courseId === course.id);
        },
      },
    ],
  },
  {
    id: "rep-ask",
    area: "reputation",
    title: "Ask Maria for a review",
    summary: "Send Maria a review request.",
    targetSeconds: 140,
    steps: [
      {
        id: "ask",
        instruction: "Request a review from Maria Alvarez.",
        hint: "Reputation → request a review → Maria Alvarez.",
        hintTarget: "review-request",
        screen: "reputation",
        check: (state) => state.reviews.some((review) => review.contactId === "contact-maria" && review.status === "requested"),
      },
      {
        id: "only",
        instruction: "Leave that request open. Do not mark it received yet.",
        hint: "Requested is the right status. Don't log a star rating on Maria.",
        hintTarget: "review-request",
        screen: "reputation",
        check: (state) => {
          const review = state.reviews.find((item) => item.contactId === "contact-maria");
          return Boolean(review && review.status === "requested" && review.rating === null);
        },
      },
    ],
  },
  {
    id: "rep-log",
    area: "reputation",
    title: "Log Jordan's five stars",
    summary: "Record a received 5-star review for Jordan Hale.",
    targetSeconds: 140,
    steps: [
      {
        id: "who",
        instruction: "Log a received review for Jordan Hale.",
        hint: "Use Log a review, contact Jordan Hale.",
        hintTarget: "review-log",
        screen: "reputation",
        check: (state) => state.reviews.some((review) => review.contactId === "contact-jordan" && review.status === "received"),
      },
      {
        id: "stars",
        instruction: "Set the rating to 5.",
        hint: "Rating 5 on Jordan's received review.",
        hintTarget: "review-log",
        screen: "reputation",
        check: (state) => state.reviews.some((review) => review.contactId === "contact-jordan" && review.status === "received" && review.rating === 5),
      },
    ],
  },
  {
    id: "report-week",
    area: "reporting",
    title: "Save the weekly pipeline",
    summary: "Store a 7-day pipeline report.",
    targetSeconds: 140,
    steps: [
      {
        id: "name",
        instruction: "Save a report named Weekly pipeline.",
        hint: "Reporting → report name Weekly pipeline.",
        hintTarget: "report-form",
        screen: "reporting",
        check: (state) => state.reports.some((report) => report.name.toLowerCase() === "weekly pipeline"),
      },
      {
        id: "range",
        instruction: "Use the last 7 days for that report.",
        hint: "Range Last 7 days on Weekly pipeline.",
        hintTarget: "report-form",
        screen: "reporting",
        check: (state) => state.reports.some((report) => report.name.toLowerCase() === "weekly pipeline" && report.range === "7d"),
      },
    ],
  },
  {
    id: "report-sources",
    area: "reporting",
    title: "Save lead sources",
    summary: "Store a 30-day source report.",
    targetSeconds: 140,
    steps: [
      {
        id: "name",
        instruction: "Save a report named Lead sources.",
        hint: "Report name Lead sources.",
        hintTarget: "report-form",
        screen: "reporting",
        check: (state) => state.reports.some((report) => report.name.toLowerCase() === "lead sources"),
      },
      {
        id: "range",
        instruction: "Use the last 30 days for that report.",
        hint: "Range Last 30 days.",
        hintTarget: "report-form",
        screen: "reporting",
        check: (state) => state.reports.some((report) => report.name.toLowerCase() === "lead sources" && report.range === "30d"),
      },
    ],
  },
  {
    id: "settings-profile",
    area: "settings",
    title: "Fix the business profile",
    summary: "Move the practice clock to Chicago and replace the placeholder phone.",
    targetSeconds: 160,
    steps: [
      {
        id: "zone",
        instruction: "Set the business timezone to America/Chicago.",
        hint: "Settings → business profile → timezone America/Chicago.",
        hintTarget: "business-form",
        screen: "settings",
        check: (state) => state.business.timezone === "America/Chicago",
      },
      {
        id: "phone",
        instruction: "Change the business phone to something other than 555-0100.",
        hint: "Replace 555-0100 with a new practice number.",
        hintTarget: "business-form",
        screen: "settings",
        check: (state) => state.business.phone.length >= 7 && state.business.phone !== "555-0100",
      },
    ],
  },
  {
    id: "settings-team",
    area: "settings",
    title: "Add the team tools",
    summary: "Invite Sam, add a tracking number, a booking link value, and connect Stripe.",
    targetSeconds: 260,
    steps: [
      {
        id: "user",
        instruction: "Add a user named Sam Lee with a real email and the User role.",
        hint: "Users → name Sam Lee, an email, role User.",
        hintTarget: "user-form",
        screen: "settings",
        check: (state) => state.users.some((user) => user.name.toLowerCase() === "sam lee" && user.role === "user" && user.email.includes("@")),
      },
      {
        id: "number",
        instruction: "Add a phone number labeled Tracking.",
        hint: "Phone numbers → label Tracking and a number.",
        hintTarget: "phone-form",
        screen: "settings",
        check: (state) => state.phoneNumbers.some((phone) => phone.label.toLowerCase() === "tracking" && phone.number.length >= 7),
      },
      {
        id: "value",
        instruction: "Add a custom value whose key is booking_link.",
        hint: "Custom values → key booking_link and any URL or path as the value.",
        hintTarget: "value-form",
        screen: "settings",
        check: (state) => state.customValues.some((item) => item.key === "booking_link" && item.value.length > 0),
      },
      {
        id: "stripe",
        instruction: "Connect the Stripe integration.",
        hint: "Integrations → Connect on Stripe.",
        hintTarget: "integration-stripe",
        screen: "settings",
        check: (state) => state.integrations.some((item) => item.id === "stripe" && item.connected),
      },
    ],
  },
  {
    id: "contacts-book",
    area: "contacts",
    title: "Book from the contact",
    summary: "Open Maria's record and add an appointment there. Do not start from the Calendars page.",
    targetSeconds: 180,
    steps: [
      {
        id: "booked",
        instruction: "On Maria Alvarez's contact, book Tuesday 10:00am on the Consult calendar.",
        hint: "Use Book on this contact. Pick Maria, Consult, and Tuesday 10:00am.",
        hintTarget: "contact-book",
        screen: "contacts",
        check: (state) =>
          state.appointments.some(
            (appt) => appt.contactId === "contact-maria" && appt.source === "contact" && appt.calendarId === "cal-consult" && appt.start.toLowerCase().includes("tuesday"),
          ),
      },
      {
        id: "confirmed",
        instruction: "Mark that contact appointment confirmed.",
        hint: "The status control sits with the appointment you just added on the contact.",
        hintTarget: "contact-book-status",
        screen: "contacts",
        check: (state) =>
          state.appointments.some((appt) => appt.contactId === "contact-maria" && appt.source === "contact" && appt.status === "confirmed"),
      },
    ],
  },
  {
    id: "call-dialer",
    area: "calling",
    title: "Open the web dialer",
    summary: "Choose the Harbor studio number, then dial Jordan from the phone icon.",
    targetSeconds: 180,
    steps: [
      {
        id: "from",
        instruction: "Set Calling From to the Harbor studio number.",
        hint: "The Calling From control is at the top of the dialer.",
        hintTarget: "call-from",
        screen: "calling",
        check: (state) => state.calling.fromNumberId === "phone-harbor",
      },
      {
        id: "dial",
        instruction: "Place a dialer call to Jordan Hale.",
        hint: "Use the dialer form, not the contact page. Pick Jordan.",
        hintTarget: "call-dialer",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.origin === "dialer" && call.contactId === "contact-jordan"),
      },
    ],
  },
  {
    id: "call-contact",
    area: "calling",
    title: "Call from the contact",
    summary: "Click Call on Jordan's record after the studio number is selected.",
    targetSeconds: 160,
    steps: [
      {
        id: "from",
        instruction: "Set Calling From to the Harbor studio number.",
        hint: "Confirm the outbound number before you click Call on the contact.",
        hintTarget: "call-from",
        screen: "calling",
        check: (state) => state.calling.fromNumberId === "phone-harbor",
      },
      {
        id: "click",
        instruction: "Call Jordan from his contact record.",
        hint: "Use Call on this contact, not the dialer keypad.",
        hintTarget: "call-contact",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.origin === "contact" && call.contactId === "contact-jordan"),
      },
    ],
  },
  {
    id: "call-queue",
    area: "calling",
    title: "Work the manual call queue",
    summary: "Start Jordan's Manual Action, then mark that queue item done.",
    targetSeconds: 160,
    steps: [
      {
        id: "start",
        instruction: "Click Let's Start on Jordan Hale's manual call.",
        hint: "The queue is the Manual Actions list. Start Jordan only.",
        hintTarget: "call-queue",
        screen: "calling",
        check: (state) => state.calling.queue.some((item) => item.id === "queue-jordan" && item.started),
      },
      {
        id: "done",
        instruction: "Mark that manual call done after the conversation.",
        hint: "Done is the practice stand-in for deleting your own queue item. Do it only after Let's Start.",
        hintTarget: "call-queue",
        screen: "calling",
        check: (state) => state.calling.queue.some((item) => item.id === "queue-jordan" && item.done),
      },
    ],
  },
  {
    id: "call-mobile",
    area: "calling",
    title: "Call from the mobile app",
    summary: "Switch to the phone, then call Jordan from his contact.",
    targetSeconds: 150,
    steps: [
      {
        id: "device",
        instruction: "Switch the device to the HighLevel mobile app.",
        hint: "Use the device control. LeadConnector is the same app family.",
        hintTarget: "call-device",
        screen: "calling",
        check: (state) => state.calling.device === "mobile",
      },
      {
        id: "tap",
        instruction: "Tap Call on Jordan Hale.",
        hint: "The mobile section has its own Call button.",
        hintTarget: "call-mobile",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.origin === "mobile" && call.contactId === "contact-jordan"),
      },
    ],
  },
  {
    id: "call-route",
    area: "calling",
    title: "Browser softphone and forwarding",
    summary: "Take outbound calls in the browser, and forward inbound calls to the internal test line.",
    targetSeconds: 160,
    steps: [
      {
        id: "browser",
        instruction: "Set outbound calling to the browser softphone.",
        hint: "Outbound is the web dialer, not a desk phone.",
        hintTarget: "call-outbound",
        screen: "calling",
        check: (state) => state.calling.outbound === "browser",
      },
      {
        id: "forward",
        instruction: "Forward inbound calls to 555-0199.",
        hint: "555-0199 is the internal test line. Do not forward to a personal mobile.",
        hintTarget: "call-forward",
        screen: "calling",
        check: (state) => state.calling.forwardNumber.includes("555-0199"),
      },
    ],
  },
  {
    id: "call-missed",
    area: "calling",
    title: "Missed-call text back",
    summary: "Write the text that would go out after a missed inbound call. Do not send it.",
    targetSeconds: 150,
    steps: [
      {
        id: "on",
        instruction: "Turn on missed-call text back.",
        hint: "Save the message. Saving turns the practice switch on.",
        hintTarget: "call-missed",
        screen: "calling",
        check: (state) => state.calling.missedTextEnabled,
      },
      {
        id: "copy",
        instruction: "The message must include the word missed.",
        hint: "Example: Sorry we missed you. This is a practice line.",
        hintTarget: "call-missed",
        screen: "calling",
        check: (state) => state.calling.missedText.toLowerCase().includes("missed"),
      },
    ],
  },
  {
    id: "call-voicemail",
    area: "calling",
    title: "Greeting and voicemail drop",
    summary: "Name an inbound greeting, and save a ringless drop as a draft.",
    targetSeconds: 170,
    steps: [
      {
        id: "greeting",
        instruction: "Save a voicemail greeting named Harbor greeting.",
        hint: "This is the inbound greeting, not the drop.",
        hintTarget: "call-greeting",
        screen: "calling",
        check: (state) => state.calling.voicemailGreeting.toLowerCase().includes("harbor"),
      },
      {
        id: "drop",
        instruction: "Save a voicemail drop named Practice drop as a draft.",
        hint: "Draft only. The sandbox cannot send a drop.",
        hintTarget: "call-drop",
        screen: "calling",
        check: (state) => state.calling.voicemailDropStatus === "draft" && state.calling.voicemailDropName.toLowerCase().includes("practice"),
      },
    ],
  },
  {
    id: "call-recording",
    area: "calling",
    title: "Turn on call recording",
    summary: "Record calls and keep the spoken notice that the call is recorded.",
    targetSeconds: 140,
    steps: [
      {
        id: "on",
        instruction: "Turn recording on.",
        hint: "The announcement has to mention that the call is recorded.",
        hintTarget: "call-recording",
        screen: "calling",
        check: (state) => state.calling.recording,
      },
      {
        id: "notice",
        instruction: "Keep an announcement that says the call is recorded.",
        hint: "Use the words this call is recorded.",
        hintTarget: "call-recording",
        screen: "calling",
        check: (state) => state.calling.recordingAnnouncement.toLowerCase().includes("recorded"),
      },
    ],
  },
  {
    id: "call-disposition",
    area: "calling",
    title: "Log the call outcome",
    summary: "Dial Jordan, then set the disposition to Follow Up.",
    targetSeconds: 160,
    steps: [
      {
        id: "dial",
        instruction: "Place a dialer call to Jordan Hale.",
        hint: "Use the dialer. The disposition attaches to that call.",
        hintTarget: "call-dialer",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.origin === "dialer" && call.contactId === "contact-jordan"),
      },
      {
        id: "outcome",
        instruction: "Set that call's disposition to Follow Up.",
        hint: "One disposition per call. Choose Follow Up.",
        hintTarget: "call-disposition",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.contactId === "contact-jordan" && call.disposition === "Follow Up"),
      },
    ],
  },
  {
    id: "call-follow-up",
    area: "calling",
    title: "Note and task after the call",
    summary: "After a dialer call to Jordan, write the note and the next task.",
    targetSeconds: 170,
    steps: [
      {
        id: "dial",
        instruction: "Place a dialer call to Jordan Hale.",
        hint: "The note hangs on that call.",
        hintTarget: "call-dialer",
        screen: "calling",
        check: (state) => state.calling.calls.some((call) => call.origin === "dialer" && call.contactId === "contact-jordan"),
      },
      {
        id: "next",
        instruction: "Add a note that includes next step, and a task that includes callback.",
        hint: "Both fields are required. Example note: next step is a demo. Task: callback Thursday.",
        hintTarget: "call-follow-up",
        screen: "calling",
        check: (state) =>
          state.calling.calls.some(
            (call) =>
              call.contactId === "contact-jordan" &&
              call.note.toLowerCase().includes("next step") &&
              call.followUpTask.toLowerCase().includes("callback"),
          ),
      },
    ],
  },
];

const lessonLinks: Record<string, string[]> = {
  "sub-accounts-switcher": ["settings-profile", "dash-tasks"],
  "sub-accounts-precall": ["dash-pin", "settings-team"],
  "contacts-read": ["contacts-create"],
  "contacts-smart-lists": ["contacts-list"],
  "contacts-add": ["contacts-create", "contacts-list"],
  "contacts-book": ["contacts-book"],
  "calling-dialer": ["call-dialer"],
  "calling-contact": ["call-contact"],
  "calling-queue": ["call-queue"],
  "calling-mobile": ["call-mobile"],
  "calling-route": ["call-route"],
  "calling-missed": ["call-missed"],
  "calling-voicemail": ["call-voicemail"],
  "calling-recording": ["call-recording"],
  "calling-disposition": ["call-disposition"],
  "calling-follow-up": ["call-follow-up"],
  "conversations-inbox": ["inbox-reply"],
  "conversations-messages": ["inbox-template"],
  "conversations-calls": ["inbox-reply"],
  "pipelines-map": ["deals-luis", "report-week"],
  "pipelines-move": ["deals-win", "report-sources"],
  "calendars-links": ["cal-create"],
  "calendars-hold": ["cal-book"],
  "workflows-anatomy": ["auto-speed"],
  "workflows-human": ["auto-branch"],
  "funnels-walk": ["sites-funnel"],
  "funnels-forms": ["sites-survey", "member-course"],
  "follow-up-tags": ["contacts-list", "mkt-campaign"],
  "follow-up-notes-tasks": ["dash-tasks", "rep-ask"],
  "follow-up-rhythm": ["inbox-reply", "rep-log", "pay-collect"],
};

export function areaLabel(area: AreaId): string {
  return areas.find((item) => item.id === area)?.label ?? area;
}

export function toPublicMission(mission: Mission): MissionPublic {
  return {
    id: mission.id,
    area: mission.area,
    areaLabel: areaLabel(mission.area),
    title: mission.title,
    summary: mission.summary,
    targetSeconds: mission.targetSeconds,
    steps: mission.steps.map((step) => ({
      id: step.id,
      instruction: step.instruction,
      hint: step.hint,
      hintTarget: step.hintTarget,
      screen: step.screen,
    })),
  };
}

export function getMission(id: string): Mission | undefined {
  return missions.find((mission) => mission.id === id);
}

export function publicMissions(): MissionPublic[] {
  return missions.map(toPublicMission);
}

export function missionsForLesson(lessonId: string): MissionPublic[] {
  const ids = lessonLinks[lessonId] ?? [];
  return ids.flatMap((id) => {
    const mission = getMission(id);
    return mission ? [toPublicMission(mission)] : [];
  });
}

export function missionsForModule(lessonIds: string[]): MissionPublic[] {
  const seen = new Set<string>();
  const list: MissionPublic[] = [];
  for (const lessonId of lessonIds) {
    for (const mission of missionsForLesson(lessonId)) {
      if (seen.has(mission.id)) continue;
      seen.add(mission.id);
      list.push(mission);
    }
  }
  return list;
}

export function missionComplete(mission: Mission, state: SandboxState): boolean {
  return mission.steps.every((step) => step.check(state));
}
