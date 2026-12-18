import { Users, User, HeartHandshake } from "lucide-react";

export const ABOUT_GALLERY_YEARS = ["2025", "2026"] as const;
export type AboutGalleryYear = (typeof ABOUT_GALLERY_YEARS)[number];

export const ABOUT_TABS = [
  { key: "2025", label: "2025" },
  { key: "2026", label: "2026" },
  { key: "coming-soon", label: "Coming Soon" },
] as const;
export type AboutTabKey = (typeof ABOUT_TABS)[number]["key"];

export const STATS_BY_YEAR = {
  "2025": [
    { label: "First Stage", value: "800+", Icon: Users, iconClass: "w-16 h-16" },
    { label: "Finalist", value: "260+", Icon: User, iconClass: "w-16 h-16" },
    { label: "Volunteers", value: "100+", Icon: HeartHandshake, iconClass: "w-16 h-16" },
  ],
  "2026": [
    { label: "First Stage", value: "1300+", Icon: Users, iconClass: "w-16 h-16" },
    { label: "Finalists", value: "360+", Icon: User, iconClass: "w-16 h-16" },
    { label: "Volunteers", value: "100+", Icon: HeartHandshake, iconClass: "w-16 h-16" },
  ],
} as const;

export const STATS = STATS_BY_YEAR["2025"];

export const CARDS = [
  {
    key: "format",
    title: "CONTEST FORMAT & JUDGING",
    body: "NUCPA 2027 is held in two stages. The online qualification round takes place on Saturday, February 6th, 2027, and is free to participate. Ranking follows ICPC-style rules; teams are ranked by the number of solved problems, then by penalty time (the total summation of the minutes of accepted submissions plus 20 minutes for each wrong attempt before acceptance). Qualified teams advance to the onsite final round on Friday, April 16th, 2027, which follows the same judging rules.",
    tone: "teal",
  },
  {
    key: "eligibility",
    title: "ELIGIBILITY & TEAM REQUIREMENTS",
    body: "The contest is open to everyone, regardless of country or institution. Participants must be 25 years old or younger and compete in teams of two. Both students and non-students are welcome. International teams may participate, but NUCPA and NU ICPC do not provide visa sponsorship or assistance for entry into Egypt.",
    tone: "teal2",
  },
  {
    key: "prizes",
    title: "ONSITE CONTEST PRIZES & SPECIAL AWARDS",
    body: "NUCPA 2027 offers a 30,000 EGP prize pool and gifts, with winning teams to be decided after judging on the day of the contest. Additional special awards are dedicated to Nile University teams (all members from NU) and Teen teams, where all members are 18 years old or younger by February 1st, 2027.",
    tone: "teal2",
  },
  {
    key: "registration",
    title: "REGISTRATION, FEES & MERCHANDISE",
    body: "Registration closes on Tuesday, February 2nd, 2027, via the official link. The online round is completely free for all registered teams. The onsite final round requires a minimal non-refundable participation fee per team to ensure seriousness; payment details will be shared after qualification. T-shirts and merchandise will be available for purchase after Stage 1.",
    tone: "teal2",
  },
  {
    key: "changes",
    title: "TEAM CHANGES POLICY",
    body: "Before the registration deadline, teams can be edited or canceled through the website. After a team is verified, edits are no longer allowed; any changes require canceling the team and submitting a new application (before the deadline). Once the online round begins, no team edits or cancellations will be permitted under any circumstances.",
    tone: "teal2",
  },
  {
    key: "location",
    title: "CONTEST LOCATION",
    body: "The online qualification round is held remotely. The onsite final round takes place at Nile University Campus, 26th of July Corridor, First Al Sheikh Zayed, Giza Governorate, Egypt, in fully equipped labs and halls.",
    tone: "teal2",
  },
  {
    key: "languages",
    title: "ALLOWED PROGRAMMING LANGUAGES",
    body: "Participants may use C++, Python, or Java in both the online and onsite rounds.",
    tone: "teal2",
  },
  {
    key: "materials",
    title: "ONSITE MATERIALS & INTERNET RULES",
    body: "During the onsite round, only hard-copy papers are allowed; these must be brought to the practice session and left until contest time. Electronic devices are prohibited, and internet access is limited strictly to the contest platform and approved documentation websites.",
    tone: "teal2",
  },
  {
    key: "schedule",
    title: "ONSITE CONTEST DAY SCHEDULE",
    body: "The day begins with an opening and welcome session, followed by a mandatory practice period to test the systems. After a Friday prayer break, the main contest takes place, and the day concludes with a closing session and awards ceremony.",
    tone: "teal2",
  },
  {
    key: "certificates",
    title: "CERTIFICATES",
    body: "All participants will receive online certificates. For any inquiries or support, participants can contact the organizing team via email or through the official NUCPA pages.",
    tone: "teal2",
  },
  {
    key: "volunteering",
    title: "VOLUNTEERING OPPORTUNITIES",
    body: "Volunteering is open to everyone. Volunteers may assist with registration, lab setup, team support, contest monitoring, and the awards ceremony. To apply, follow the official page and wait for the volunteer registration announcement. Volunteers receive certificates and special perks.",
    tone: "teal2",
  },
] as const;

