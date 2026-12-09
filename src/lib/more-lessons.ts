import type { SampleLessonSpec } from "./sample-lessons";

export const MORE_LESSONS: SampleLessonSpec[] = [
  {
    topicSlug: "data-types",
    title: "Numbers, Text, and Booleans",
    explanation:
      "Python treats whole numbers (int like 7), decimals (float like 3.5), text (str like \"hi\"), and True/False switches (bool) differently. Use type() anytime you want to inspect a value.",
    levels: [
      {
        levelNumber: 1,
        title: "Match the Data Type",
        prompt: "What does print(type(42)) display?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode: "print(type(42))",
        solutionCode: "<class 'int'>",
        config: {
          options: ["<class 'int'>", "<class 'str'>", "<class 'float'>", "42"],
          correctAnswer: "<class 'int'>",
        },
        hints: [
          "42 is a whole number without quotes or a decimal point.",
          "Whole numbers are integers (int).",
          "Python prints <class 'int'>.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Convert Text to Integer",
        prompt: "Fill in the blank so Python converts \"10\" into a number and adds 5.",
        gameType: "FILL_BLANK",
        difficulty: 2,
        starterCode: 'age = ___("10")\nprint(age + 5)',
        solutionCode: 'age = int("10")\nprint(age + 5)',
        config: {
          blanks: ["int"],
          wordBank: ["int", "str", "bool", "float"],
          expectedOutput: "15",
        },
        hints: [
          "Which function turns text digits into a whole number?",
          "Use int(...).",
          'age = int("10") makes 10 + 5 equal 15.',
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Fix the String + Number Error",
        prompt:
          "Fix the TypeError so Python prints Level 3 cleanly.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'lvl = 3\nprint("Level " + lvl)',
        solutionCode: 'lvl = 3\nprint("Level " + str(lvl))',
        config: {
          testCases: [
            { input: "", expectedOutput: "Level 3", description: "Prints Level 3" },
          ],
        },
        hints: [
          "You cannot join a str and an int directly using +.",
          "Wrap lvl inside str(lvl) or pass a comma to print().",
          'print("Level " + str(lvl)) prints Level 3.',
        ],
        xpReward: 20,
      },
    ],
  },
  {
    topicSlug: "strings",
    title: "Working with Text & f-Strings",
    explanation:
      "Strings hold text. You can transform them with .upper() or .lower(), check their length with len(), and drop variables cleanly inside f-strings like f\"Hi {name}!\".",
    levels: [
      {
        levelNumber: 1,
        title: "Shout It Out",
        prompt: "Predict what print(\"py\".upper()) outputs.",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode: 'print("py".upper())',
        solutionCode: "PY",
        config: {
          options: ["py", "Py", "PY", "Error"],
          correctAnswer: "PY",
        },
        hints: [
          ".upper() converts every letter to uppercase.",
          "Both p and y become capital letters.",
          "Output is PY.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Build an f-String Greeting",
        prompt: "Fill in the f-string prefix so Python substitutes hero into the message.",
        gameType: "FILL_BLANK",
        difficulty: 1,
        starterCode: 'hero = "Maya"\nprint(___"Go {hero}!")',
        solutionCode: 'hero = "Maya"\nprint(f"Go {hero}!")',
        config: {
          blanks: ["f"],
          wordBank: ["f", "r", "s", "str"],
          expectedOutput: "Go Maya!",
        },
        hints: [
          "An f-string starts with a single letter right before the opening quote.",
          "Put the letter f before \"Go {hero}!\".",
          'print(f"Go {hero}!") outputs Go Maya!.',
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Greeting Card Challenge",
        prompt: "Set name = \"Sam\" and print Hello, Sam! using an f-string.",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: 'name = "Sam"\n# Print Hello, Sam! below\n',
        solutionCode: 'name = "Sam"\nprint(f"Hello, {name}!")',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "Hello, Sam!",
              description: "Prints Hello, Sam!",
            },
          ],
        },
        hints: [
          "Use print(f\"...\") with {name} inside.",
          "Don't forget the comma and exclamation mark.",
          'print(f"Hello, {name}!")',
        ],
        xpReward: 20,
      },
    ],
  },
  {
    topicSlug: "dictionaries",
    title: "Key-Value Lookup Tables",
    explanation:
      "A dictionary pairs unique keys with values inside curly braces, like {\"name\": \"Ada\", \"xp\": 50}. Looking up a value by its key is instant and crystal clear.",
    levels: [
      {
        levelNumber: 1,
        title: "Read a Dictionary Value",
        prompt: "Predict what prints when looking up \"hp\".",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode: 'hero = {"name": "Kai", "hp": 100}\nprint(hero["hp"])',
        solutionCode: "100",
        config: {
          options: ["hp", "Kai", "100", "Error"],
          correctAnswer: "100",
        },
        hints: [
          'hero["hp"] looks up the value stored under the key "hp".',
          'In {"name": "Kai", "hp": 100}, "hp" maps to 100.',
          "It prints 100.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Fix the Missing Key",
        prompt: "Fix the KeyError so the code prints the player's coins (25).",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'bag = {"coins": 25}\nprint(bag["coin"])',
        solutionCode: 'bag = {"coins": 25}\nprint(bag["coins"])',
        config: {
          testCases: [
            { input: "", expectedOutput: "25", description: "Prints 25" },
          ],
        },
        hints: [
          'Look closely at the spelling of the key: "coins" vs "coin".',
          "Dictionary keys must match exactly.",
          'Change bag["coin"] to bag["coins"].',
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Add a Score Entry",
        prompt: "Update scores so \"Mia\" has 95, then print scores[\"Mia\"].",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: 'scores = {"Leo": 80}\n# Add "Mia": 95 and print scores["Mia"]\n',
        solutionCode: 'scores = {"Leo": 80}\nscores["Mia"] = 95\nprint(scores["Mia"])',
        config: {
          testCases: [
            { input: "", expectedOutput: "95", description: "Prints 95" },
          ],
        },
        hints: [
          'Assign a new key with scores["Mia"] = 95.',
          'Then print(scores["Mia"]).',
          "Output should be 95.",
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "list-comprehensions",
    title: "Expressive One-Line Lists",
    explanation:
      "A list comprehension builds a new list in one line using [transform for item in sequence if condition]. It replaces multi-line append loops cleanly.",
    levels: [
      {
        levelNumber: 1,
        title: "Predict the Doubled List",
        prompt: "What does this list comprehension print?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode: "nums = [1, 2, 3]\ndoubled = [n * 2 for n in nums]\nprint(doubled)",
        solutionCode: "[2, 4, 6]",
        config: {
          options: ["[1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "6"],
          correctAnswer: "[2, 4, 6]",
        },
        hints: [
          "Each n in [1, 2, 3] is multiplied by 2.",
          "1*2=2, 2*2=4, 3*2=6.",
          "Output is [2, 4, 6].",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 2,
        title: "Filter Even Numbers",
        prompt: "Fill in the blank to keep only numbers divisible by 2.",
        gameType: "FILL_BLANK",
        difficulty: 2,
        starterCode:
          "nums = [1, 2, 3, 4]\nevens = [n for n in nums ___ n % 2 == 0]\nprint(evens)",
        solutionCode:
          "nums = [1, 2, 3, 4]\nevens = [n for n in nums if n % 2 == 0]\nprint(evens)",
        config: {
          blanks: ["if"],
          wordBank: ["if", "while", "elif", "where"],
          expectedOutput: "[2, 4]",
        },
        hints: [
          "A filter condition at the end of a comprehension uses one keyword.",
          "Use the keyword if.",
          "[n for n in nums if n % 2 == 0]",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 3,
        title: "Square Numbers Challenge",
        prompt:
          "Use a list comprehension to build squares = [1, 4, 9, 16] from nums = [1, 2, 3, 4] and print squares.",
        gameType: "CODE_CHALLENGE",
        difficulty: 3,
        starterCode: "nums = [1, 2, 3, 4]\n# Build squares using a list comprehension\n",
        solutionCode: "nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums]\nprint(squares)",
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "[1, 4, 9, 16]",
              description: "Prints [1, 4, 9, 16]",
            },
          ],
        },
        hints: [
          "Start with squares = [ ... for n in nums].",
          "Use n * n (or n ** 2) as the expression.",
          "print(squares) outputs [1, 4, 9, 16].",
        ],
        xpReward: 30,
      },
    ],
  },
  {
    topicSlug: "defining-functions",
    title: "Reusable Code Blocks with def",
    explanation:
      "Functions bundle steps under a friendly name using def my_func():. Call the function anytime instead of repeating yourself.",
    levels: [
      {
        levelNumber: 1,
        title: "Order the Function",
        prompt: "Arrange the lines to define greet() and then call it.",
        gameType: "DRAG_DROP",
        difficulty: 1,
        solutionCode: 'def greet():\n    print("Hi coder!")\ngreet()',
        config: {
          lines: ["greet()", '    print("Hi coder!")', "def greet():"],
          correctOrder: [2, 1, 0],
        },
        hints: [
          "Define a function with def before calling it.",
          'The indented print("Hi coder!") goes inside def greet():. ',
          "Call greet() at the end.",
        ],
        xpReward: 15,
      },
      {
        levelNumber: 2,
        title: "Fix the Missing Colon",
        prompt: "Fix the SyntaxError in this function definition.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: 'def cheer()\n    print("Go Python!")\ncheer()',
        solutionCode: 'def cheer():\n    print("Go Python!")\ncheer()',
        config: {
          testCases: [
            { input: "", expectedOutput: "Go Python!", description: "Prints Go Python!" },
          ],
        },
        hints: [
          "Look at the end of line 1: def cheer().",
          "Function headers always end with a colon (:).",
          "Change line 1 to def cheer():",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Double Return Challenge",
        prompt:
          "Define a function double(x) that returns x * 2, then print double(6).",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: "# Define double(x) below\n\nprint(double(6))",
        solutionCode: "def double(x):\n    return x * 2\n\nprint(double(6))",
        config: {
          testCases: [
            { input: "", expectedOutput: "12", description: "Prints 12" },
          ],
        },
        hints: [
          "Start with def double(x):",
          "Inside, indent 4 spaces and write return x * 2.",
          "print(double(6)) prints 12.",
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "lambda",
    title: "Compact One-Line Lambdas",
    explanation:
      "A lambda is a small anonymous function written as lambda inputs: expression. It is handy for quick sorting keys without writing a full def block.",
    levels: [
      {
        levelNumber: 1,
        title: "Predict Lambda Result",
        prompt: "What does this snippet print?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode: "add_ten = lambda x: x + 10\nprint(add_ten(5))",
        solutionCode: "15",
        config: {
          options: ["5", "10", "15", "Error"],
          correctAnswer: "15",
        },
        hints: [
          "add_ten takes x and returns x + 10.",
          "Calling add_ten(5) calculates 5 + 10.",
          "Output is 15.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 2,
        title: "Remove the Extra Return",
        prompt: "Fix the SyntaxError inside this lambda function.",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode: "square = lambda n: return n * n\nprint(square(4))",
        solutionCode: "square = lambda n: n * n\nprint(square(4))",
        config: {
          testCases: [
            { input: "", expectedOutput: "16", description: "Prints 16" },
          ],
        },
        hints: [
          "Lambdas automatically return the expression after the colon.",
          "Remove the keyword return.",
          "square = lambda n: n * n",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 3,
        title: "Sort by Second Item",
        prompt:
          "Use sorted() with a lambda key so items sort by score (second element) and print the result.",
        gameType: "CODE_CHALLENGE",
        difficulty: 3,
        starterCode:
          'scores = [("Kai", 30), ("Ada", 10), ("Leo", 20)]\n# Sort by score ascending using key=lambda ...\n',
        solutionCode:
          'scores = [("Kai", 30), ("Ada", 10), ("Leo", 20)]\nprint(sorted(scores, key=lambda item: item[1]))',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "[('Ada', 10), ('Leo', 20), ('Kai', 30)]",
              description: "Sorts tuples by score ascending",
            },
          ],
        },
        hints: [
          "Each tuple item has name at item[0] and score at item[1].",
          "Pass key=lambda item: item[1] to sorted(scores, ...).",
          "Wrap sorted(...) inside print(...).",
        ],
        xpReward: 30,
      },
    ],
  },
  {
    topicSlug: "recursion",
    title: "Functions Calling Themselves",
    explanation:
      "Recursion solves a problem by breaking it into a smaller version of itself until it hits a base case that stops. Always define the base case first so it never loops forever.",
    levels: [
      {
        levelNumber: 1,
        title: "Order the Recursive Countdown",
        prompt: "Arrange the lines so countdown(n) stops when n <= 0.",
        gameType: "DRAG_DROP",
        difficulty: 2,
        solutionCode:
          'def countdown(n):\n    if n <= 0:\n        print("Go!")\n        return\n    print(n)\n    countdown(n - 1)',
        config: {
          lines: [
            "    print(n)",
            '        print("Go!")',
            "def countdown(n):",
            "    countdown(n - 1)",
            "        return",
            "    if n <= 0:",
          ],
          correctOrder: [2, 5, 1, 4, 0, 3],
        },
        hints: [
          "Start with def countdown(n): followed by the base case if n <= 0:.",
          'Inside if n <= 0:, print("Go!") then return.',
          "After the base case, print(n) and call countdown(n - 1).",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 2,
        title: "Fix the Infinite Recursion",
        prompt:
          "Fix the recursive step so sum_down(3) returns 6 (3 + 2 + 1) instead of RecursionError.",
        gameType: "BUG_HUNTER",
        difficulty: 3,
        starterCode:
          "def sum_down(n):\n    if n <= 0:\n        return 0\n    return n + sum_down(n)\nprint(sum_down(3))",
        solutionCode:
          "def sum_down(n):\n    if n <= 0:\n        return 0\n    return n + sum_down(n - 1)\nprint(sum_down(3))",
        config: {
          testCases: [
            { input: "", expectedOutput: "6", description: "Prints 6" },
          ],
        },
        hints: [
          "Look at line 4: sum_down(n) calls itself with the exact same n!",
          "Shrink the input toward 0 each time.",
          "Change sum_down(n) to sum_down(n - 1).",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 3,
        title: "Recursive Factorial",
        prompt:
          "Write fact(n) returning 1 when n <= 1, else n * fact(n - 1), and print fact(4).",
        gameType: "CODE_CHALLENGE",
        difficulty: 3,
        starterCode: "# Define recursive fact(n) below\n\nprint(fact(4))",
        solutionCode:
          "def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nprint(fact(4))",
        config: {
          testCases: [
            { input: "", expectedOutput: "24", description: "4! equals 24" },
          ],
        },
        hints: [
          "Base case: if n <= 1: return 1.",
          "Recursive case: return n * fact(n - 1).",
          "fact(4) is 4 * 3 * 2 * 1 = 24.",
        ],
        xpReward: 30,
      },
    ],
  },
  {
    topicSlug: "error-handling",
    title: "Graceful Recovery with try / except",
    explanation:
      "Wrap risky code (like converting user text to a number) in try: and handle errors safely in except: so your app gives a helpful message instead of crashing.",
    levels: [
      {
        levelNumber: 1,
        title: "Predict the Caught Error",
        prompt: "What does this try/except block print?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode:
          'try:\n    num = int("abc")\n    print(num)\nexcept ValueError:\n    print("Please enter digits!")',
        solutionCode: "Please enter digits!",
        config: {
          options: ["abc", "Please enter digits!", "0", "Crashes with ValueError"],
          correctAnswer: "Please enter digits!",
        },
        hints: [
          'int("abc") raises a ValueError inside the try block.',
          "Python jumps immediately to except ValueError:.",
          'It prints "Please enter digits!".',
        ],
        xpReward: 20,
      },
      {
        levelNumber: 2,
        title: "Complete the Safe Divider",
        prompt: "Fill in the missing keyword to catch division by zero.",
        gameType: "FILL_BLANK",
        difficulty: 2,
        starterCode:
          'try:\n    print(10 / 0)\n___ ZeroDivisionError:\n    print("Cannot divide by zero")',
        solutionCode:
          'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")',
        config: {
          blanks: ["except"],
          wordBank: ["except", "catch", "error", "else"],
          expectedOutput: "Cannot divide by zero",
        },
        hints: [
          "Python uses except (not catch) after a try block.",
          "Line 3: except ZeroDivisionError:",
          "It prints Cannot divide by zero.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Safe Integer Parser",
        prompt:
          "Write a try/except around int(\"oops\") that prints Invalid number on ValueError.",
        gameType: "CODE_CHALLENGE",
        difficulty: 2,
        starterCode: 'raw = "oops"\n# Safely convert raw with try/except\n',
        solutionCode:
          'raw = "oops"\ntry:\n    print(int(raw))\nexcept ValueError:\n    print("Invalid number")',
        config: {
          testCases: [
            {
              input: "",
              expectedOutput: "Invalid number",
              description: "Catches ValueError and prints Invalid number",
            },
          ],
        },
        hints: [
          "Put print(int(raw)) inside try:.",
          'Add except ValueError: with print("Invalid number").',
          "Verify exact spelling: Invalid number.",
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "classes-and-objects",
    title: "Blueprints with Classes & Objects",
    explanation:
      "A class is a blueprint (like a Pet design) and an object is a real thing built from it (like your dog Pixel). Methods are functions living inside the class.",
    levels: [
      {
        levelNumber: 1,
        title: "Read an Object Attribute",
        prompt: "What does this class snippet print?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 1,
        starterCode:
          'class Pet:\n    kind = "Cat"\n\nmy_pet = Pet()\nprint(my_pet.kind)',
        solutionCode: "Cat",
        config: {
          options: ["Pet", "Cat", "my_pet", "Error"],
          correctAnswer: "Cat",
        },
        hints: [
          "my_pet is an object created from Pet().",
          'my_pet.kind reads the class attribute "Cat".',
          "Output is Cat.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 2,
        title: "Fix the Missing self Parameter",
        prompt: "Fix the TypeError when calling robot.wave().",
        gameType: "BUG_HUNTER",
        difficulty: 2,
        starterCode:
          'class Robot:\n    def wave():\n        print("Beep!")\n\nbot = Robot()\nbot.wave()',
        solutionCode:
          'class Robot:\n    def wave(self):\n        print("Beep!")\n\nbot = Robot()\nbot.wave()',
        config: {
          testCases: [
            { input: "", expectedOutput: "Beep!", description: "Prints Beep!" },
          ],
        },
        hints: [
          "Methods inside a class automatically receive the object itself as their first parameter.",
          "Add self inside def wave(self):",
          "bot.wave() will then print Beep!.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 3,
        title: "Mini Adventure: Pet Class Builder",
        prompt:
          'Build a Pet class with __init__(self, name) storing self.name, and a speak(self) method printing "<name> says Hi!". Create Pet("Pixel") and call .speak().',
        gameType: "MINI_ADVENTURE",
        difficulty: 3,
        starterCode:
          'class Pet:\n    def __init__(self, name):\n        self.name = name\n    # Add speak(self) below\n\np = Pet("Pixel")\np.speak()',
        solutionCode:
          'class Pet:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        print(f"{self.name} says Hi!")\n\np = Pet("Pixel")\np.speak()',
        config: {
          adventureTheme: "pet-builder",
          adventureGoal: "Bring Pixel the Pet to life!",
          testCases: [
            {
              input: "",
              expectedOutput: "Pixel says Hi!",
              description: "Prints Pixel says Hi!",
            },
          ],
        },
        hints: [
          "Define def speak(self): indented inside class Pet.",
          'Inside speak, use print(f"{self.name} says Hi!").',
          "p.speak() should output Pixel says Hi!.",
        ],
        xpReward: 30,
      },
    ],
  },
  {
    topicSlug: "decorators",
    title: "Wrapping Functions with @Decorators",
    explanation:
      "A decorator wraps a function to add extra steps before or after it runs, using the clean @decorator_name syntax right above def.",
    levels: [
      {
        levelNumber: 1,
        title: "Predict the Decorated Output",
        prompt: "What prints when run_task() is called?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode:
          'def banner(fn):\n    def wrapper():\n        print("Start")\n        fn()\n    return wrapper\n\n@banner\ndef run_task():\n    print("Done")\n\nrun_task()',
        solutionCode: "Start\nDone",
        config: {
          options: ["Done", "Start", "Start then Done (two lines)", "Error"],
          correctAnswer: "Start then Done (two lines)",
        },
        hints: [
          "@banner replaces run_task with wrapper.",
          'wrapper prints "Start", then calls the original fn() which prints "Done".',
          "So it prints Start followed by Done.",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 2,
        title: "Return the Wrapper Function",
        prompt:
          "Fix the bug! banner calls wrapper() immediately instead of returning the wrapper function.",
        gameType: "BUG_HUNTER",
        difficulty: 3,
        starterCode:
          'def banner(fn):\n    def wrapper():\n        print("Hi")\n        fn()\n    return wrapper()\n\n@banner\ndef say():\n    print("Py")\n\nsay()',
        solutionCode:
          'def banner(fn):\n    def wrapper():\n        print("Hi")\n        fn()\n    return wrapper\n\n@banner\ndef say():\n    print("Py")\n\nsay()',
        config: {
          testCases: [
            { input: "", expectedOutput: "Hi\nPy", description: "Prints Hi then Py" },
          ],
        },
        hints: [
          "Look at line 5: return wrapper() has parentheses.",
          "Return the function object itself without calling it.",
          "Change line 5 to return wrapper",
        ],
        xpReward: 30,
      },
      {
        levelNumber: 3,
        title: "Apply @shout Decorator",
        prompt:
          "Fill in the decorator line above hello() so it prints READY! before Hello.",
        gameType: "FILL_BLANK",
        difficulty: 2,
        starterCode:
          'def shout(fn):\n    def wrapper():\n        print("READY!")\n        fn()\n    return wrapper\n\n___\ndef hello():\n    print("Hello")\n\nhello()',
        solutionCode:
          'def shout(fn):\n    def wrapper():\n        print("READY!")\n        fn()\n    return wrapper\n\n@shout\ndef hello():\n    print("Hello")\n\nhello()',
        config: {
          blanks: ["@shout"],
          wordBank: ["@shout", "@wrapper", "shout()", "def shout"],
          expectedOutput: "READY!\nHello",
        },
        hints: [
          "Decorators start with @ followed by the decorator function name.",
          "Use @shout right above def hello():.",
          "@shout wraps hello cleanly.",
        ],
        xpReward: 25,
      },
    ],
  },
  {
    topicSlug: "generators",
    title: "Lazy Sequences with yield",
    explanation:
      "A generator function uses yield instead of return to produce values one at a time on demand, saving memory on large streams.",
    levels: [
      {
        levelNumber: 1,
        title: "Yield Next Value",
        prompt: "What does next(g) print the first time it is called?",
        gameType: "OUTPUT_PREDICTOR",
        difficulty: 2,
        starterCode:
          "def nums():\n    yield 10\n    yield 20\n\ng = nums()\nprint(next(g))",
        solutionCode: "10",
        config: {
          options: ["[10, 20]", "10", "20", "Error"],
          correctAnswer: "10",
        },
        hints: [
          "Generators pause at the first yield.",
          "The first yield produces 10.",
          "Output is 10.",
        ],
        xpReward: 20,
      },
      {
        levelNumber: 2,
        title: "Use yield Instead of return",
        prompt: "Fill in the blank so gen() yields 1 and 2 in a loop.",
        gameType: "FILL_BLANK",
        difficulty: 2,
        starterCode:
          "def gen():\n    for i in [1, 2]:\n        ___ i\n\nfor x in gen():\n    print(x)",
        solutionCode:
          "def gen():\n    for i in [1, 2]:\n        yield i\n\nfor x in gen():\n    print(x)",
        config: {
          blanks: ["yield"],
          wordBank: ["yield", "return", "print", "break"],
          expectedOutput: "1\n2",
        },
        hints: [
          "return would stop after 1; we want a generator.",
          "Use yield i inside the loop.",
          "It prints 1 then 2.",
        ],
        xpReward: 25,
      },
      {
        levelNumber: 3,
        title: "Build a Countdown Generator",
        prompt:
          "Write a generator count_two() that yields 2 then 1, and print list(count_two()).",
        gameType: "CODE_CHALLENGE",
        difficulty: 3,
        starterCode: "# Define count_two() generator below\n\nprint(list(count_two()))",
        solutionCode:
          "def count_two():\n    yield 2\n    yield 1\n\nprint(list(count_two()))",
        config: {
          testCases: [
            { input: "", expectedOutput: "[2, 1]", description: "Prints [2, 1]" },
          ],
        },
        hints: [
          "Define def count_two(): with yield 2 and yield 1.",
          "list(count_two()) collects all yielded values.",
          "Output should be [2, 1].",
        ],
        xpReward: 30,
      },
    ],
  },
];
