export type TeamYear = "2025" | "2026";
export type TeamYearFilter = "all" | TeamYear;

export interface PersonProfile {
  id: string;
  name: string;
  image?: string;
  linkedin?: string;
}

export interface TeamRoleEntry {
  personId: string;
  role: string;
  years: readonly TeamYear[];
  /** Optional year-specific role overrides when filtering by a single year */
  roleByYear?: Partial<Record<TeamYear, string>>;
  /** Founder flag: renders alone as a dedicated solo showcase slide */
  isFounder?: boolean;
  /** Explicit solo-slide override */
  solo?: boolean;
}

export interface TeamSubcommittee {
  id: string;
  title: string;
  members: readonly TeamRoleEntry[];
}

export interface TeamDivision {
  id: string;
  title: string;
  accent: "red" | "teal";
  subcommittees: readonly TeamSubcommittee[];
}

export const TEAM_PROFILES: Record<string, PersonProfile> = {
  "doaa-mahdy": {
    id: "doaa-mahdy",
    name: "Doaa Mahdy",
    image: "/assets/team/doaa-mahdy.webp",
    linkedin: "https://www.linkedin.com/in/doaa-agha/",
  },
  "zaynab-essam": {
    id: "zaynab-essam",
    name: "Zaynab Essam",
    image: "/assets/team/zaynab-essam.webp",
    linkedin: "https://www.linkedin.com/in/zaynab-essam-a264a9221/",
  },
  "mosaab-gamal": {
    id: "mosaab-gamal",
    name: "Mosaab Gamal",
    image: "/assets/team/mosaab-gamal.webp",
    linkedin: "https://www.linkedin.com/in/mosaabgka/",
  },
  "abdelrahman-elatroush": {
    id: "abdelrahman-elatroush",
    name: "Abdelrahman ElAtroush",
    image: "/assets/team/abdelrahman-elatroush.webp",
    linkedin: "https://www.linkedin.com/in/abdelrahman-elatroush-946328217/",
  },
  "mazen-ahmed": {
    id: "mazen-ahmed",
    name: "Mazen Ahmed",
    image: "/assets/team/mazen-ahmed.webp",
    linkedin: "https://www.linkedin.com/in/cs-mazen-refaei75/",
  },
  "adham-hammoda": {
    id: "adham-hammoda",
    name: "Adham Hammoda",
    image: "/assets/team/adham-hammoda.webp",
    linkedin: "https://www.linkedin.com/in/adham-hammoda-7108b4125/",
  },
  "ahmed-ashraf": {
    id: "ahmed-ashraf",
    name: "Ahmed Ashraf",
    image: "/assets/team/ahmed-ashraf.webp",
    linkedin: "https://www.linkedin.com/in/ahmed-ashraf-09795025b/",
  },
  "abdelrahman-saleh": {
    id: "abdelrahman-saleh",
    name: "Abdelrahman Saleh",
    image: "/assets/team/abdelrahman-saleh.webp",
    linkedin: "https://www.linkedin.com/in/aabdoo23/",
  },
  "ahmed-hassouna": {
    id: "ahmed-hassouna",
    name: "Ahmed Hassouna",
    image: "/assets/team/ahmed-hassouna.webp",
    linkedin: "https://www.linkedin.com/in/hassouna/",
  },
  "yousef-abdelwahab": {
    id: "yousef-abdelwahab",
    name: "Yousef Abdelwahab",
    image: "/assets/team/yousef-abdelwahab.webp",
    linkedin: "https://www.linkedin.com/in/yousef-abdelwahab/",
  },
  "eyad-ahmed": {
    id: "eyad-ahmed",
    name: "Eyad Ahmed",
    image: "/assets/team/eyad-ahmed.webp",
    linkedin: "https://www.linkedin.com/in/eyad-ahmed-abdelkareem/",
  },
  "habiba-hisham": {
    id: "habiba-hisham",
    name: "Habiba Hisham",
    image: "/assets/team/habiba-hisham.webp",
    linkedin: "https://www.linkedin.com/in/habiba-hisham-mohamed/",
  },
  "mohanad-ashraf": {
    id: "mohanad-ashraf",
    name: "Mohanad Ashraf",
    image: "/assets/team/mohanad-ashraf.webp",
    linkedin: "https://www.linkedin.com/in/mohanad-ashraf-06090a25b/",
  },
  "omar-el-hossiny": {
    id: "omar-el-hossiny",
    name: "Omar El-hossiny",
    image: "/assets/team/omar-el-hossiny.webp",
    linkedin: "https://www.linkedin.com/in/omar-elhossiny/",
  },
  "farida-hazem": {
    id: "farida-hazem",
    name: "Farida Hazem",
    image: "/assets/team/farida-hazem.webp",
    linkedin: "https://www.linkedin.com/in/faridanasrat/",
  },
  "abdelrahman": {
    id: "abdelrahman",
    name: "AbdelRahman",
    image: "/assets/team/abdelrahman.webp",
    linkedin: "https://www.linkedin.com/in/abdelrahman-ahmed-fouad/",
  },
  "ali-hany": {
    id: "ali-hany",
    name: "Ali Hany",
    image: "/assets/team/ali-hany.webp",
    linkedin: "https://www.linkedin.com/in/ali-hany-2a6455319/",
  },
  "mohamed-el-saadany": {
    id: "mohamed-el-saadany",
    name: "Mohamed El-Saadany",
    image: "/assets/team/mohamed-el-saadany.webp",
    linkedin: "https://www.linkedin.com/in/mohamed-goma/",
  },
  "jannah-ashraf": {
    id: "jannah-ashraf",
    name: "Jannah Ashraf",
    linkedin: "https://www.linkedin.com/in/jannahashraf9/",
  },
  "ahmed-hany": {
    id: "ahmed-hany",
    name: "Ahmed Hany",
    image: "/assets/team/ahmed-hany.webp",
    linkedin: "https://www.linkedin.com/in/ahmed-hany25/",
  },
  "abdelrahman-el-sisi": {
    id: "abdelrahman-el-sisi",
    name: "Abdelrahman El-Sisi",
    image: "/assets/team/abdelrahman-el-sisi.webp",
  },
  "malak-shams": {
    id: "malak-shams",
    name: "Malak Shams",
    image: "/assets/team/malak-shams.webp",
    linkedin: "https://www.linkedin.com/in/malak-shams-373a6329b/",
  },
  "maryam-amr": {
    id: "maryam-amr",
    name: "Maryam Amr",
    image: "/assets/team/maryam-amr.webp",
    linkedin: "https://www.linkedin.com/in/maryam-amr-mohammad/",
  },
  "noran-elhalwagui": {
    id: "noran-elhalwagui",
    name: "Noran ElHalwagui",
    image: "/assets/team/noran-elhalwagui.webp",
    linkedin: "https://www.linkedin.com/in/noran-elhalwagi-47a186297/",
  },
  "dai-mohamed": {
    id: "dai-mohamed",
    name: "Dai Mohamed",
    image: "/assets/team/dai-mohamed.webp",
    linkedin: "https://www.linkedin.com/in/dai-mohamed-habeb/",
  },
  "farida-ashraf": {
    id: "farida-ashraf",
    name: "Farida Ashraf",
    image: "/assets/team/farida-ashraf.webp",
    linkedin: "https://www.linkedin.com/in/farida-ashraf-0091a0301/",
  },
  "amr-nabil": {
    id: "amr-nabil",
    name: "Amr Nabil",
    linkedin: "https://www.linkedin.com/in/engineer-amr-nabil/",
  },
  "ziad-el-shazly": {
    id: "ziad-el-shazly",
    name: "Ziad El-Shazly",
    image: "/assets/team/ziad-el-shazly.webp",
    linkedin: "https://www.linkedin.com/in/ziad-elshazly/",
  },
  "moaaz-el-shiekh": {
    id: "moaaz-el-shiekh",
    name: "Moaaz El-Shiekh",
    linkedin: "https://www.linkedin.com/in/moaz-elshiekh-485866293/",
  },
  "mohamed-medhat": {
    id: "mohamed-medhat",
    name: "Mohamed Medhat",
    image: "/assets/team/mohamed-medhat.webp",
    linkedin: "https://www.linkedin.com/in/mohamed-medhat-8b11a131b/",
  },
  "karim-ahmed": {
    id: "karim-ahmed",
    name: "Karim Ahmed",
    image: "/assets/team/karim-ahmed.webp",
  },
};

