import { GameTypeValue } from "./curriculum";
import { MORE_LESSONS } from "./more-lessons";

export interface TestCaseSpec {
  input: string;
  expectedOutput: string;
  description?: string;
}

export interface LevelConfigSpec {
  // DRAG_DROP
  lines?: string[];
  correctOrder?: number[];
  // OUTPUT_PREDICTOR
  options?: string[];
  correctAnswer?: string;
  // FILL_BLANK
  blanks?: string[];
  wordBank?: string[];
  expectedOutput?: string;
  // CODE_CHALLENGE / BUG_HUNTER / MINI_ADVENTURE
  testCases?: TestCaseSpec[];
  adventureTheme?: "robot-treasure" | "shop-cart" | "pet-builder";
  adventureGoal?: string;
}

export interface SampleLevelSpec {
  levelNumber: number;
  title: string;
  prompt: string;
  gameType: GameTypeValue;
  difficulty: number;
  starterCode?: string;
  solutionCode?: string;
  config: LevelConfigSpec;
  hints: [string, string, string];
  xpReward: number;
}

export interface SampleLessonSpec {
  topicSlug: string;
  title: string;
  explanation: string;
  levels: SampleLevelSpec[];
}

export const CORE_LESSONS: SampleLessonSpec[] = [
  {
    topicSlug: "hello-world-print",
    title: "Speak to the Screen with print()",
    explanation:
      "In Python, the print() function displays text or numbers on the screen. Wrap words in quotes like \"Hello, Python!\" so Python knows it is text, not a command.",
    levels: [
      {
        levelNumber: 1,
        title: "Build Your First Greeting",
        prompt:
          "Arrange the lines so Python greets the player first, then prints their starting score of 100.",
        gameType: "DRAG_DROP",
        difficulty: 1,
        solutionCode: 'print("Welcome to Game of Python!")\nprint(100)',
        config: {
          lines: ["print(100)", 'print("Welcome to Game of Python!")'],
          correctOrder: [1, 0],
        },
        hints: [
          "The welcome message should appear before the score.",
          "Text uses quotes; plain numbers like 100 do not.",
          'Line 1 should be print("Welcome to Game of Python!").',
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Predict the Greeting",
        prompt: 'What does print("Py" + "thon") display on screen?',
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode: 'print("Py" + "thon")',
        solutionCode: "Python",
        config: {
          options: ["Py + thon", "Python", "Py thon", "Error"],
          correctAnswer: "Python",
        },
        hints: [
          "The + operator joins two strings together without adding a space.",
          'Combining "Py" and "thon" forms one word.',
          "The output is Python.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 3,
        title: "Fix the Missing Quote",
        prompt:
          "A beginner forgot a closing quote! Fix the bug so the code prints Ready!.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'print("Ready!)',
        solutionCode: 'print("Ready!")',
        config: {
          testCases: [
            { input: "", expectedOutput: "Ready!", description: "Prints Ready!" },
          ],
        },
        hints: [
          "Look closely at the end of Ready! inside print(...).",
          "Every opening double quote needs a matching closing double quote.",
          'Change the line to print("Ready!")',
        ],
        xpReward: 20,
      },
      {
        levelNumber: 4,
        title: "Two-Line Intro",
        prompt:
          "Write Python code that prints Hello on the first line and Python on the second line.",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: "# Print Hello and Python on two lines\n",
        solutionCode: 'print("Hello")\nprint("Python")',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "Hello\nPython",
              description: "Prints Hello then Python on separate lines",
            },
          ],
        },
        hints: [
          "Use two separate print() calls, one per line.",
          'First line: print("Hello")',
          'Second line: print("Python")',
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "variables",
    title: "Labeled Memory Boxes",
    explanation:
      "A variable gives a name to a value using =. Think of score = 10 as putting the number 10 into a box labeled score so you can reuse or update it later.",
    levels: [
      {
        levelNumber: 1,
        title: "Store the Hero Name",
        prompt: 'Complete the code to store "Ada" in player_name and print it.',
        gameType: "FILL_BLANK",
        difficulty: 1,
        starterCode: 'player_name ___ "Ada"\nprint(player_name)',
        solutionCode: 'player_name = "Ada"\nprint(player_name)',
        config: {
          blanks: ["="],
          wordBank: ["=", "==", ":", "+"],
          expectedOutput: "Ada",
        },
        hints: [
          "Which symbol assigns a value to a variable in Python?",
          "Use a single equals sign (=), not double equals (==).",
          'Fill in = so line 1 reads: player_name = "Ada"',
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Score Updater",
        prompt: "Predict what prints after the variable coins is updated.",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode: "coins = 5\ncoins = coins + 3\nprint(coins)",
        solutionCode: "8",
        config: {
          options: ["5", "3", "8", "53"],
          correctAnswer: "8",
        },
        hints: [
          "Python runs top to bottom, line by line.",
          "Line 2 takes the old coins (5) and adds 3.",
          "coins becomes 8, so print(coins) outputs 8.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 3,
        title: "Fix the Variable Name Typo",
        prompt:
          "Fix the bug so the code prints the player's score (42) without a NameError.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: "score = 42\nprint(scroe)",
        solutionCode: "score = 42\nprint(score)",
        config: {
          testCases: [
            { input: "", expectedOutput: "42", description: "Prints 42" },
          ],
        },
        hints: [
          "Look carefully at the spelling inside print(...).",
          "Python variable names must match letter-for-letter.",
          "Change scroe to score.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 4,
        title: "Level Multiplier",
        prompt:
          "Create a variable named level set to 2, then print level * 10.",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: "# Create level = 2 below and print level * 10\n",
        solutionCode: "level = 2\nprint(level * 10)",
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "20",
              description: "Prints 20 using level * 10",
            },
          ],
        },
        hints: [
          "First line: level = 2 (no quotes around 2).",
          "Second line: print(level * 10)",
          "2 * 10 prints 20.",
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "if-elif-else",
    title: "Branching Paths with Conditions",
    explanation:
      "Programs make choices with if, elif, and else. Python checks conditions from top to bottom and runs the first indented block whose condition is True.",
    levels: [
      {
        levelNumber: 1,
        title: "Order the Door Guard",
        prompt: "Arrange the lines so tickets >= 1 unlocks the gate.",
        gameType: "DRAG_DROP",
        difficulty: 1,
        solutionCode:
          'tickets = 2\nif tickets >= 1:\n    print("Enter!")\nelse:\n    print("Need a ticket")',
        config: {
          lines: [
            "else:",
            '    print("Enter!")',
            "if tickets >= 1:",
            "tickets = 2",
            '    print("Need a ticket")',
          ],
          correctOrder: [3, 2, 1, 0, 4],
        },
        hints: [
          "Set tickets = 2 before checking it in the if statement.",
          'Indented print("Enter!") belongs right under if tickets >= 1:.',
          'else: comes right before indented print("Need a ticket").',
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Traffic Light Predictor",
        prompt: 'What does this code print when light = "yellow"?',
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode:
          'light = "yellow"\nif light == "green":\n    print("Go")\nelif light == "yellow":\n    print("Slow down")\nelse:\n    print("Stop")',
        solutionCode: "Slow down",
        config: {
          options: ["Go", "Slow down", "Stop", "Go Slow down"],
          correctAnswer: "Slow down",
        },
        hints: [
          'light == "green" is False, so Python skips "Go".',
          'Python checks elif light == "yellow": next.',
          "Only the matching branch runs: Slow down.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Fix the Comparison Bug",
        prompt:
          "Fix the syntax error in the if check so it prints Great job!.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'score = 90\nif score = 90:\n    print("Great job!")',
        solutionCode: 'score = 90\nif score == 90:\n    print("Great job!")',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "Great job!",
              description: "Prints Great job! when score is 90",
            },
          ],
        },
        hints: [
          "Single = assigns a value; double == compares two values.",
          "Look at line 2: if score = 90:.",
          "Replace = with == on line 2.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 4,
        title: "Pass or Retry Gate",
        prompt:
          "Given points = 75, write an if/else that prints Pass if points >= 50, otherwise prints Retry.",
        gameType: "CODE_CHALLENGE",
        difficulty: 3,
        starterCode: "points = 75\n# Write your if/else below\n",
        solutionCode:
          'points = 75\nif points >= 50:\n    print("Pass")\nelse:\n    print("Retry")',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "Pass",
              description: "Prints Pass when points is 75",
            },
          ],
        },
        hints: [
          "Start with if points >= 50: and remember the colon :.",
          'Indent 4 spaces for print("Pass").',
          'Add else: followed by indented print("Retry").',
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "loops-for-while",
    title: "Repeat Actions with Loops",
    explanation:
      "A for loop repeats code for each item in a sequence, while a while loop keeps running as long as a condition stays True. Loops save time and keep code clean.",
    levels: [
      {
        levelNumber: 1,
        title: "Start the Counting Loop",
        prompt: "Fill in the missing keyword so the robot takes 3 steps.",
        gameType: "FILL_BLANK",
        difficulty: 1,
        starterCode: '___ step in range(3):\n    print("Step", step + 1)',
        solutionCode: 'for step in range(3):\n    print("Step", step + 1)',
        config: {
          blanks: ["for"],
          wordBank: ["for", "while", "if", "def"],
          expectedOutput: "Step 1\nStep 2\nStep 3",
        },
        hints: [
          "Which Python keyword loops over items using in?",
          "Use the keyword for.",
          "Line 1: for step in range(3):",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Count the Iterations",
        prompt: "What is the output printed by this range loop?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode: "for n in range(1, 4):\n    print(n)",
        solutionCode: "1\n2\n3",
        config: {
          options: ["1, 2, 3, 4", "1, 2, 3 (one per line)", "0, 1, 2, 3", "4"],
          correctAnswer: "1, 2, 3 (one per line)",
        },
        hints: [
          "range(1, 4) starts at 1 and stops BEFORE 4.",
          "It produces 1, 2, and 3.",
          "Each print(n) prints on its own line: 1, 2, 3.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Stop the Infinite Countdown",
        prompt:
          "Oh no! count never decreases, so this while loop would run forever. Fix it so it prints 3, 2, 1.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: "count = 3\nwhile count > 0:\n    print(count)\n    count = count + 0",
        solutionCode: "count = 3\nwhile count > 0:\n    print(count)\n    count = count - 1",
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "3\n2\n1",
              description: "Counts down 3, 2, 1 and stops",
            },
          ],
        },
        hints: [
          "Look at line 4: count = count + 0 leaves count at 3 forever.",
          "Each round should reduce count by 1.",
          "Change line 4 to count = count - 1.",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 4,
        title: "Mini Adventure: Robot to the Treasure",
        prompt:
          'Help the robot reach the treasure 4 tiles ahead! Use a loop to print "MOVE" 4 times, then print "TREASURE" once.',
        gameType: "MINI_ADVENTURE",
        difficulty: 3,
        starterCode:
          '# Move 4 steps right, then grab the treasure!\nfor step in range(1):\n    print("MOVE")\nprint("TREASURE")',
        solutionCode:
          'for step in range(4):\n    print("MOVE")\nprint("TREASURE")',
        config: {
          adventureTheme: "robot-treasure",
          adventureGoal: "Move 4 tiles right to collect the chest",
          testCases: [
            {
              input: "",
              expectedOutput: "MOVE\nMOVE\nMOVE\nMOVE\nTREASURE",
              description: "Prints MOVE four times followed by TREASURE",
            },
          ],
        },
        hints: [
          "Change range(1) to the number of tiles the robot needs to walk.",
          "The treasure is 4 steps away, so use range(4).",
          'Keep print("TREASURE") unindented after the loop.',
        ],
        xpReward: 30,
      },
    ],
  },
  {
    topicSlug: "lists",
    title: "Ordered Collections with Lists",
    explanation:
      "A list holds multiple items in order inside square brackets like [\"apple\", \"milk\"]. You can add items with .append(), check how many with len(), and access items by index starting at 0.",
    levels: [
      {
        levelNumber: 1,
        title: "Build a Backpack List",
        prompt: "Arrange the lines to create a list, add a compass, and print the list.",
        gameType: "DRAG_DROP",
        difficulty: 1,
        solutionCode:
          'pack = ["map", "torch"]\npack.append("compass")\nprint(pack)',
        config: {
          lines: [
            "print(pack)",
            'pack.append("compass")',
            'pack = ["map", "torch"]',
          ],
          correctOrder: [2, 1, 0],
        },
        hints: [
          "You must create pack before you can append to it.",
          'pack.append("compass") adds the new item.',
          "print(pack) goes last to display all 3 items.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Grab the First Snack",
        prompt: "Fill in the blank to print the first item in snacks (index 0).",
        gameType: "FILL_BLANK",
        difficulty: 1,
        starterCode: 'snacks = ["berry", "cookie", "apple"]\nprint(snacks[___])',
        solutionCode: 'snacks = ["berry", "cookie", "apple"]\nprint(snacks[0])',
        config: {
          blanks: ["0"],
          wordBank: ["0", "1", "2", "-1"],
          expectedOutput: "berry",
        },
        hints: [
          "In Python, list counting starts at 0, not 1.",
          "Index 1 would give cookie; we want berry.",
          "Put 0 inside snacks[0].",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Fix the Index Out of Range Bug",
        prompt:
          "This list has 3 colors (indexes 0, 1, 2). Fix the IndexError so it prints blue.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'colors = ["red", "green", "blue"]\nprint(colors[3])',
        solutionCode: 'colors = ["red", "green", "blue"]\nprint(colors[2])',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "blue",
              description: "Prints the last color blue",
            },
          ],
        },
        hints: [
          "A 3-item list has indexes 0, 1, and 2.",
          "colors[3] looks past the end of the list.",
          "Use colors[2] (or colors[-1]) to get blue.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 4,
        title: "Mini Adventure: Shop Cart with Lists",
        prompt:
          'Start with cart = ["bread", "milk"]. Append "eggs", then print len(cart) on line 1 and each item on its own line.',
        gameType: "MINI_ADVENTURE",
        difficulty: 3,
        starterCode:
          'cart = ["bread", "milk"]\n# Append "eggs", print len(cart), then print each item\n',
        solutionCode:
          'cart = ["bread", "milk"]\ncart.append("eggs")\nprint(len(cart))\nfor item in cart:\n    print(item)',
        config: {
          adventureTheme: "shop-cart",
          adventureGoal: "Stock the shop cart with 3 items and scan them at checkout",
          testCases: [
            {
              input: "",
              expectedOutput: "3\nbread\nmilk\neggs",
              description: "Prints 3 then bread, milk, eggs",
            },
          ],
        },
        hints: [
          'Use cart.append("eggs") to add the third item.',
          "print(len(cart)) prints the total count (3).",
          "Loop over cart with: for item in cart: and print(item).",
        ],
        xpReward: 30,
      },
    ],
  },
];

export const SAMPLE_LESSONS: SampleLessonSpec[] = [
  ...CORE_LESSONS,
  ...MORE_LESSONS,
];

export function getSampleLessonBySlug(slug: string): SampleLessonSpec | undefined {
  return SAMPLE_LESSONS.find((l) => l.topicSlug === slug);
}
