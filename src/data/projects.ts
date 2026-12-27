export interface Project {
  id: string;
  title: string;
  category: string;
  format: "long" | "short";
  youtubeId?: string;
  embedUrl?: string;
  originalUrl?: string;
  poster: string;
  aspectRatio?: "16:9" | "9:16";
  featured: boolean;
  displayOrder: number;
  description: string;
  tags: string[];
  stickers?: string[];
  duration?: string;
  editorCredits?: string;
  toolsUsed?: string[];
  collection?: "google" | "ai";
}

const drivePreview = (id: string) =>
  `https://drive.google.com/file/d/${id}/preview`;
const driveOriginal = (id: string) =>
  `https://drive.google.com/file/d/${id}/view`;
const youtubePoster = (id: string) =>
  `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
const drivePoster = (id: string) =>
  `https://lh3.googleusercontent.com/d/${id}=w1000`;

const featuredProjects: Project[] = [
  {
    id: "november-placement-intro",
    title: "November Placement Video Intro",
    category: "Short-Form / Career & Education",
    format: "short",
    youtubeId: "MzFzaYS5Ku8",
    poster: youtubePoster("MzFzaYS5Ku8"),
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 1,
    stickers: ["01", "INTRO"],
    duration: "0:48",
    description: "Opening sequence for a video about November placements.",
    tags: ["Education", "Video Editing", "Intro"],
  },
  {
    id: "tesla-car-animation",
    title: "Tesla Car Animation",
    category: "Motion Design / Automotive Animation",
    format: "short",
    embedUrl: drivePreview("1UlTHLaQ3pKereafpAVN_bsyoZPEJ9xZa"),
    originalUrl: driveOriginal("1UlTHLaQ3pKereafpAVN_bsyoZPEJ9xZa"),
    poster: "/tesla-thumbnail-v2.png",
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 5,
    description: "An automotive motion design project exploring cinematic presentation, visual composition, dynamic movement, and rhythm-driven animation. The project focuses on creating an engaging visual experience through carefully coordinated motion and transitions.",
    tags: ["Motion Design", "Automotive", "Animation", "Rhythm"],
    stickers: ["05", "MOTION"],
  },
  {
    id: "car-race-vox-pop",
    title: "Car Race Scene | Vox Pop Style",
    category: "Creative Video Editing / Motion Design",
    format: "short",
    embedUrl: drivePreview("1DVdOq6ziF0rR5WRafMNAJFiOaDAtQ58m"),
    originalUrl: driveOriginal("1DVdOq6ziF0rR5WRafMNAJFiOaDAtQ58m"),
    poster: drivePoster("1DVdOq6ziF0rR5WRafMNAJFiOaDAtQ58m"),
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 6,
    description: "A creative editing exploration combining automotive visuals with Vox Pop-inspired storytelling, energetic pacing, graphic elements, and dynamic visual transitions.",
    tags: ["Vox Pop", "Motion", "Automotive", "Editing"],
    stickers: ["06", "CREATIVE"],
  },
  {
    id: "ganga-music-video",
    title: "Ganga Music Video",
    category: "Music Video / Creative Editing",
    format: "long",
    youtubeId: "HmfzBlOQ9pA",
    originalUrl: "https://youtu.be/HmfzBlOQ9pA",
    poster: youtubePoster("HmfzBlOQ9pA"),
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 2,
    description: "A collaborative music video editing project focused on visual storytelling, musical rhythm, cinematic sequencing, and emotional continuity. The editing brings together imagery and music to create an immersive viewing experience. Editors: Ayush Tirole & Ravinder Mrityunjay",
    editorCredits: "Ayush Tirole & Ravinder Mrityunjay",
    tags: ["Music Video", "Narrative", "Pacing", "DaVinci Resolve"],
    stickers: ["02", "MUSIC"],
  },
  {
    id: "ishan-podcast-500k",
    title: "THE BIGGEST VIDEO EDITING PODCAST | How to Become a Video Editor in 2024",
    category: "Podcast / Long-Form Video Editing",
    format: "long",
    youtubeId: "TJsAfVqJUKA",
    originalUrl: "https://youtu.be/TJsAfVqJUKA",
    poster: "https://img.youtube.com/vi/TJsAfVqJUKA/maxresdefault.jpg",
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 3,
    description: "A long-form podcast editing project centred on the video editing industry, creative careers, and professional growth. The editing approach prioritises conversational flow, visual continuity, audience engagement, and clear storytelling.",
    tags: ["Podcast", "Pacing", "Post-Production", "YouTube"],
    stickers: ["03", "PODCAST"],
  },
  {
    id: "ishan-podcast-300k",
    title: "90 Minutes on How to Get Rich (What ACTUALLY WORKS!)",
    category: "Podcast / Long-Form Video Editing",
    format: "long",
    youtubeId: "aIi4IIeSsw0",
    originalUrl: "https://youtu.be/aIi4IIeSsw0",
    poster: "https://img.youtube.com/vi/aIi4IIeSsw0/maxresdefault.jpg",
    aspectRatio: "16:9",
    featured: true,
    displayOrder: 4,
    description: "A long-form conversational video editing project focused on wealth creation, personal growth, and practical insights. The editing maintains a structured narrative, natural conversational rhythm, and consistent visual presentation throughout the extended runtime.",
    tags: ["Podcast", "Retention", "Clean Cuts", "YouTube"],
    stickers: ["04", "PODCAST"],
  },
];

