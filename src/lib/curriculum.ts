export type WorldId =
  | "basics"
  | "control-flow"
  | "data-structures"
  | "functions"
  | "intermediate"
  | "oop"
  | "advanced-intro";

export type TopicStatusValue =
  | "LOCKED"
  | "UNLOCKED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "MASTERED";

export type GameTypeValue =
  | "DRAG_DROP"
  | "FILL_BLANK"
  | "BUG_HUNTER"
  | "OUTPUT_PREDICTOR"
  | "CODE_CHALLENGE"
  | "MINI_ADVENTURE";

export interface TopicDefinition {
  slug: string;
  title: string;
  world: string;
  worldId: WorldId;
  worldOrder: number;
  order: number;
  description: string;
  isDifficult: boolean;
  estimatedMin: number;
  xpReward: number;
}

export interface WorldMetadata {
  id: WorldId;
  name: string;
  worldOrder: number;
  subtitle: string;
  accentClass: string;
  badgeColor: string;
}

export const WORLDS: WorldMetadata[] = [
  {
    id: "basics",
    name: "Basics",
    worldOrder: 1,
    subtitle: "Your very first Python spells: print, variables, and simple math.",
    accentClass: "from-indigo-500 to-sky-500",
    badgeColor: "indigo",
  },
  {
    id: "control-flow",
    name: "Control Flow",
    worldOrder: 2,
    subtitle: "Make decisions and repeat actions automatically with loops.",
    accentClass: "from-sky-500 to-teal-500",
    badgeColor: "sky",
  },
  {
    id: "data-structures",
    name: "Data Structures",
    worldOrder: 3,
    subtitle: "Organize collections of text, items, and key-value pairs.",
    accentClass: "from-teal-500 to-emerald-500",
    badgeColor: "teal",
  },
  {
    id: "functions",
    name: "Functions",
    worldOrder: 4,
    subtitle: "Bundle reusable blocks of logic and unlock recursion.",
    accentClass: "from-amber-500 to-orange-500",
    badgeColor: "amber",
  },
  {
    id: "intermediate",
    name: "Intermediate",
    worldOrder: 5,
    subtitle: "Read files, handle errors gracefully, and import modules.",
    accentClass: "from-orange-500 to-rose-500",
    badgeColor: "orange",
  },
  {
    id: "oop",
    name: "OOP",
    worldOrder: 6,
    subtitle: "Design blueprints with classes, objects, and inheritance.",
    accentClass: "from-purple-500 to-indigo-500",
    badgeColor: "purple",
  },
  {
    id: "advanced-intro",
    name: "Advanced Intro",
    worldOrder: 7,
    subtitle: "Master decorators, generators, iterators, and clean environments.",
    accentClass: "from-fuchsia-500 to-violet-600",
    badgeColor: "fuchsia",
  },
];