export const FOUNDER: TeamRoleEntry = {
  personId: "doaa-mahdy",
  role: "Founder of NUCPA",
  years: ["2025", "2026"],
  isFounder: true,
  solo: true,
};

export const COMMUNITY_LEADERS: readonly TeamRoleEntry[] = [
  {
    personId: "mosaab-gamal",
    role: "ICPC NU Community President (Fall 2026)",
    years: ["2026"],
  },
  {
    personId: "abdelrahman-elatroush",
    role: "ICPC NU Community President (Spring 2026)",
    years: ["2026"],
  },
  {
    personId: "mazen-ahmed",
    role: "ICPC NU Community Vice-President (Spring 2026)",
    years: ["2026"],
  },
  {
    personId: "zaynab-essam",
    role: "ICPC NU Community Vice-President",
    years: ["2025"],
  },
];

export const TEAM_DIVISIONS: readonly TeamDivision[] = [
  {
    id: "technical",
    title: "Technical Committees",
    accent: "teal",
    subcommittees: [
      {
        id: "problem-setting",
        title: "Problem Setting & Judging Team",
        members: [
          {
            personId: "adham-hammoda",
            role: "Problem Setter & Chief Judge",
            years: ["2025", "2026"],
          },
          {
            personId: "mosaab-gamal",
            role: "Problem Setter & Judge",
            years: ["2025", "2026"],
          },
          {
            personId: "abdelrahman-elatroush",
            role: "Problem Setter & Judge",
            years: ["2026"],
          },
          {
            personId: "ahmed-ashraf",
            role: "Problem Setter & Judge",
            years: ["2026"],
          },
        ],
      },
      {
        id: "it-cheating-control",
        title: "IT & Cheating Control Team",
        members: [
          {
            personId: "abdelrahman-saleh",
            role: "IT & Cheating Control Team Lead",
            years: ["2025", "2026"],
          },
          {
            personId: "ahmed-hassouna",
            role: "Cheating Control Supervisor",
            years: ["2025", "2026"],
          },
          {
            personId: "zaynab-essam",
            role: "Cheating Control Supervisor",
            years: ["2025"],
          },
          {
            personId: "yousef-abdelwahab",
            role: "Contest System Coordinator",
            years: ["2026"],
          },
          {
            personId: "eyad-ahmed",
            role: "Floor Lead",
            years: ["2025"],
          },
          {
            personId: "habiba-hisham",
            role: "Floor Lead",
            years: ["2026"],
          },
          {
            personId: "mohanad-ashraf",
            role: "Floor Lead",
            years: ["2026"],
          },
        ],
      },
      {
        id: "website",
        title: "Web Engineering Team",
        members: [
          {
            personId: "omar-el-hossiny",
            role: "Back-End Developer",
            years: ["2026"],
          },
          {
            personId: "farida-hazem",
            role: "Front-End Developer",
            years: ["2026"],
          },
          {
            personId: "abdelrahman",
            role: "Front-End Developer",
            years: ["2026"],
          },
        ],
      },
    ],
  },
  {
    id: "operations",
    title: "Operations & Logistics",
    accent: "red",
    subcommittees: [
      {
        id: "registration",
        title: "Registration Team",
        members: [
          {
            personId: "ali-hany",
            role: "Registration Coordinator",
            years: ["2026"],
          },
          {
            personId: "zaynab-essam",
            role: "Registration Coordinator",
            years: ["2026"],
          },
          {
            personId: "doaa-mahdy",
            role: "Registration Coordinator",
            years: ["2025"],
          },
          {
            personId: "abdelrahman-saleh",
            role: "Registration Coordinator",
            years: ["2025"],
          },
          {
            personId: "mohamed-el-saadany",
            role: "Registration Coordinator",
            years: ["2025"],
          },
        ],
      },
      {
        id: "ushers",
        title: "General Ushers & Event Support",
        members: [
          {
            personId: "jannah-ashraf",
            role: "General Ushers Lead (2025) · Floor Lead (2026)",
            years: ["2025", "2026"],
            roleByYear: {
              "2025": "General Ushers Lead",
              "2026": "Floor Lead",
            },
          },
          {
            personId: "mazen-ahmed",
            role: "Floor Lead (2025) · General Ushers Lead (2026)",
            years: ["2025", "2026"],
            roleByYear: {
              "2025": "Floor Lead",
              "2026": "General Ushers Lead",
            },
          },
          {
            personId: "ahmed-hany",
            role: "Floor Lead",
            years: ["2026"],
          },
          {
            personId: "abdelrahman-el-sisi",
            role: "Floor Lead",
            years: ["2025"],
          },
        ],
      },
      {
        id: "balloons",
        title: "Balloons Team",
        members: [
          {
            personId: "farida-hazem",
            role: "Balloons Team Lead",
            years: ["2025", "2026"],
          },
          {
            personId: "abdelrahman-saleh",
            role: "Balloons System Developer",
            years: ["2025", "2026"],
          },
          {
            personId: "malak-shams",
            role: "Floor Lead",
            years: ["2026"],
          },
          {
            personId: "maryam-amr",
            role: "Volunteer (2025) · Floor Lead (2026)",
            years: ["2025", "2026"],
            roleByYear: {
              "2025": "Volunteer",
              "2026": "Floor Lead",
            },
          },
        ],
      },
    ],
  },
  {
    id: "media-pr",
    title: "Media, Marketing & PR",
    accent: "teal",
    subcommittees: [
      {
        id: "media-marketing",
        title: "Media & Marketing",
        members: [
          {
            personId: "noran-elhalwagui",
            role: "Media & Marketing Co-Lead",
            years: ["2026"],
          },
          {
            personId: "dai-mohamed",
            role: "Media & Marketing Co-Lead",
            years: ["2026"],
          },
          {
            personId: "farida-ashraf",
            role: "Event Photographer",
            years: ["2025", "2026"],
          },
          {
            personId: "amr-nabil",
            role: "Media Leader",
            years: ["2025"],
          },
          {
            personId: "doaa-mahdy",
            role: "Marketing Supervisor",
            years: ["2025"],
          },
          {
            personId: "malak-shams",
            role: "Marketing Coordinator",
            years: ["2025"],
          },
          {
            personId: "ziad-el-shazly",
            role: "Marketing Coordinator",
            years: ["2025"],
          },
        ],
      },
      {
        id: "pr",
        title: "Public Relations (PR) Team",
        members: [
          {
            personId: "doaa-mahdy",
            role: "Public Relations Lead",
            years: ["2026"],
          },
          {
            personId: "moaaz-el-shiekh",
            role: "Public Relations Supervisor",
            years: ["2025"],
          },
          {
            personId: "mohamed-medhat",
            role: "Public Relations Head",
            years: ["2025"],
          },
          {
            personId: "karim-ahmed",
            role: "Public Relations Vice-Head",
            years: ["2025"],
          },
        ],
      },
    ],
  },
];

export function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
