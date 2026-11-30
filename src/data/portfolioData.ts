export interface ProjectMediaItem {
  src: string;
  alt: string;
  caption?: string;
  mediaType?: 'image' | 'video';
  poster?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  year: string;
  category: string;
  summary: string;
  deliverables: string[];
  outcome: string;
  image: string;
  imageAlt: string;
  imageScaleClass?: string;
  imageFit?: 'cover' | 'contain';
  imageSurface?: 'dark' | 'paper';
  gallery?: ProjectMediaItem[];
  exif?: {
    camera: string;
    lens: string;
    settings: string;
    location: string;
  };
}

export interface SkillDoor {
  slug: string;
  route: string;
  number: string;
  title: string;
  navLabel: string;
  shortRole: string;
  doorPreviewTag: string;
  headline: string;
  lead: string;
  capabilities: string[];
  image: string;
  imageAlt: string;
  imageScaleClass?: string;
  projects: ProjectItem[];
}

export interface StoryEntry {
  id: string;
  yearMarker: string;
  dateRange: string;
  role: string;
  company: string;
  location: string;
  bullets: [string, string];
}

export const PROFILE = {
  name: 'Tafhimul Islam Tahabi',
  shortName: 'Tafhimul Islam Tahabi',
  email: 'tafhimul6789@gmail.com',
  phone: '+880 1849-126678',
  phoneHref: 'tel:+8801849126678',
  linkedin: 'https://www.linkedin.com/in/tafhimul-islam-tahabi-aa038b357',
  linkedinLabel: 'LinkedIn',
  availability: 'Open to internships & freelance',
  locationNote: 'Dhaka, Bangladesh · Remote worldwide',
  timezoneLabel: 'Local time',
  portraitImage: '/src/assets/images/regenerated_image_1795444075717.jpg',
  portraitAlt:
    'Portrait of Tafhimul Islam Tahabi in a white dress shirt and black tie in front of red-brick campus architecture',
  rotatingRoles: [
    'graphic designer',
    'video editor',
    'applied math student',
  ],
  abilityCard: {
    edition: 'University of Dhaka',
    yearsActive: 'BSc · 2025–29',
    focus: 'Design · Video · Systems',
    frontDisciplines: [
      { label: 'Graphic Design', detail: 'Illustrator, Photoshop, Affinity' },
      { label: 'Video & Visual Media', detail: 'DaVinci Resolve, Promo Reels, Cuts' },
      { label: 'Math & Linux Systems', detail: 'Ubuntu 26.04, Self-Hosting, AutoMod' },
    ],
    backHeadline: 'Bridging analytical logic and visual storytelling.',
    backBio:
      'Applied Mathematics undergraduate at the University of Dhaka translating abstract technical and mathematical ideas into crisp graphic identities, technical systems, and edited digital media.',
    backStack: [
      'Adobe Illustrator & Photoshop',
      'Affinity & Canva Production',
      'DaVinci Resolve Studio & Video Editing',
      'Applied Math & Linux Server Ops',
    ],
    backFooter: 'Dhaka, Bangladesh · Logic × Creativity',
  },
} as const;

