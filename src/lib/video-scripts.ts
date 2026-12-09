export interface VideoScriptSection {
  stage: "Hook" | "Analogy" | "Code Example" | "Common Mistake" | "Recap";
  timestamp: string;
  narration: string;
  caption: string;
  codeSnippet?: string;
}

export interface DifficultTopicVideoScript {
  topicSlug: string;
  title: string;
  durationSec: number;
  provider: "youtube" | "vimeo" | "cloudflare";
  embedUrl: string;
  sections: VideoScriptSection[];
}

export const DIFFICULT_VIDEO_SCRIPTS: DifficultTopicVideoScript[] = [
  {
    topicSlug: "list-comprehensions",
    title: "Visual Guide: List Comprehensions",
    durationSec: 165,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/AhSvFS02820",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "Tired of writing four lines of loop boilerplate just to double a list of numbers? Python lets you do it in a single crystal-clear line.",
        caption: "Write list transformations in one readable Python line.",
      },
      {
        stage: "Analogy",
        timestamp: "0:25",
        narration:
          "Think of a factory conveyor belt: items enter from the right, pass through an optional quality filter, get transformed, and drop straight into a new box.",
        caption: "Conveyor belt: take item -> optional filter -> transform -> new list.",
      },
      {
        stage: "Code Example",
        timestamp: "0:55",
        narration:
          "Put the output expression first, then the for-loop, then an optional if filter inside square brackets.",
        caption: "[expression for item in sequence if condition]",
        codeSnippet:
          "prices = [10, 25, 40]\ndiscounted = [p * 0.8 for p in prices if p >= 20]\nprint(discounted)  # [20.0, 32.0]",
      },
      {
        stage: "Common Mistake",
        timestamp: "1:45",
        narration:
          "Beginners often put a filtering if BEFORE the for keyword. Remember: a lone filter if goes at the end; if-else goes before for.",
        caption: "Single filter 'if' goes at the end, after 'for'.",
      },
      {
        stage: "Recap",
        timestamp: "2:20",
        narration:
          "Pattern: [transform for item in list if check]. Keep comprehensions short so they stay easy for humans to read!",
        caption: "Keep comprehensions concise and readable.",
      },
    ],
  },
  {
    topicSlug: "lambda",
    title: "Visual Guide: Lambda Functions",
    durationSec: 150,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/25ovCm9jKfA",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "Ever needed a tiny one-line function just for sorting a list, without naming it forever with def?",
        caption: "Tiny anonymous functions for quick one-off jobs.",
      },
      {
        stage: "Analogy",
        timestamp: "0:25",
        narration:
          "A def function is like a printed recipe card you file away. A lambda is a sticky note you write on the spot for a single task.",
        caption: "def = permanent recipe card; lambda = quick sticky note.",
      },
      {
        stage: "Code Example",
        timestamp: "0:50",
        narration:
          "Write lambda, its inputs, a colon, and the single expression to return automatically.",
        caption: "lambda inputs: returned_expression",
        codeSnippet:
          'players = [("Ada", 95), ("Leo", 120)]\nplayers.sort(key=lambda p: p[1])\nprint(players)',
      },
      {
        stage: "Common Mistake",
        timestamp: "1:35",
        narration:
          "Don't write the word return inside a lambda! Whatever expression follows the colon is already returned.",
        caption: "Never use 'return' inside a lambda.",
      },
      {
        stage: "Recap",
        timestamp: "2:05",
        narration:
          "Use lambda for short inline keys in sort(), map(), or filter() — and switch to def whenever logic spans more than one step.",
        caption: "Short inline job -> lambda. Multi-step logic -> def.",
      },
    ],
  },
  {
    topicSlug: "recursion",
    title: "Visual Guide: Recursion",
    durationSec: 210,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/ngCos392W4w",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "How can a function solve a giant puzzle by calling itself without getting trapped forever?",
        caption: "Solving big problems by shrinking them step by step.",
      },
      {
        stage: "Analogy",
        timestamp: "0:30",
        narration:
          "Imagine opening Russian nesting dolls: each doll holds a slightly smaller doll until you reach the tiny solid doll in the center where you stop.",
        caption: "Nesting dolls: shrink the problem until you hit the smallest doll.",
      },
      {
        stage: "Code Example",
        timestamp: "1:05",
        narration:
          "Every recursive function needs two parts: a base case that stops, and a recursive step moving closer to that base case.",
        caption: "Base case stops; recursive case shrinks.",
        codeSnippet:
          "def countdown(n):\n    if n <= 0:\n        print('Go!')\n        return\n    print(n)\n    countdown(n - 1)",
      },
      {
        stage: "Common Mistake",
        timestamp: "2:15",
        narration:
          "Forgetting the base case — or calling countdown(n) instead of countdown(n - 1) — causes RecursionError!",
        caption: "Always move closer to the base case to avoid RecursionError.",
      },
      {
        stage: "Recap",
        timestamp: "2:55",
        narration:
          "Write the stopping condition first, then call the function on a smaller input.",
        caption: "1. Base case first. 2. Smaller recursive step.",
      },
    ],
  },
  {
    topicSlug: "inheritance",
    title: "Visual Guide: Inheritance",
    durationSec: 195,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/RSl87lqOXDE",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "Building Dogs, Cats, and Birds in a game? Don't copy-paste the same health and name code three times!",
        caption: "Share common traits without copying code.",
      },
      {
        stage: "Analogy",
        timestamp: "0:30",
        narration:
          "Think of a basic Smartphone blueprint. A GamingPhone inherits calling and battery life from Smartphone, then adds shoulder triggers.",
        caption: "Child class inherits parent features and adds its own.",
      },
      {
        stage: "Code Example",
        timestamp: "1:05",
        narration:
          "Put the parent class inside parentheses after the child class name, and use super().__init__() to run the parent setup.",
        caption: "class Child(Parent): + super().__init__(...)",
        codeSnippet:
          "class Pet:\n    def __init__(self, name):\n        self.name = name\n\nclass Dog(Pet):\n    def speak(self):\n        return f'{self.name} says Woof!'",
      },
      {
        stage: "Common Mistake",
        timestamp: "2:10",
        narration:
          "Overriding __init__ in the child class without calling super().__init__() skips setting the parent's attributes.",
        caption: "Remember super().__init__() when customizing child __init__.",
      },
      {
        stage: "Recap",
        timestamp: "2:45",
        narration:
          "Inheritance models an 'is-a' relationship: a Dog is a Pet, reusing Pet code cleanly.",
        caption: "Parent holds shared traits; child specializes.",
      },
    ],
  },
  {
    topicSlug: "polymorphism",
    title: "Visual Guide: Polymorphism",
    durationSec: 180,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/tV-2r7wH2kA",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "What if one loop could tell Dogs, Cats, and Robots to speak() — and each responds in its own unique way?",
        caption: "Same method name, different behavior per object.",
      },
      {
        stage: "Analogy",
        timestamp: "0:28",
        narration:
          "Think of a universal Play button: pressing Play on a Music app plays audio, while pressing Play on a Game launches a level.",
        caption: "One 'Play' button interface, tailored actions behind it.",
      },
      {
        stage: "Code Example",
        timestamp: "0:58",
        narration:
          "Give different classes the same method name, like speak(), so callers don't need if/elif type checks.",
        caption: "Call pet.speak() uniformly across classes.",
        codeSnippet:
          "class Cat:\n    def speak(self): return 'Meow'\nclass Duck:\n    def speak(self): return 'Quack'\n\nfor animal in [Cat(), Duck()]:\n    print(animal.speak())",
      },
      {
        stage: "Common Mistake",
        timestamp: "1:55",
        narration:
          "Using mismatched method names like cat_talk() and duck_quack() forces messy if/elif chains everywhere.",
        caption: "Keep method names consistent across related classes.",
      },
      {
        stage: "Recap",
        timestamp: "2:30",
        narration:
          "Polymorphism means 'many forms': share one clean method name so your code stays flexible.",
        caption: "Same interface, custom behavior per class.",
      },
    ],
  },
  {
    topicSlug: "encapsulation",
    title: "Visual Guide: Encapsulation",
    durationSec: 185,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/nR2w4v9j5gA",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "What stops someone from accidentally setting a player's bank balance to -9999 from outside the class?",
        caption: "Protect internal object state from invalid edits.",
      },
      {
        stage: "Analogy",
        timestamp: "0:30",
        narration:
          "An ATM lets you deposit or withdraw through safe buttons — you can't reach inside the cash drawer and overwrite the counter.",
        caption: "Use safe methods instead of exposing raw internals.",
      },
      {
        stage: "Code Example",
        timestamp: "1:00",
        narration:
          "In Python, prefix internal attributes with _ (or __) and validate updates inside methods or @property setters.",
        caption: "Use _balance + validation methods.",
        codeSnippet:
          "class Wallet:\n    def __init__(self):\n        self._coins = 0\n    def add_coins(self, amount):\n        if amount > 0:\n            self._coins += amount",
      },
      {
        stage: "Common Mistake",
        timestamp: "2:00",
        narration:
          "Remember _coins is a convention signaling 'hands off from outside'; validate changes through methods so rules always hold.",
        caption: "Always validate inputs inside class methods.",
      },
      {
        stage: "Recap",
        timestamp: "2:35",
        narration:
          "Encapsulation bundles data and safe rules together so objects stay valid.",
        caption: "Bundle data + validation inside the class.",
      },
    ],
  },
  {
    topicSlug: "decorators",
    title: "Visual Guide: Decorators",
    durationSec: 210,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/FsAPt_9Bf3U",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "How do frameworks like Flask or FastAPI add login checks or timing to dozens of functions with one @ line?",
        caption: "Add reusable superpowers with @decorator syntax.",
      },
      {
        stage: "Analogy",
        timestamp: "0:30",
        narration:
          "Wrapping a gift box: the gift inside stays the same, while the wrapping paper adds a bow before you open it.",
        caption: "A decorator wraps an existing function with extra steps.",
      },
      {
        stage: "Code Example",
        timestamp: "1:05",
        narration:
          "A decorator takes a function, defines an inner wrapper that runs before/after it, and returns the wrapper.",
        caption: "@announce wraps greet() cleanly.",
        codeSnippet:
          "def announce(fn):\n    def wrapper():\n        print('Starting!')\n        fn()\n    return wrapper\n\n@announce\ndef greet():\n    print('Hello!')",
      },
      {
        stage: "Common Mistake",
        timestamp: "2:20",
        narration:
          "Writing return wrapper() with parentheses runs it immediately instead of returning the wrapper function itself!",
        caption: "Return 'wrapper' without parentheses.",
      },
      {
        stage: "Recap",
        timestamp: "2:55",
        narration:
          "@my_decorator above def func(): is shorthand for func = my_decorator(func).",
        caption: "@decorator wraps functions cleanly without duplicating code.",
      },
    ],
  },
  {
    topicSlug: "generators",
    title: "Visual Guide: Generators",
    durationSec: 190,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/bD05uGo_sVI",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "Need to read a million-line log file without crashing your laptop's memory? Generators produce items one at a time!",
        caption: "Stream huge sequences lazily with yield.",
      },
      {
        stage: "Analogy",
        timestamp: "0:28",
        narration:
          "Buying 1,000 pancakes upfront fills the whole kitchen. A chef making one fresh pancake each time you ask uses almost zero table space.",
        caption: "Return = all at once; yield = one fresh item on demand.",
      },
      {
        stage: "Code Example",
        timestamp: "1:00",
        narration:
          "Replace return with yield inside a function. Python pauses right at yield and resumes on the next loop step.",
        caption: "yield pauses and resumes state automatically.",
        codeSnippet:
          "def count_up(limit):\n    n = 1\n    while n <= limit:\n        yield n\n        n += 1\n\nfor num in count_up(3):\n    print(num)",
      },
      {
        stage: "Common Mistake",
        timestamp: "2:05",
        narration:
          "A generator can only be looped through once! If you need the values twice, convert it or call the generator function again.",
        caption: "Generators exhaust after one pass.",
      },
      {
        stage: "Recap",
        timestamp: "2:40",
        narration:
          "Use yield whenever you want memory-friendly, lazy sequences.",
        caption: "yield = memory-friendly lazy iteration.",
      },
    ],
  },
  {
    topicSlug: "iterators",
    title: "Visual Guide: Iterators",
    durationSec: 185,
    provider: "youtube",
    embedUrl: "https://www.youtube.com/embed/jTYiNjvnHZY",
    sections: [
      {
        stage: "Hook",
        timestamp: "0:00",
        narration:
          "Ever wondered what Python's for-loop actually does behind the scenes on lists, strings, and files?",
        caption: "Peek under the hood of every Python for-loop.",
      },
      {
        stage: "Analogy",
        timestamp: "0:25",
        narration:
          "A book is an iterable; a bookmark is the iterator that remembers your exact page and moves forward one page when you call next().",
        caption: "Iterable = book. Iterator = bookmark advancing with next().",
      },
      {
        stage: "Code Example",
        timestamp: "0:55",
        narration:
          "Call iter() to get an iterator, and next() to fetch the next item until StopIteration signals the end.",
        caption: "iter(collection) + next(iterator)",
        codeSnippet:
          "nums = [10, 20]\nit = iter(nums)\nprint(next(it))  # 10\nprint(next(it))  # 20",
      },
      {
        stage: "Common Mistake",
        timestamp: "1:55",
        narration:
          "Calling next() past the last item raises StopIteration — which is why for-loops handle StopIteration automatically for you.",
        caption: "StopIteration marks the end of an iterator.",
      },
      {
        stage: "Recap",
        timestamp: "2:30",
        narration:
          "Iterables implement __iter__(); iterators implement both __iter__() and __next__().",
        caption: "Every for-loop runs on iter() and next().",
      },
    ],
  },
];

export function getVideoScriptBySlug(
  slug: string
): DifficultTopicVideoScript | undefined {
  return DIFFICULT_VIDEO_SCRIPTS.find((v) => v.topicSlug === slug);
}

export function formatVideoTranscript(script: DifficultTopicVideoScript): string {
  return script.sections
    .map((s) => `[${s.timestamp}] ${s.stage}: ${s.narration}`)
    .join("\n\n");
}
