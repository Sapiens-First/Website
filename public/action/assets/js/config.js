/*
 * Site settings. This is the one file to edit when you go live.
 */
window.SITE_CONFIG = {
  // The Convex backend (see convex/ and the README): the deployment URL, ending in ".convex.cloud".
  // convexUrl is the production deployment (`npx convex deploy`), used by the live site. On localhost the site
  // uses devConvexUrl instead (your dev deployment, from `npx convex dev`), so testing never touches real data.
  // While the one in use is blank, the forms say they aren't connected.
  convexUrl: "https://deafening-lobster-487.convex.cloud",
  devConvexUrl: "https://wary-curlew-825.convex.cloud",

  // Where "Get the next call to action" sends people on the Take Action page (links marked data-join-link).
  joinUrl: "https://sapiensfirst.org/join",

  // Shown in the footer ("A project of ..."). Leave blank to omit.
  orgName: "",

  // Not shown. The Take Action wizard no longer asks anyone to call the current Governor.
  governor: {
    name: "Governor of California",
    phone: "(916) 445-2841",
    contactForm: "https://www.gov.ca.gov/contact/",
    // Kept for the hours helper. The wizard does not use it.
    holidays: [
      "2026-11-26", "2026-11-27", // Thanksgiving, Day after Thanksgiving
      "2026-12-25",               // Christmas
      "2027-01-01",               // New Year's Day
      "2027-01-18",               // Martin Luther King Jr. Day
      "2027-02-15",               // Presidents' Day
      "2027-03-31",               // Cesar Chavez Day
    ],
  },

  // First step on the Take Action page: an email to the Governor-elect (anyone can send it, in state or out).
  // "subject" pre-fills the email's subject line; people write the message themselves.
  governorElect: {
    name: "Xavier Becerra",
    title: "Governor-elect",
    email: "info@xavierbecerra2026.com",
    subject: "As soon as you take office, please call a special session on AI safety",
  },

  // The last steps on the Take Action page: the leaders of the Senate and Assembly. Anyone in California can
  // call them; out-of-state callers don't see them. A leader who is the caller's own legislator is skipped
  // (that call is already one of their steps). "official" and "title" go into the script; "role" is shown on
  // the card and used in the script too.
  leaders: [
    { key: "pro-tem", chamber: "senate", district: 21, name: "Monique Limón", official: "Pro Tem Monique Limón", title: "the Pro Tem", role: "Senate President pro Tempore", phone: "(916) 651-4021", url: "https://sd21.senate.ca.gov/" },
    { key: "speaker", chamber: "assembly", district: 29, name: "Robert Rivas", official: "Speaker Robert Rivas", title: "the Speaker", role: "Speaker of the Assembly", phone: "(916) 319-2029", url: "https://speaker.asmdc.org/" },
  ],

  // When the 2027-28 Legislature is sworn in. Not shown on the site; only used to call new members
  // "Assemblymember-elect" / "Senator-elect" until then.
  swearingIn: "2026-12-07T00:00:00-08:00",

  reportUrl: "https://www.govops.ca.gov/wp-content/uploads/sites/11/2026/11/FINAL_-AI-Safety-in-2026-and-Beyond-v2.pdf",
  pressReleaseUrl: "https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/",
  findYourRepUrl: "https://findyourrep.legislature.ca.gov/",
};