export const SKILL_DOORS: SkillDoor[] = [
  {
    slug: 'graphic-designer',
    route: '/graphic-designer',
    number: '01',
    title: 'Graphic Designer',
    navLabel: 'Graphic Design',
    shortRole: 'Brand, Posters & Role Cards',
    doorPreviewTag: 'AMPS Posters · Nobin Boron · Card Series',
    headline:
      'Translating technical, mathematical, and campus event concepts into expressive posters, stage banners, and member spotlight cards.',
    lead: 'End-to-end visual asset creation for student societies and departmental events—including recruitment campaigns, bilingual event collateral, and role spotlight cards built with Illustrator, Affinity, Photoshop, and Canva.',
    capabilities: [
      'Recruitment Campaigns & Print Posters',
      'Member Role Spotlight Card Posters',
      'Departmental Event Posters & Banners',
      'Halftone Textures & Portrait Cutouts',
      'Social Media Collateral & Typography',
    ],
    image: '/assets/works/amps-poster-torn.jpg',
    imageAlt:
      'JOIN AMPS NOW torn-paper and code recruitment poster designed for Applied Mathematics Programming Society',
    projects: [
      {
        id: 'amps-recruitment-posters',
        title: 'AMPS 2026 Recruitment Posters',
        client: 'Applied Mathematics Programming Society (DU)',
        year: '2026',
        category: 'Event Posters & Recruitment Campaign',
        summary:
          'Designed three distinct 4800×7200 recruitment poster concepts inviting DU students to join AMPS across coder (Hunters), creative (Bards), and builder (Game Makers) tracks—spanning torn-paper coding motifs, a One Piece Wanted collage, and a QR grid poster.',
        deliverables: [
          'Join AMPS Now — Torn-Paper Print Poster',
          'Join the Crew — One Piece Wanted Series',
          'Join AMPS Today — QR Registration Grid',
        ],
        outcome:
          'Delivered three high-resolution (300 DPI) campaign concepts uniting programming humor, illustration remixing, and instant QR form access.',
        image: '/assets/works/amps-poster-torn.jpg',
        imageAlt:
          'Join AMPS Now recruitment poster featuring torn-paper collage and Python code snippet',
        imageFit: 'contain',
        imageSurface: 'dark',
        gallery: [
          {
            src: '/assets/works/amps-poster-torn.jpg',
            alt: 'Join AMPS Now recruitment poster featuring torn paper and Python code snippet',
            caption: '01 · Join AMPS Now (Torn-Paper & Code Collage)',
          },
          {
            src: '/assets/works/amps-poster-crew.jpg',
            alt: 'Join the Crew One Piece Wanted recruitment poster for Hunters, Bards, and Game Makers',
            caption: '02 · Join the Crew (Wanted Role Poster)',
          },
          {
            src: '/assets/works/amps-poster-grid.jpg',
            alt: 'Join AMPS Today QR registration grid poster',
            caption: '03 · Join AMPS Today (Grid & QR Registration)',
          },
        ],
      },
      {
        id: 'nobin-boron-2026',
        title: "Freshers' Reception 2026 (নবীনবরণ ২০২৬)",
        client: 'Department of Applied Mathematics (DU)',
        year: '2026',
        category: 'Event Identity & Print Collateral',
        summary:
          "Designed the bilingual poster and banner campaign for the Department of Applied Mathematics Freshers' Reception (February 2, 2026 at Rezaur Rahman Auditorium)—spanning an ornate dark mandala poster, a geometric compass stage banner, and an English Moment Generating Function edition.",
        deliverables: [
          'Dark Mandala Bengali Event Poster',
          'Compass & Integral Stage Banner',
          'English MGF Invitation Poster',
        ],
        outcome:
          'Delivered four distinct bilingual print and digital concepts tailored for Rezaur Rahman Auditorium.',
        image: '/assets/works/nobin-boron-dark.jpg',
        imageAlt:
          'Dark ornate bird-and-mandala Bengali poster for Department of Applied Mathematics Nobin Boron 2026',
        imageFit: 'contain',
        imageSurface: 'dark',
        gallery: [
          {
            src: '/assets/works/nobin-boron-dark.jpg',
            alt: 'Dark bird-and-mandala Bengali Freshers Reception poster',
            caption: '01 · Dark Mandala Edition (Bengali)',
          },
          {
            src: '/assets/works/nobin-boron-banner.jpg',
            alt: 'Parchment geometric stage banner with compasses and integral motifs',
            caption: '02 · Stage & Print Banner (Compass Motif)',
          },
          {
            src: '/assets/works/nobin-boron-english.jpg',
            alt: 'English Freshers Reception 2026 Moment Generating Function poster',
            caption: '03 · English Edition (MGF Theme)',
          },
          {
            src: '/assets/works/nobin-boron-classic.jpg',
            alt: 'Festive Bengali Freshers Reception poster variation',
            caption: '04 · Festive Edition (Bengali)',
          },
        ],
      },
      {
        id: 'amps-member-cards',
        title: 'AMPS Role Card Posters (BARD & HUNTER)',
        client: 'Applied Mathematics Programming Society (DU)',
        year: '2026',
        category: 'Member Spotlight Card Series',
        summary:
          'Designed a one-of-a-kind vertical role spotlight card series for AMPS tracks—featuring BARD (Tafhimul Islam Tahabi) in crimson halftone waves and HUNTER (Abid Hossain) in forest emerald—combining monumental vertical display type, track iconography, and masked portraiture.',
        deliverables: [
          'BARD Spotlight Card Poster (5.png)',
          'HUNTER Spotlight Card Poster (12.png)',
          'Portrait Cutouts & Vertical Role Lockup',
        ],
        outcome:
          'Delivered a cohesive collectible poster card series highlighting members across AMPS creative and coding tracks.',
        image: '/assets/works/amps-card-bard.jpg',
        imageAlt:
          'Crimson AMPS BARD spotlight card poster featuring Tafhimul Islam Tahabi',
        imageFit: 'contain',
        imageSurface: 'dark',
        gallery: [
          {
            src: '/assets/works/amps-card-bard.jpg',
            alt: 'Crimson AMPS BARD spotlight card poster featuring Tafhimul Islam Tahabi',
            caption: '01 · BARD Card — Tafhimul Islam Tahabi',
          },
          {
            src: '/assets/works/amps-card-hunter.jpg',
            alt: 'Emerald AMPS HUNTER spotlight card poster featuring Abid Hossain',
            caption: '02 · HUNTER Card — Abid Hossain',
          },
        ],
      },
    ],
  },
  {
    slug: 'video-editor',
    route: '/video-editor',
    number: '02',
    title: 'Video Editor',
    navLabel: 'Video Editing',
    shortRole: 'Digital Media & Visual Storytelling',
    doorPreviewTag: 'DaVinci Resolve · Reels · Pacing',
    headline:
      'Turning raw clips, rhythm cues, and collage motion into sharp edits that hold attention.',
    lead: 'End-to-end video editing in DaVinci Resolve Studio for University of Dhaka event campaigns and vertical short-form storytelling—uniting beat-synced cuts, sound pacing, and visual collage reveals.',
    capabilities: [
      'DaVinci Resolve Studio Editing',
      'Beat-Synced Event & Promo Reels',
      'Vertical UI & Narrative Pacing',
      'Cutout Collage & Reveal Animation',
      'Audio Rhythm & Web/Social Delivery',
    ],
    image: '/assets/works/nobin-reel-door.jpg',
    imageAlt:
      'Applied Mathematics student standing inside the red-and-gold নবীন বরণ puppet booth from the Freshers’ Reception promo reel',
    projects: [
      {
        id: 'nobin-boron-promo-reel',
        title: "Freshers' Reception 2026 (নবীনবরণ ২০২৬) Reel",
        client: 'Dept. of Applied Mathematics (DU)',
        year: '2026',
        category: 'Event Promo & DaVinci Resolve Edit',
        summary:
          "Edited a high-energy 24 fps promotional reel in DaVinci Resolve Studio for the Department of Applied Mathematics Freshers' Reception (২ রা ফেব্রুয়ারি, ২০২৬)—cutting rapid puppet-booth batchmate entrances tightly to synth-pop percussion before landing on an animated radial starburst group collage.",
        deliverables: [
          'DaVinci Resolve Studio Edit (24 fps)',
          'Beat-Synced Puppet-Booth Sequence',
          'Animated Starburst Collage Finale',
        ],
        outcome:
          'Unified event video promotion with the নবীনবরণ ২০২৬ print banners and spotlighted the incoming Applied Mathematics cohort.',
        image: '/assets/works/nobin-reel-cover.jpg',
        imageAlt:
          'Starburst cohort collage frame titled নবীনবরণ ২০২৬ · ফলিত গণিত বিভাগ from the Freshers’ Reception promo reel',
        gallery: [
          {
            src: '/assets/works/nobin-boron-reel.mp4',
            alt: "Full 14-second beat-synced promo reel for নবীনবরণ ২০২৬ ending in the Applied Mathematics cohort collage",
            caption: '01 · Full Promo Reel (Video · 0:14)',
            mediaType: 'video',
            poster: '/assets/works/nobin-reel-cover.jpg',
          },
          {
            src: '/assets/works/nobin-reel-door.jpg',
            alt: 'Puppet-booth character frame from the নবীন বরণ promo shoot',
            caption: '02 · Puppet-Booth Sequence Frame',
            mediaType: 'image',
          },
        ],
      },
      {
        id: 'freshers-farewell-ui-reel',
        title: '“We Won’t Be Freshers Anymore” — Narrative Edit',
        client: 'DU Applied Mathematics Batch Storytelling',
        year: '2026',
        category: 'Vertical UI & Pacing Storytelling',
        summary:
          'Crafted a 60 fps vertical dark-mode short capturing the late-night (3:06 AM) realization “We won’t be freshers anymore”—building anticipation through monochrome lock-screen framing, sound-cued notifications, and deliberate typing-bubble timing.',
        deliverables: [
          '60 fps Vertical Narrative Cut',
          'Sound-Cued Notification & Keystroke Pacing',
          'Dark-Mode Screenplay Timing',
        ],
        outcome:
          'Delivered a relatable milestone reel marking the batch’s transition beyond freshman year.',
        image: '/assets/works/freshers-reel-cover.jpg',
        imageAlt:
          'Dark-mode messaging dialogue frame reading “Bro did you realize — We won’t be freshers anymore”',
        gallery: [
          {
            src: '/assets/works/freshers-chat-reel.mp4',
            alt: 'Full 42-second vertical UI narrative edit “We won’t be freshers anymore”',
            caption: '01 · Full Vertical Edit (Video · 0:42)',
            mediaType: 'video',
            poster: '/assets/works/freshers-reel-cover.jpg',
          },
        ],
      },
    ],
  },
  {
    slug: 'linux-systems',
    route: '/linux-systems',
    number: '03',
    title: 'Linux & Systems',
    navLabel: 'Linux & Systems',
    shortRole: 'Servers & Community Operations',
    doorPreviewTag: 'Ubuntu 26.04 · AdGuard · Jellyfin',
    headline:
      'Self-hosted Ubuntu infrastructure, network DNS control, and high-traffic community operations.',
    lead: 'Hands-on Linux administration—repurposing an old Lenovo laptop with Ubuntu 26.04 to run AdGuard Home DNS blocking, automated Jellyfin media delivery, and game hosting—alongside moderating a 500,000+ member community.',
    capabilities: [
      'Ubuntu 26.04 Server & Hardware Repurposing',
      'AdGuard Home (Router-Level DNS Blocking)',
      'Self-Hosted Jellyfin & Download Automation',
      'Minecraft Server Hosting & 6 GB RAM Tuning',
      'AutoMod, Bot Pipelines, Webhooks & Roles',
    ],
    image: '/assets/works/linux-ubuntu-adguard.jpg',
    imageAlt:
      'Repurposed dark Lenovo-style laptop wired via Ethernet to a router displaying DNS telemetry',
    projects: [
      {
        id: 'ubuntu-26-home-server-adguard',
        title: 'Ubuntu 26.04 Home Server & AdGuard DNS',
        client: 'Personal Home Lab (Repurposed Lenovo Laptop)',
        year: '2026',
        category: 'Ubuntu Server & Network-Wide DNS',
        summary:
          'Turned an idle Lenovo laptop (Intel Core i5-5200U, 6 GB RAM, AMD RM350, 256 GB SATA SSD) into a dedicated Ubuntu 26.04 home server and deployed AdGuard Home at the router DNS level to filter ads across the local network.',
        deliverables: [
          'Ubuntu 26.04 LTS Server Setup',
          'AdGuard Home Router DNS Blocking',
          'i5-5200U · 6 GB RAM · AMD RM350 · 256 GB SATA SSD',
        ],
        outcome:
          'Gave dormant hardware a continuous production role while blocking nearly all network ads at the DNS layer.',
        image: '/assets/works/linux-ubuntu-adguard.jpg',
        imageAlt:
          'Repurposed dark laptop connected by braided Ethernet cable to a home router displaying AdGuard DNS telemetry',
        gallery: [
          {
            src: '/assets/works/ubuntu-server-tour.mp4',
            alt: 'Live walkthrough video of the Ubuntu 26.04 Lenovo laptop running Homarr (10 Docker containers) and Jellyfin',
            caption: '01 · Live Ubuntu Home Lab & Dashboard Tour (Video)',
            mediaType: 'video',
            poster: '/assets/works/linux-ubuntu-adguard.jpg',
          },
          {
            src: '/assets/works/linux-ubuntu-adguard.jpg',
            alt: 'Repurposed dark laptop connected by braided Ethernet cable to a home router displaying AdGuard DNS telemetry',
            caption: '02 · Hardware & AdGuard DNS Visual',
            mediaType: 'image',
          },
        ],
      },
      {
        id: 'jellyfin-automated-media-server',
        title: 'Self-Hosted Jellyfin & Automated Pipeline',
        client: 'Personal Media Infrastructure',
        year: '2026',
        category: 'Media Server & Download Automation',
        summary:
          'Deployed a self-hosted Jellyfin media server on Ubuntu 26.04 paired with an automated download workflow that fetches requested movies and series via TorrentBD and feeds them straight into the personal streaming library.',
        deliverables: [
          'Jellyfin Self-Hosted Streaming',
          'Automated TorrentBD Fetch Workflow',
          'Library Organization & Indexing',
        ],
        outcome:
          'Replaced manual downloads with an end-to-end automated watchlist-to-screen streaming setup across household devices.',
        image: '/assets/works/linux-jellyfin-pipeline.jpg',
        imageAlt:
          'Minimal dark media library interface beside an external SATA SSD drive',
      },
      {
        id: 'du-applied-math-minecraft-server',
        title: 'DU Applied Math Minecraft Server',
        client: 'Dept. of Applied Mathematics Peers',
        year: '2026',
        category: 'Multiplayer Hosting & Resource Tuning',
        summary:
          'Hosted a persistent multiplayer Minecraft server on the same Ubuntu 26.04 Lenovo host—tuning memory allocation alongside background services inside a 6 GB RAM budget—open for University of Dhaka Applied Math students (DM to join).',
        deliverables: [
          'Minecraft Server Deployment',
          '6 GB Multi-Service RAM Budgeting',
          'Always-On Ubuntu Service Management',
        ],
        outcome:
          'Delivered a shared campus game world running concurrently with DNS filtering and media automation on legacy laptop hardware.',
        image: '/assets/works/linux-minecraft-server.jpg',
        imageAlt:
          'Voxel mountain shelter on main display alongside Ubuntu Server resource monitor on laptop',
      },
      {
        id: 'community-safety-500k',
        title: '500K+ Community Ops, AutoMod & Webhooks',
        client: 'Official Gaming & Esports Creator Community',
        year: '2021',
        category: 'Automation, Moderation & Role Systems',
        summary:
          'Safeguarded an official gaming creator community exceeding 500,000 registered members during peak livestreams while configuring AutoMod rulesets, moderation bots, tiered role hierarchies, and webhook alert pipelines.',
        deliverables: [
          'Real-Time Live & Anti-Raid Defense',
          'AutoMod Rules & Webhook Pipelines',
          'Tiered Role Matrix & Appeals',
        ],
        outcome:
          'Maintained a safe, low-spam environment at 500K+ scale and accelerated moderation response workflows across a distributed team.',
        image: '/assets/works/linux-community-automod.jpg',
        imageAlt:
          'Ultrawide dark workstation displaying role shields, AutoMod node graph, and webhook telemetry',
      },
    ],
  },
  {
    slug: 'applied-math',
    route: '/applied-math',
    number: '04',
    title: 'Applied Math',
    navLabel: 'Applied Math',
    shortRole: 'Quantitative & Analytical Foundation',
    doorPreviewTag: 'University of Dhaka · Modeling · Logic',
    headline:
      'Rigorous applied mathematics and computational thinking powering structured creative execution.',
    lead: 'Undergraduate BSc candidate in Applied Mathematics at the University of Dhaka (2025–2029), uniting quantitative modeling and methodical problem-solving with visual craft.',
    capabilities: [
      'Applied Mathematics (BSc, Univ. of Dhaka)',
      'Quantitative Modeling & Analysis',
      'Computational Thinking',
      'Structured Technical Communication',
      'Cross-Disciplinary Logic & Design',
    ],
    image: '/assets/works/math-quantitative-modeling.jpg',
    imageAlt:
      'Dark studio monitor displaying a 3D mathematical saddle surface plot alongside a mechanical drafting compass and grid notebook',
    projects: [
      {
        id: 'du-applied-math-modeling',
        title: 'Quantitative Modeling & Analysis',
        client: 'University of Dhaka — BSc Applied Mathematics',
        year: '2026',
        category: 'Academic & Analytical Practice',
        summary:
          'Coursework and independent practice translating real-world phenomena into structured mathematical models, computational formulations, and clear step-by-step solutions.',
        deliverables: [
          'Quantitative Model Formulations',
          'Analytical Problem Decomposition',
          'Computational Study Notes',
        ],
        outcome:
          'Builds the methodical, detail-oriented mindset carried into every design and technical project.',
        image: '/assets/works/math-quantitative-modeling.jpg',
        imageAlt:
          'Studio monitor rendering a 3D differential surface mesh beside a drafting compass and curve notebook',
      },
      {
        id: 'amps-concept-translation',
        title: 'Visualizing Math & Programming Concepts',
        client: 'Applied Mathematics Programming Society',
        year: '2026',
        category: 'Technical-to-Visual Bridge',
        summary:
          'Collaborating with fellow Applied Mathematics students to turn abstract algorithms, seminars, and contest briefs into approachable visual identities and campaign materials.',
        deliverables: [
          'Concept Diagrams & Graphics',
          'Contest & Seminar Visuals',
          'Accessible Technical Copy & Art',
        ],
        outcome:
          'Made complex departmental topics clear and visually compelling for the broader student body.',
        image: '/assets/works/math-concept-translation.jpg',
        imageAlt:
          'Pen-display tablet showing a geometric algorithmic graph and vector construction grid beside sculpted polyhedra',
      },
      {
        id: 'acc-science-foundation',
        title: 'Analytical Foundations in Science',
        client: 'Adamjee Cantonment College',
        year: '2024',
        category: 'Higher Secondary — Science',
        summary:
          'Completed higher secondary science education (2022–2024) while cultivating parallel self-taught fluency in Adobe Illustrator, Photoshop, and digital media creation.',
        deliverables: [
          'Higher Secondary Science Curriculum',
          'Self-Directed Design Portfolio Foundations',
          'Quantitative & Visual Discipline',
        ],
        outcome:
          'Established the dual track of rigorous analytical study and hands-on visual design.',
        image: '/assets/works/math-science-foundation.jpg',
        imageAlt:
          'Optical prism, brushed vernier caliper, and matte orbital gyroscope on geometric millimeter paper',
      },
    ],
  },
];

