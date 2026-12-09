export const en = {
  appName: "Game of Python",
  tagline: "Learn Python from scratch by playing bite-sized interactive games.",
  nav: {
    topicMap: "Topic Map",
    profile: "Profile",
    signIn: "Sign In",
    signOut: "Sign Out",
    guestMode: "Guest Mode",
    saveProgress: "Save Progress",
  },
  hero: {
    badge: "Beginner-friendly · Runs right in your browser",
    title: "Master Python One Mini-Game at a Time",
    subtitle:
      "No setup, no scary walls of text. Play interactive puzzles, get gentle feedback in plain English, and watch your Python skills level up.",
    startPlaying: "Start Playing",
    continuePlaying: "Continue Playing",
    continueGuest: "Continue as Guest",
  },
  howItWorks: {
    heading: "How It Works",
    subheading: "Three simple steps from zero experience to real Python confidence.",
    steps: [
      {
        title: "1. Learn",
        description:
          "Read a friendly bite-sized explanation (under 150 words) — plus an AI explainer video for tricky concepts.",
      },
      {
        title: "2. Play",
        description:
          "Solve drag-and-drop puzzles, hunt bugs, predict outputs, or code mini-adventures with instant hints.",
      },
      {
        title: "3. Level Up",
        description:
          "Earn XP, build daily streaks, unlock new worlds on the map, and collect badges along the way.",
      },
    ],
  },
  statuses: {
    LOCKED: "Locked",
    UNLOCKED: "Unlocked",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    MASTERED: "Mastered",
  },
  onboarding: {
    title: "Have you coded before?",
    subtitle: "We'll personalize your starting point on the Python world map.",
    options: {
      NONE: {
        label: "Never coded before",
        description: "Start fresh at Hello World with gentle step-by-step guidance.",
      },
      SOME: {
        label: "Tried a little bit",
        description: "Unlock all Basics topics so you can jump straight to Control Flow or review anytime.",
      },
      EXPERIENCED: {
        label: "Know another language",
        description: "Unlock Basics, Control Flow, and Data Structures right away.",
      },
    },
  },
} as const;

export type LocaleDictionary = typeof en;