export const CURRICULUM_TOPICS: TopicDefinition[] = [
  // World 1: Basics
  {
    slug: "hello-world-print",
    title: "Hello World / print",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 1,
    description: "Display your first message on screen using Python's print() function.",
    isDifficult: false,
    estimatedMin: 5,
    xpReward: 50,
  },
  {
    slug: "variables",
    title: "Variables",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 2,
    description: "Store names, scores, and values in labeled memory boxes.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 50,
  },
  {
    slug: "data-types",
    title: "Data Types",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 3,
    description: "Tell apart integers, decimals (floats), text (strings), and booleans.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 50,
  },
  {
    slug: "input-output",
    title: "Input / Output",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 4,
    description: "Ask users questions with input() and format friendly replies.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 50,
  },
  {
    slug: "operators",
    title: "Operators",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 5,
    description: "Calculate, compare, and combine values using Python operators.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 50,
  },
  {
    slug: "comments",
    title: "Comments",
    world: "Basics",
    worldId: "basics",
    worldOrder: 1,
    order: 6,
    description: "Leave helpful notes in your code with # for future you and teammates.",
    isDifficult: false,
    estimatedMin: 5,
    xpReward: 40,
  },

  // World 2: Control Flow
  {
    slug: "if-elif-else",
    title: "if / elif / else",
    world: "Control Flow",
    worldId: "control-flow",
    worldOrder: 2,
    order: 7,
    description: "Teach your program to branch and pick paths based on conditions.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 60,
  },
  {
    slug: "loops-for-while",
    title: "Loops (for, while)",
    world: "Control Flow",
    worldId: "control-flow",
    worldOrder: 2,
    order: 8,
    description: "Repeat steps cleanly without copying and pasting code.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 70,
  },
  {
    slug: "break-continue",
    title: "break / continue",
    world: "Control Flow",
    worldId: "control-flow",
    worldOrder: 2,
    order: 9,
    description: "Exit loops early or skip ahead to the next round.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 55,
  },
  {
    slug: "range",
    title: "range",
    world: "Control Flow",
    worldId: "control-flow",
    worldOrder: 2,
    order: 10,
    description: "Generate number sequences effortlessly for counting loops.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 55,
  },

  // World 3: Data Structures
  {
    slug: "strings",
    title: "Strings",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 11,
    description: "Slice, uppercase, split, and format text with f-strings.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 60,
  },
  {
    slug: "lists",
    title: "Lists",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 12,
    description: "Build ordered collections you can append to, sort, and index.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 70,
  },
  {
    slug: "tuples",
    title: "Tuples",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 13,
    description: "Create fixed, unchangeable sequences for coordinates and records.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 55,
  },
  {
    slug: "sets",
    title: "Sets",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 14,
    description: "Store unique items with super-fast membership checks.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 55,
  },
  {
    slug: "dictionaries",
    title: "Dictionaries",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 15,
    description: "Look up values instantly using meaningful keys like a real dictionary.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 70,
  },
  {
    slug: "list-comprehensions",
    title: "List Comprehensions",
    world: "Data Structures",
    worldId: "data-structures",
    worldOrder: 3,
    order: 16,
    description: "Transform and filter lists in one expressive, readable line.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 90,
  },

  // World 4: Functions
  {
    slug: "defining-functions",
    title: "Defining Functions",
    world: "Functions",
    worldId: "functions",
    worldOrder: 4,
    order: 17,
    description: "Package reusable steps with def and call them anytime.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 65,
  },
  {
    slug: "parameters-return",
    title: "Parameters / Return",
    world: "Functions",
    worldId: "functions",
    worldOrder: 4,
    order: 18,
    description: "Pass inputs into functions and send computed results back.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 70,
  },
  {
    slug: "scope",
    title: "Scope",
    world: "Functions",
    worldId: "functions",
    worldOrder: 4,
    order: 19,
    description: "Understand local vs. global variables so values never surprise you.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 65,
  },
  {
    slug: "lambda",
    title: "Lambda",
    world: "Functions",
    worldId: "functions",
    worldOrder: 4,
    order: 20,
    description: "Write compact, one-line anonymous functions for sorting and mapping.",
    isDifficult: true,
    estimatedMin: 12,
    xpReward: 85,
  },
  {
    slug: "recursion",
    title: "Recursion",
    world: "Functions",
    worldId: "functions",
    worldOrder: 4,
    order: 21,
    description: "Solve nested problems by having a function call itself safely.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 100,
  },

  // World 5: Intermediate
  {
    slug: "file-handling",
    title: "File Handling",
    world: "Intermediate",
    worldId: "intermediate",
    worldOrder: 5,
    order: 22,
    description: "Open, read, and write text files cleanly using with statements.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 75,
  },
  {
    slug: "error-handling",
    title: "Error Handling (try/except)",
    world: "Intermediate",
    worldId: "intermediate",
    worldOrder: 5,
    order: 23,
    description: "Catch unexpected inputs gracefully instead of letting your app crash.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 75,
  },
  {
    slug: "modules-and-imports",
    title: "Modules and Imports",
    world: "Intermediate",
    worldId: "intermediate",
    worldOrder: 5,
    order: 24,
    description: "Reuse Python's built-in standard library and split code across files.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 65,
  },
  {
    slug: "pip-basics",
    title: "pip Basics",
    world: "Intermediate",
    worldId: "intermediate",
    worldOrder: 5,
    order: 25,
    description: "Install community packages and read requirements.txt files.",
    isDifficult: false,
    estimatedMin: 8,
    xpReward: 60,
  },

  // World 6: OOP
  {
    slug: "classes-and-objects",
    title: "Classes and Objects",
    world: "OOP",
    worldId: "oop",
    worldOrder: 6,
    order: 26,
    description: "Model real-world things like pets or players with blueprints.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 75,
  },
  {
    slug: "init-method",
    title: "__init__",
    world: "OOP",
    worldId: "oop",
    worldOrder: 6,
    order: 27,
    description: "Initialize each new object with its own attributes using self.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 75,
  },
  {
    slug: "inheritance",
    title: "Inheritance",
    world: "OOP",
    worldId: "oop",
    worldOrder: 6,
    order: 28,
    description: "Extend parent classes to build specialized child classes.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 95,
  },
  {
    slug: "polymorphism",
    title: "Polymorphism",
    world: "OOP",
    worldId: "oop",
    worldOrder: 6,
    order: 29,
    description: "Let different classes share the same interface with custom behavior.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 95,
  },
  {
    slug: "encapsulation",
    title: "Encapsulation",
    world: "OOP",
    worldId: "oop",
    worldOrder: 6,
    order: 30,
    description: "Protect internal state with conventions and @property helpers.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 95,
  },

  // World 7: Advanced Intro
  {
    slug: "decorators",
    title: "Decorators",
    world: "Advanced Intro",
    worldId: "advanced-intro",
    worldOrder: 7,
    order: 31,
    description: "Wrap functions cleanly to add logging, timing, or auth checks.",
    isDifficult: true,
    estimatedMin: 16,
    xpReward: 110,
  },
  {
    slug: "generators",
    title: "Generators",
    world: "Advanced Intro",
    worldId: "advanced-intro",
    worldOrder: 7,
    order: 32,
    description: "Yield items lazily one at a time without filling memory.",
    isDifficult: true,
    estimatedMin: 16,
    xpReward: 110,
  },
  {
    slug: "iterators",
    title: "Iterators",
    world: "Advanced Intro",
    worldId: "advanced-intro",
    worldOrder: 7,
    order: 33,
    description: "Understand __iter__ and __next__ behind every Python for-loop.",
    isDifficult: true,
    estimatedMin: 15,
    xpReward: 105,
  },
  {
    slug: "args-kwargs",
    title: "*args / **kwargs",
    world: "Advanced Intro",
    worldId: "advanced-intro",
    worldOrder: 7,
    order: 34,
    description: "Accept flexible positional and keyword arguments in functions.",
    isDifficult: false,
    estimatedMin: 12,
    xpReward: 80,
  },
  {
    slug: "virtual-environments",
    title: "Virtual Environments",
    world: "Advanced Intro",
    worldId: "advanced-intro",
    worldOrder: 7,
    order: 35,
    description: "Keep project dependencies isolated and reproducible with venv.",
    isDifficult: false,
    estimatedMin: 10,
    xpReward: 70,
  },
];

export function calculateUserLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function xpProgressInCurrentLevel(xp: number): {
  level: number;
  currentIntoLevel: number;
  neededForNext: number;
  percent: number;
} {
  const level = calculateUserLevel(xp);
  const currentIntoLevel = xp % 100;
  const neededForNext = 100;
  return {
    level,
    currentIntoLevel,
    neededForNext,
    percent: Math.min(100, Math.round((currentIntoLevel / neededForNext) * 100)),
  };
}