export const STORY_TIMELINE: StoryEntry[] = [
  {
    id: 'amps-graphic-designer',
    yearMarker: '2026',
    dateRange: 'Mar 2026 – Present',
    role: 'Graphic Designer',
    company: 'Applied Mathematics Programming Society',
    location: 'University of Dhaka',
    bullets: [
      'Design promotional, branding, and event collateral—including digital banners, social media assets, posters, and print media—translating complex mathematical and programming concepts into clean visual campaigns.',
      'Collaborate with club executives and organizing teams using Affinity and Canva to maintain cohesive brand guidelines and deliver production-ready vector assets across workshops, contests, and tech seminars.',
    ],
  },
  {
    id: 'university-of-dhaka',
    yearMarker: '2025',
    dateRange: 'May 2025 – May 2029',
    role: 'BSc in Applied Mathematics',
    company: 'University of Dhaka',
    location: 'Dhaka, Bangladesh',
    bullets: [
      'Building an analytical foundation in applied mathematics, quantitative modeling, and computational thinking alongside continuous hands-on creative learning.',
      'Exploring visual design, Linux server administration, and video editing at the intersection of logic and visual storytelling.',
    ],
  },
  {
    id: 'adamjee-cantonment-college',
    yearMarker: '2024',
    dateRange: '2022 – 2024',
    role: 'Higher Secondary — Science',
    company: 'Adamjee Cantonment College',
    location: 'Dhaka, Bangladesh',
    bullets: [
      'Completed higher secondary studies in Science, strengthening methodical problem-solving, quantitative reasoning, and detail-oriented habits.',
      'Developed end-to-end digital asset creation skills across Adobe Illustrator, Photoshop, and video editing suites for campaigns and creative projects.',
    ],
  },
  {
    id: 'gaming-creator-community',
    yearMarker: '2021',
    dateRange: 'Mar 2019 – Oct 2021',
    role: 'Community Moderator & Operations',
    company: 'Digital Creator Community — Gaming & Esports',
    location: '500,000+ Members · Remote',
    bullets: [
      'Moderated and safeguarded an official gaming creator community of 500,000+ registered members, coordinating real-time channel moderation during high-traffic livestreams to mitigate spam, phishing links, and automated raids.',
      'Managed bot configurations, role hierarchies, and automated filtering workflows (AutoMod & webhooks) alongside a distributed team to resolve user conflicts and ban/mute appeals.',
    ],
  },
];

export const CONTACT_NEED_OPTIONS = [
  {
    id: 'graphic-design',
    label: 'Graphic & brand design',
    detail: 'Event posters, social banners, vector assets, and print or club collateral.',
  },
  {
    id: 'video-editing',
    label: 'Video editing & digital media',
    detail: 'Campaign promos, event teasers, creator reels, and highlight cuts.',
  },
  {
    id: 'linux-community',
    label: 'Linux server & community ops',
    detail: 'Linux setup, bot configuration, AutoMod, webhooks, and server workflows.',
  },
  {
    id: 'internship',
    label: 'Internship or collaboration',
    detail: 'Opportunities at the intersection of applied math, logic, and visual design.',
  },
  {
    id: 'question',
    label: 'Networking or general question',
    detail: 'Connect on LinkedIn, discuss a project idea, or just say hello.',
  },
] as const;

export const TIMELINE_BUDGET_OPTIONS = [
  'Flexible / Exploring',
  'Within 2 weeks',
  '1 – 3 months',
  'Internship / Ongoing',
] as const;

export function getSkillBySlug(slug: string): SkillDoor | undefined {
  return SKILL_DOORS.find((door) => door.slug === slug);
}