const googleProjects: Project[] = [
  "1AnjJHNuTUt6SC16zE1x7kFL1Zc3sS7LK",
  "1REq_aDkFVa_o0XSr-RF6antXsMPFH2wW",
  "1vmpK90S-V5hcufRcG-f0WQ25u7tP-RxX",
].map((id, index) => ({
  id: `google-short-${index + 1}`,
  title: `Google Short-Form Edit ${String(index + 1).padStart(2, "0")}`,
  category: "Google / Short-Form Video Editing",
  format: "short",
  embedUrl: drivePreview(id),
  originalUrl: driveOriginal(id),
  poster: drivePoster(id),
  aspectRatio: "9:16",
  featured: false,
  displayOrder: 100 + index,
  description: "A short-form video editing work for Google, designed for concise storytelling, engaging visual communication, motion graphics, and platform-focused delivery.",
  tags: ["Google", "Short-Form", "Motion Graphics", "Social"],
  stickers: [`G${index + 1}`, "REEL"],
  collection: "google",
}));

const additionalShortIds = [
  "1-k4kaLR1ythVO_x7Fo21LxfLHvVTDR-2",
  "13CxMBHpaosQUe7CM9bGWzG-oqEZtIqPB",
  "1EpuznujPpp6PJwyknFPlVfU9H7ErqY3s",
  "1PkbvCI7kI8YSv4tuMoYdsZ2hVZZ_wpsl",
  "1SR6NbDWxPZ6S5EqVdaueYUEEVg5qwWd1",
  "1XMBQadG97LL0UGiwIdXSWQB26gXzyOEE",
  "1lwhG1VDhWCH8QYeVxWUAXn1y0a4yn7S1",
  "1svJZfeJPgHSN8rRFokcXE_mXx_ogOpdk",
  "1A97ahvuVW9bh_z8zefoZe6CaEA11li2a",
  "1FZ7Cxk0Seb2p5KQZ9pm61vW0gnn58d_B",
  "1vC39WeHByLESAFVc69-hYCw2l7ngvitd",
  "1yeYBSQyP-M292Y6bp2jMlsz-Dnd15LCa",
];

const additionalShortProjects: Project[] = additionalShortIds.map((id, index) => ({
  id: `short-form-${index + 1}`,
  title: `Short-Form Edit ${String(index + 1).padStart(2, "0")}`,
  category: "Short-Form / Social Media",
  format: "short",
  embedUrl: drivePreview(id),
  originalUrl: driveOriginal(id),
  poster: drivePoster(id),
  aspectRatio: "9:16",
  featured: false,
  displayOrder: 40 + index,
  description: "Platform-ready short-form edit featuring purposeful cuts, motion graphics, typography, sound design, and engaging visual pacing.",
  tags: ["Short-Form", "Reels", "Motion Graphics", "Sound Design"],
  stickers: [`${index + 1}`.padStart(2, "0"), "REEL"],
}));