export const TIMELINE_ITEMS = [
  {
    key: "applications-open",
    title: "Applications Open",
    date: "December 15th, 2026",
    isoDate: "2026-12-15T00:00:00+02:00",
    countdownText: "Applications open on",
  },
  {
    key: "applications-close",
    title: "Applications Close",
    date: "February 2nd, 2027",
    isoDate: "2027-02-02T23:59:59+02:00",
    countdownText: "Applications close on",
  },
  {
    key: "first-stage",
    title: "First Stage (Online)",
    date: "February 6th, 2027",
    isoDate: "2027-02-06T00:00:00+02:00",
    countdownText: "First Stage (Online) takes place on",
  },
  {
    key: "qualified-teams",
    title: "Qualified Teams",
    date: "March 13th, 2027",
    isoDate: "2027-03-13T00:00:00+02:00",
    countdownText: "Qualified Teams announced on",
  },
  {
    key: "last-call-volunteers",
    title: "Last Call for Volunteers",
    date: "April 1st, 2027",
    isoDate: "2027-04-01T23:59:59+02:00",
    countdownText: "Last Call for Volunteers on",
  },
  {
    key: "final-stage",
    title: "Final Stage (Offline)",
    date: "April 16th, 2027",
    isoDate: "2027-04-16T09:00:00+02:00",
    countdownText: "Final Stage (Offline) takes place on",
  },
] as const;

export type TimelineItem = (typeof TIMELINE_ITEMS)[number];

export const AWARD_TABS = [
  { key: "topRanked", label: "Top Ranked Teams" },
  { key: "nu", label: "NU Teams Awards" },
  { key: "teens", label: "Teens Awards (<= 18)" },
  { key: "first", label: "First Solve Awards" },
] as const;

export const PRIZES = {
  topRanked: [
    {
      title: "Championship",
      caption: "Championship Trophy, Gold Medal & Cash Prize",
      images: ["/assets/trophy.png", "/assets/medal-gold.png"],
    },
    {
      title: "Gold Medal",
      caption: "Gold Medal, Cash Prize & Gift",
      images: ["/assets/medal-gold.png", "/assets/gift.png"],
    },
    {
      title: "Silver Medal",
      caption: "Silver Medal, Cash Prize & Gift",
      images: ["/assets/medal-silver.png", "/assets/gift.png"],
    },
    {
      title: "Bronze Medal",
      caption: "Bronze Medal, Cash Prize & Gift",
      images: ["/assets/medal-bronze.png", "/assets/gift.png"],
    },
  ],
  nu: [
    {
      title: "1st PLACE (NU):",
      caption: "Special Award",
      images: ["/assets/gift.png"],
    },
    {
      title: "2nd PLACE (NU):",
      caption: "Special Award",
      images: ["/assets/gift.png"],
    },
    {
      title: "3rd PLACE (NU):",
      caption: "Special Award",
      images: ["/assets/gift.png"],
    },
  ],
  teens: [
    {
      title: "1st PLACE (TEENS):",
      caption: "Special Award (All Members <= 18)",
      images: ["/assets/gift.png"],
    },
    {
      title: "2nd PLACE (TEENS):",
      caption: "Special Award (All Members <= 18)",
      images: ["/assets/gift.png"],
    },
  ],
  first: [
    {
      title: "FIRST TO SOLVE:",
      caption: "One Certificate per Problem",
      images: ["/assets/certificate.png"],
    },
  ],
} as const;

export const ABOUT_GALLERY_BY_YEAR: Record<AboutGalleryYear, readonly string[]> = {
  "2025": [
    "/assets/about-gallery/2025/1.webp",
    "/assets/about-gallery/2025/2.webp",
    "/assets/about-gallery/2025/3.webp",
    "/assets/about-gallery/2025/4.webp",
    "/assets/about-gallery/2025/5.webp",
    "/assets/about-gallery/2025/6.webp",
    "/assets/about-gallery/2025/7.webp",
    "/assets/about-gallery/2025/8.webp",
    "/assets/about-gallery/2025/9.webp",
    "/assets/about-gallery/2025/10.webp",
    "/assets/about-gallery/2025/11.webp",
  ],
  "2026": [
    "/assets/about-gallery/2026/12.webp",
    "/assets/about-gallery/2026/1.webp",
    "/assets/about-gallery/2026/2.webp",
    "/assets/about-gallery/2026/3.webp",
    "/assets/about-gallery/2026/4.webp",
    "/assets/about-gallery/2026/5.webp",
    "/assets/about-gallery/2026/6.webp",
    "/assets/about-gallery/2026/7.webp",
    "/assets/about-gallery/2026/8.webp",
    "/assets/about-gallery/2026/9.webp",
    "/assets/about-gallery/2026/10.webp",
    "/assets/about-gallery/2026/11.webp",
    "/assets/about-gallery/2026/13.webp",
    "/assets/about-gallery/2026/14.webp",
    "/assets/about-gallery/2026/15.webp",
  ],
};

export const ABOUT_GALLERY = ABOUT_GALLERY_BY_YEAR["2025"];

export interface SponsorItem {
  src: string;
  alt: string;
}

export const SPONSORS: readonly SponsorItem[] = [
  { src: "/assets/sponsors/qnb-bebasata.png", alt: "QNB bebasata" },
  { src: "/assets/sponsors/hayat.png", alt: "Hayat" },
  { src: "/assets/sponsors/iecc-nucpa-partner.png", alt: "IECC NUCPA Partner" },
  { src: "/assets/sponsors/infinity-code.png", alt: "Infinity Code" },
  { src: "/assets/sponsors/kimit-academy.png", alt: "Kimit Academy" },
  { src: "/assets/sponsors/lapboost.png", alt: "Lapboost" },
  { src: "/assets/sponsors/manara.png", alt: "Manara" },
  { src: "/assets/sponsors/oat-choco.png", alt: "Oat Choco" },
  { src: "/assets/sponsors/yes.png", alt: "YES!" },
];
