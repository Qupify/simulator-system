import type { LiveGuideImage } from "./types.ts";

/** Where-to-click shots for Live GHL. Paths are served from public/guide/live. */
export const guideImages: Record<string, LiveGuideImage[]> = {
  "live-contact-create": [
    { url: "/guide/live/live-contact-create-1.webp", caption: "Click Contacts in the left menu, then click the person-plus icon at the top right to add a contact (add the tag lp7-practice).", steps: [1, 2] },
  ],
  "live-contact-task": [
    { url: "/guide/live/live-contact-task-1.webp", caption: "Click Contacts in the left menu, then click your practice contact (the one with your marker) to open it.", steps: [1] },
    { url: "/guide/live/live-contact-task-2.webp", caption: "On the contact, click the Tasks icon (clipboard with a check) on the right-hand icon strip, then add the task.", steps: [2] },
  ],
  "live-contact-book": [
    { url: "/guide/live/live-contact-book-1.webp", caption: "Click Contacts in the left menu, then click your practice contact to open it.", steps: [1] },
    { url: "/guide/live/live-contact-book-2.webp", caption: "Click the Appointments (calendar) icon on the right strip, click + Add, pick the calendar and time, then click Book appointment.", steps: [2, 3] },
  ],
  "live-note": [
    { url: "/guide/live/live-note-1.webp", caption: "Click Contacts in the left menu, then click your practice contact to open it.", steps: [1] },
    { url: "/guide/live/live-note-2.webp", caption: "On the contact, click the Notes (pencil) icon on the right-hand icon strip and add your note. Don't use the message box.", steps: [2, 3] },
  ],
  "live-convo-self": [
    { url: "/guide/live/live-convo-self-1.webp", caption: "Click Conversations in the left menu, then click a thread to read it. Don't type in the message box.", steps: [1, 2] },
  ],
  "live-appointment": [
    { url: "/guide/live/live-appointment-1.webp", caption: "Click Calendars in the left menu, then click + New at the top right to start an appointment.", steps: [1, 2] },
    { url: "/guide/live/live-appointment-2.webp", caption: "Or use Appointment list view and click + New appointment, then pick only your practice contact.", steps: [1, 2] },
  ],
  "live-calendar-self": [
    { url: "/guide/live/live-calendar-self-1.webp", caption: "Click Calendars, then Calendar settings (top tab) and open a calendar to see its availability. Don't change anything.", steps: [1] },
  ],
  "live-opportunity": [
    { url: "/guide/live/live-opportunity-1.webp", caption: "Click Opportunities, choose All-Star Pipeline in the pipeline menu, then click + Add opportunity.", steps: [1, 2] },
  ],
  "live-opportunity-value": [
    { url: "/guide/live/live-opportunity-value-1.webp", caption: "Click Opportunities, search for your marker, then open your deal and set its value.", steps: [1] },
  ],
  "live-product": [
    { url: "/guide/live/live-product-1.webp", caption: "Click Payments in the left menu, then open the Products tab to create a product.", steps: [1] },
  ],
  "live-payment-self": [
    { url: "/guide/live/live-payment-self-1.webp", caption: "Click Payments, then open the Payment Links tab. Don't send anything.", steps: [1] },
  ],
  "live-workflow-name": [
    { url: "/guide/live/live-workflow-name-1.webp", caption: "Click Automation in the left menu, then click Create workflow (top right) and name it with your marker.", steps: [1, 2] },
  ],
  "live-workflow-self": [
    { url: "/guide/live/live-workflow-self-1.webp", caption: "Click Automation, then search the Workflows list for your marker and open it.", steps: [1] },
  ],
  "live-marketing-email": [
    { url: "/guide/live/live-marketing-email-1.webp", caption: "Click Marketing in the left menu, then the Emails tab to start a draft.", steps: [1] },
  ],
  "live-marketing-social": [
    { url: "/guide/live/live-marketing-social-1.webp", caption: "Click Marketing, then Social Planner (first tab) to draft a post. Don't publish.", steps: [1] },
  ],
  "live-sites-funnel": [
    { url: "/guide/live/live-sites-funnel-1.webp", caption: "Click Sites in the left menu, then the Funnels tab, and open one funnel.", steps: [1] },
  ],
  "live-sites-form": [
    { url: "/guide/live/live-sites-form-1.webp", caption: "Click Sites, then the Forms tab, and open a form to read its fields.", steps: [1] },
  ],
  "live-membership-course": [
    { url: "/guide/live/live-membership-course-1.webp", caption: "Click Memberships in the left menu, then open the Courses menu and pick a course.", steps: [1] },
  ],
  "live-membership-offer": [
    { url: "/guide/live/live-membership-offer-1.webp", caption: "Click Memberships, open the Courses menu, open a course and look for its offers. Leave prices alone.", steps: [1], partial: true },
  ],
  "live-reputation": [
    { url: "/guide/live/live-reputation-1.webp", caption: "Click Reputation, then open the Requests tab to see how a request is sent. Never press Send Review Request.", steps: [1, 2, 3] },
  ],
  "live-reporting": [
    { url: "/guide/live/live-reporting-1.webp", caption: "Click Reporting in the left menu, then look in Custom reports or Explore dashboards for a pipeline or opportunity report.", steps: [1], partial: true },
  ],
  "live-settings-users": [
    { url: "/guide/live/live-settings-users-1.webp", caption: "Click Settings at the bottom-left of the menu.", steps: [1] },
    { url: "/guide/live/live-settings-users-2.webp", caption: "In the Settings menu click Users to see who can log in and their roles. Don't invite anyone.", steps: [1] },
  ],
  "live-settings-values": [
    { url: "/guide/live/live-settings-values-1.webp", caption: "Click Settings at the bottom-left of the menu.", steps: [1] },
    { url: "/guide/live/live-settings-values-2.webp", caption: "In the Settings menu click Custom Values and read one key. Don't edit it.", steps: [1] },
  ],
  "live-dashboard": [
    { url: "/guide/live/live-dashboard-1.webp", caption: "Click Dashboard in the left menu, then pick one number tile you can explain to a teammate.", steps: [1, 2] },
  ],
  "live-call-placed": [
    { url: "/guide/live/live-call-placed-1.webp", caption: "Open your practice contact's conversation and click the phone icon at the top of the panel, or the green Web Dialer phone at the top right.", steps: [1] },
    { url: "/guide/live/live-call-placed-2.webp", caption: "Right now LP7 Demo shows 'Connect a phone number' because no number is attached. Stop here and don't buy a number.", steps: [2, 3] },
    { url: "/guide/live/live-call-placed-3.webp", caption: "If the dialer asks for microphone access, click Enable and allow the mic in your browser.", steps: [1] },
  ],
  "live-call-queue": [
    { url: "/guide/live/live-call-queue-1.webp", caption: "Click Conversations in the left menu, then the Manual Actions tab at the top.", steps: [1] },
  ],
  "live-call-mobile": [
    { url: "/guide/live/live-call-mobile-1.webp", caption: "The left menu's Mobile App link tells you how to get the HighLevel app. The Call button itself is on the contact screen inside the phone app.", steps: [1], partial: true },
  ],
  "live-call-settings": [
    { url: "/guide/live/live-call-settings-1.webp", caption: "Open Settings, then Phone System. The Phone numbers and Additional Settings tabs hold the number and voicemail options. The green phone at the top right is the Web Dialer.", steps: [1, 2], partial: true },
  ],
  "live-call-after": [
    { url: "/guide/live/live-call-after-1.webp", caption: "After a test call, the recap note (pencil) and task (clipboard) icons are on the right-hand strip of the contact.", steps: [2], partial: true },
  ],
};