const longFormProjects: Project[] = [
  {
    id: "nxtwave-placement",
    title: "STOP Preparing for PLACEMENTS Like This! (Do This Instead)",
    category: "Long-Form / Career & Education",
    format: "long", youtubeId: "87452cUcMWg", poster: youtubePoster("87452cUcMWg"),
    aspectRatio: "16:9", featured: false, displayOrder: 60,
    description: "Long-form educational video edit with clear sequencing, retention-focused pacing, and polished visual presentation.",
    tags: ["YouTube", "Education", "Retention", "Post-Production"],
  },
  {
    id: "nxtwave-robotics",
    title: "He Studied Civil Engineering. How Did He Land a 7.2 LPA Robotics Job?",
    category: "Long-Form / Career Story",
    format: "long", youtubeId: "Tgc8ONA6ims", poster: youtubePoster("Tgc8ONA6ims"),
    aspectRatio: "16:9", featured: false, displayOrder: 61,
    description: "Career story edit shaped through narrative pacing, audience engagement, and clear visual hierarchy.",
    tags: ["YouTube", "Storytelling", "Career", "Editing"],
  },
  {
    id: "nxtwave-interviews",
    title: "We ANALYZED 2400+ Interview Questions in September — Here's What We Found!",
    category: "Long-Form / Data Storytelling",
    format: "long", youtubeId: "wnE5w8jsb5o", poster: youtubePoster("wnE5w8jsb5o"),
    aspectRatio: "16:9", featured: false, displayOrder: 62,
    description: "Data-led long-form edit combining concise explanation, engaging visual support, and structured storytelling.",
    tags: ["YouTube", "Data", "Education", "Motion"],
  },
  {
    id: "groww-mutual-funds",
    title: "What Mutual Funds I Selected To Get 18% XIRR",
    category: "Long-Form / Finance",
    format: "long", youtubeId: "cfFHnvpc0tM", poster: youtubePoster("cfFHnvpc0tM"),
    aspectRatio: "16:9", featured: false, displayOrder: 63,
    description: "Finance-focused long-form edit with structured explanation, visual clarity, pacing, and audience retention.",
    tags: ["YouTube", "Finance", "Explainer", "Editing"],
  },
  {
    id: "long-drive-work",
    title: "Kibba Kibbi 2",
    category: "Long-Form / YouTube",
    format: "long",
    embedUrl: drivePreview("10YRDdmuamAAkLfDg9iByYT4d7yzzwjZW"),
    originalUrl: driveOriginal("10YRDdmuamAAkLfDg9iByYT4d7yzzwjZW"),
    poster: drivePoster("10YRDdmuamAAkLfDg9iByYT4d7yzzwjZW"), aspectRatio: "16:9", featured: false, displayOrder: 64,
    description: "Long-form visual edit focused on pacing, narrative clarity, clean sequencing, and final delivery.",
    tags: ["YouTube", "Long-Form", "Pacing", "Editing"],
  },
  {
    id: "faang-system-design",
    title: "Top 4 FAANG System Design Mistakes From 1000s Of Interviews",
    category: "Long-Form / System Design",
    format: "long", youtubeId: "i2lgRWLKT00", poster: youtubePoster("i2lgRWLKT00"),
    aspectRatio: "16:9", featured: false, displayOrder: 65,
    description: "Technical long-form edit with clean visual sequencing, concise explanations, and polished post-production.",
    tags: ["YouTube", "Technical", "Education", "Post-Production"],
  },
  {
    id: "generative-ai-course",
    title: "Generative AI Full Course (Part 2) | Document Loaders, Text Splitters, Vector DB, RAG & LangChain",
    category: "Long-Form / Generative AI",
    format: "long", youtubeId: "yodh-oEFnb4", poster: youtubePoster("yodh-oEFnb4"),
    aspectRatio: "16:9", featured: false, displayOrder: 66,
    description: "Technical AI course edit designed for sustained attention, clear information structure, and strong visual continuity.",
    tags: ["YouTube", "Generative AI", "Technical", "Editing"],
  },
];

const aiProjects: Project[] = [
  {
    id: "ai-short-01",
    title: "AI Visual Short 01",
    category: "AI Short Form / Generative Video",
    format: "short",
    embedUrl: drivePreview("1-AtVnOGGHgsTEptAYCZK1NzAufDdLtri"),
    originalUrl: driveOriginal("1-AtVnOGGHgsTEptAYCZK1NzAufDdLtri"),
    poster: drivePoster("1-AtVnOGGHgsTEptAYCZK1NzAufDdLtri"),
    aspectRatio: "9:16", featured: false, displayOrder: 80,
    description: "These projects explore an end-to-end AI-powered creative production workflow, transforming initial ideas into generated imagery and moving visual sequences.",
    tags: ["AI", "Prompt Design", "Higgsfield", "Magnific"],
    stickers: ["AI", "01"],
    toolsUsed: ["ChatGPT", "Higgsfield", "Magnific Spaces"],
    collection: "ai",
  },
  {
    id: "ai-short-02",
    title: "AI Visual Short 02",
    category: "AI Short Form / Generative Video",
    format: "short",
    embedUrl: drivePreview("1Oz3jHXrNh0hrMRnd51nVHmrr3N5pXLqq"),
    originalUrl: driveOriginal("1Oz3jHXrNh0hrMRnd51nVHmrr3N5pXLqq"),
    poster: drivePoster("1Oz3jHXrNh0hrMRnd51nVHmrr3N5pXLqq"),
    aspectRatio: "9:16", featured: false, displayOrder: 81,
    description: "An AI-assisted short-form visual developed through structured prompt engineering, generative imagery, motion creation, and creative direction.",
    tags: ["AI", "Generative", "Higgsfield", "Magnific"],
    stickers: ["AI", "02"],
    toolsUsed: ["ChatGPT", "Higgsfield", "Magnific Spaces"],
    collection: "ai",
  },
];

const folderShortProjects: Project[] = [
  "14qD-Lb4y-VLXgMwmwYAUgqvIR-y8y4D3",
  "1K0m6z31HqAKYYpld6De1MwVgT4mT-_Sy",
  "1SmvJF9Xk29F1uJdVwa9wxBzaay4J0hKP",
  "1xzr78O2M2hu-JDjoNhgHWFaFGeGab70A",
  "1MoVZvojjue9TJ0Nym8G_FxByxSNK4PNq",
  "1zrtrINK1KMsP1ya91ORt9_U4tVzZyUTG",
].map((id, index) => ({
  id: `motilal-folder-reel-${index + 1}`,
  title: `Motilal Oswal | Reel ${String(index + 1).padStart(2, "0")}`,
  category: "Short-Form / Branded Social",
  format: "short" as const,
  embedUrl: drivePreview(id),
  originalUrl: driveOriginal(id),
  poster: drivePoster(id),
  aspectRatio: "9:16" as const,
  featured: false,
  displayOrder: 70 + index,
  description: "A short-form social edit for Motilal Oswal.",
  tags: ["Short-Form", "Branded", "Social", "Editing"],
  stickers: [`M${index + 1}`, "REEL"],
}));

const uploads: Partial<Record<string, string>> = {
  "short-form-2": "B2H6aPEg_nU",
  "short-form-3": "9U-ziSDbisA",
  "short-form-4": "lQyAGtMBcDA",
  "short-form-7": "LgV2BMfTvQg",
  "ai-short-01": "c-5cB6TeP3o",
  "ai-short-02": "r7HBkdMSAhE",
  "google-short-1": "0g7gFM8dHWY",
  "google-short-2": "FJEWpu5pFg4",
  "google-short-3": "_805G7cU9mk",
  "tesla-car-animation": "h3QAmxHD3lc",
  "car-race-vox-pop": "3H62bHmpdp0",
  "long-drive-work": "IhS8VYwWRlI",
  "short-form-1": "9gS-VuHh48E",
  "short-form-8": "du3M0WLHiww",
  "short-form-10": "qd5KQlvbiE0",
  "short-form-12": "uH7X7dKOVoI",
  "motilal-folder-reel-1": "_h2vqAlWt1g",
  "motilal-folder-reel-2": "--9EUf0u3OI",
  "motilal-folder-reel-3": "rZKUruOzEk8",
  "motilal-folder-reel-4": "uN4MwX1HMM0",
  "motilal-folder-reel-5": "OACDEn8dEKo",
  "motilal-folder-reel-6": "SZQ6CIRZNZ0",
};

export const projects: Project[] = [
  ...featuredProjects,
  ...googleProjects,
  ...additionalShortProjects,
  ...longFormProjects,
  ...aiProjects,
  ...folderShortProjects,
].map((project) => {
  if (project.format === "short" && project.id !== "november-placement-intro") {
    const assetPath = `/edits/${project.id}`;
    return {
      ...project,
      youtubeId: undefined,
      embedUrl: `${assetPath}.mp4`,
      originalUrl: undefined,
      poster: project.poster.startsWith("/") ? project.poster : `${assetPath}.jpg`,
    };
  }

  const youtubeId = uploads[project.id];
  if (!youtubeId) return project;
  return {
    ...project,
    youtubeId,
    embedUrl: undefined,
    originalUrl: `https://youtu.be/${youtubeId}`,
    poster: project.poster.startsWith("/") ? project.poster : `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
  };
}).sort((a, b) => a.displayOrder - b.displayOrder);
