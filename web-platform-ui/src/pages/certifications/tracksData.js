export const CERTIFICATION_TRACKS = [
  {
    id: 'react',
    title: 'Frontend Developer (React)',
    category: 'Frontend & Web Development',
    level: 'Intermediate',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['React', 'JavaScript (ES6+)', 'CSS & Flexbox/Grid', 'State Management'],
    description: 'It covers topics like React Components, Hooks, State Management, Event Handling, and CSS Styling for modern web applications.',
    sections: [
      { name: 'React Project', count: 1, type: 'Frontend Project' },
      { name: 'JavaScript Coding', count: 1, type: 'Algorithmic Coding' },
      { name: 'CSS MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'q1',
        title: 'React: Employee Information Filter',
        category: 'React Project',
        type: 'coding',
        tag: 'Frontend',
        difficulty: 'Medium',
        description: `Implement an Employee Information component in React that displays a filterable list of employees by department and name search.

### Requirements:
1. Render a search text input with \`id="search-input"\` to filter employees by name (case-insensitive).
2. Render a department select dropdown with \`id="dept-select"\` containing options: "All", "Engineering", "Design", "Marketing".
3. Render employee cards showing name, department, and role.
4. If no employees match the criteria, display an element with \`id="empty-state"\` containing "No employees found".`,
        inputFormat: 'None. Props passed to Component: `employees` (Array of objects).',
        outputFormat: 'DOM elements according to filtered state.',
        constraints: 'employees array size <= 100.',
        starterCode: {
          javascript: `import React, { useState } from 'react';

export default function EmployeeFilter({ employees = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [department, setDepartment] = useState('All');

  // Write your React component logic here

  return (
    <div className="employee-filter">
      {/* Implement search input and employee list */}
    </div>
  );
}`
        },
        sampleInput: 'Search: "Alice", Department: "Engineering"',
        sampleOutput: 'Rendered list with 1 matching employee card.',
        testCases: [
          { input: 'Filter by name "John"', expectedOutput: 'Passed: 2 items rendered' },
          { input: 'Filter by department "Design"', expectedOutput: 'Passed: 1 item rendered' }
        ]
      },
      {
        id: 'q2',
        title: 'JavaScript: Data Finder & Grouping',
        category: 'JavaScript Coding',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Write a function \`groupAndSum(transactions)\` that takes an array of transaction objects and returns an object grouping total amounts by user.

### Input Format:
Array of objects: \`[{ userId: 1, amount: 100 }, { userId: 2, amount: 50 }, { userId: 1, amount: 200 }]\`

### Output Format:
Object mapping userId to total amount: \`{ "1": 300, "2": 50 }\``,
        inputFormat: 'JSON string array of transactions from stdin.',
        outputFormat: 'JSON object representing total grouped amounts.',
        constraints: '1 <= transactions.length <= 10^5',
        starterCode: {
          javascript: `function groupAndSum(transactions) {
  // Write your code here

}`
        },
        sampleInput: '[{"userId":1,"amount":100},{"userId":2,"amount":50},{"userId":1,"amount":200}]',
        sampleOutput: '{"1":300,"2":50}',
        testCases: [
          { input: '[{"userId":1,"amount":100},{"userId":2,"amount":50}]', expectedOutput: '{"1":100,"2":50}' }
        ]
      },
      {
        id: 'q3',
        title: 'CSS Animation & Transitions',
        category: 'CSS MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Which CSS property specifies how intermediate values of a transition are calculated for smooth animations?',
        options: [
          'transition-timing-function',
          'animation-fill-mode',
          'transition-duration',
          'transform-origin'
        ],
        correctOptionIndex: 0,
        explanation: '`transition-timing-function` determines the speed curve of a transition effect (e.g. ease-in-out, linear, cubic-bezier).'
      },
      {
        id: 'q4',
        title: 'CSS Layout & Flexbox Positioning',
        category: 'CSS MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'In a Flexbox container with `flex-direction: row`, which property aligns flex items along the main horizontal axis?',
        options: [
          'justify-content',
          'align-items',
          'align-content',
          'flex-wrap'
        ],
        correctOptionIndex: 0,
        explanation: '`justify-content` defines how flex items are distributed along the main axis of the flex container.'
      }
    ]
  },
  {
    id: 'python',
    title: 'Python Developer Certification',
    category: 'Backend & Data Science',
    level: 'Basic to Intermediate',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['Python 3.x', 'Data Structures', 'OOP in Python', 'List Comprehensions', 'Generators'],
    description: 'Assesses core Python proficiency including control structures, object-oriented concepts, dictionary & list manipulations, and algorithmic problem solving.',
    sections: [
      { name: 'Python Data Structures', count: 1, type: 'Algorithmic Coding' },
      { name: 'OOP Python Coding', count: 1, type: 'Object-Oriented Coding' },
      { name: 'Python Syntax & Logic MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'py_q1',
        title: 'Python: Word Frequency & Character Count',
        category: 'Python Data Structures',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Easy',
        description: `Write a Python function \`count_words(sentence)\` that takes a sentence string and returns a dictionary of unique lowercased words and their frequencies. Ignore punctuation (\`.,!?\`).

### Example:
Input: \`"Hello world, hello Python!"\`
Output: \`{"hello": 2, "world": 1, "python": 1}\``,
        inputFormat: 'A string representing a sentence.',
        outputFormat: 'Dictionary mapping words to frequencies.',
        constraints: 'Sentence length <= 1000 characters.',
        starterCode: {
          python: `def count_words(sentence):
    # Write your python code here
    pass`
        },
        sampleInput: 'Hello world, hello Python!',
        sampleOutput: "{'hello': 2, 'world': 1, 'python': 1}",
        testCases: [
          { input: 'Python is great. Python is fast.', expectedOutput: "{'python': 2, 'is': 2, 'great': 1, 'fast': 1}" }
        ]
      },
      {
        id: 'py_q2',
        title: 'Python: Bank Account Class Hierarchy',
        category: 'OOP Python Coding',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Create a Python class \`BankAccount\` with private attribute \`__balance\`, methods \`deposit(amount)\`, \`withdraw(amount)\`, and \`get_balance()\`.

### Requirements:
- \`deposit(amount)\`: Adds amount if > 0.
- \`withdraw(amount)\`: Subtracts amount if balance >= amount and amount > 0; returns True if successful, False otherwise.
- \`get_balance()\`: Returns current balance.`,
        inputFormat: 'Method invocations on BankAccount instance.',
        outputFormat: 'Integer/float balance values.',
        constraints: 'Balance >= 0',
        starterCode: {
          python: `class BankAccount:
    def __init__(self, initial_balance=0):
        # Write your code here
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass

    def get_balance(self):
        pass`
        },
        sampleInput: 'acc = BankAccount(100); acc.deposit(50); acc.withdraw(30); acc.get_balance()',
        sampleOutput: '120',
        testCases: [
          { input: 'Initial 100, withdraw 150', expectedOutput: 'False, Balance 100' }
        ]
      },
      {
        id: 'py_q3',
        title: 'Python Memory & Variable Scope',
        category: 'Python Syntax & Logic MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'What will be the output of `print([i for i in range(5) if i % 2 == 0])`?',
        options: [
          '[0, 2, 4]',
          '[1, 3]',
          '[0, 1, 2, 3, 4]',
          '[2, 4]'
        ],
        correctOptionIndex: 0,
        explanation: '`range(5)` produces numbers 0,1,2,3,4. The filter `i % 2 == 0` keeps even numbers [0, 2, 4].'
      },
      {
        id: 'py_q4',
        title: 'Python Decorators & Mutability',
        category: 'Python Syntax & Logic MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Which of the following data structures in Python is MUTABLE?',
        options: [
          'List',
          'Tuple',
          'String',
          'Frozenset'
        ],
        correctOptionIndex: 0,
        explanation: 'Lists are mutable in Python; Tuples, Strings, and Frozensets are immutable.'
      }
    ]
  },
  {
    id: 'java',
    title: 'Java Developer Certification',
    category: 'Enterprise & Backend Systems',
    level: 'Intermediate',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['Java 17/8', 'Object-Oriented Design', 'Collections Framework', 'Stream API', 'Exception Handling'],
    description: 'Validates proficiency in Java syntax, OOP principles, Collections, Streams, and algorithmic problem solving.',
    sections: [
      { name: 'Java Algorithmic Problem', count: 1, type: 'Algorithmic Coding' },
      { name: 'Java OOP Design', count: 1, type: 'Object-Oriented Coding' },
      { name: 'Java Core MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'java_q1',
        title: 'Java: Anagram Check & String Manipulation',
        category: 'Java Algorithmic Problem',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Easy',
        description: `Write a Java method \`isAnagram(String s, String t)\` inside class \`Solution\` that returns \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.`,
        inputFormat: 'Two strings s and t.',
        outputFormat: 'boolean true or false.',
        constraints: '1 <= s.length, t.length <= 5 * 10^4',
        starterCode: {
          java: `public class Solution {
    public static boolean isAnagram(String s, String t) {
        // Write your java code here
        return false;
    }
}`
        },
        sampleInput: 's = "anagram", t = "nagaram"',
        sampleOutput: 'true',
        testCases: [
          { input: 's = "rat", t = "car"', expectedOutput: 'false' }
        ]
      },
      {
        id: 'java_q2',
        title: 'Java: Custom Exception & Validation',
        category: 'Java OOP Design',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Implement a method \`validateAge(int age)\` that throws a custom checked exception \`InvalidAgeException\` if age is < 18 or > 100.`,
        inputFormat: 'Integer age.',
        outputFormat: 'Void if valid, throws InvalidAgeException if invalid.',
        constraints: '-100 <= age <= 200',
        starterCode: {
          java: `class InvalidAgeException extends Exception {
    public InvalidAgeException(String message) {
        super(message);
    }
}

public class Validator {
    public static void validateAge(int age) throws InvalidAgeException {
        // Write your validation code here
    }
}`
        },
        sampleInput: 'validateAge(25)',
        sampleOutput: 'Valid age processed',
        testCases: [
          { input: 'validateAge(15)', expectedOutput: 'InvalidAgeException thrown' }
        ]
      },
      {
        id: 'java_q3',
        title: 'Java Collections Framework',
        category: 'Java Core MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Which interface in Java Collections does NOT extend the `java.util.Collection` interface?',
        options: [
          'Map',
          'List',
          'Set',
          'Queue'
        ],
        correctOptionIndex: 0,
        explanation: '`java.util.Map` represents key-value pairs and does not extend `java.util.Collection`.'
      },
      {
        id: 'java_q4',
        title: 'Java Memory & Garbage Collection',
        category: 'Java Core MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Where are local variables declared inside a method stored in Java memory?',
        options: [
          'Stack memory',
          'Heap memory',
          'Metaspace',
          'Method area'
        ],
        correctOptionIndex: 0,
        explanation: 'Method parameters and local primitive variables are stored on the execution Thread Stack.'
      }
    ]
  },
  {
    id: 'c',
    title: 'C Programming Certification',
    category: 'System Programming',
    level: 'Basic',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['C Syntax', 'Pointers & Memory', 'Structures', 'Dynamic Memory Allocation (malloc/free)'],
    description: 'Tests foundational C language skills including pointers, array manipulations, memory management, and file I/O.',
    sections: [
      { name: 'C Pointers & Strings', count: 1, type: 'Algorithmic Coding' },
      { name: 'C Structs & Memory', count: 1, type: 'System Coding' },
      { name: 'C Fundamentals MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'c_q1',
        title: 'C: Reverse String In-Place',
        category: 'C Pointers & Strings',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Easy',
        description: `Write a C function \`void reverseString(char* str)\` that reverses a null-terminated string in-place using pointers.`,
        inputFormat: 'Null-terminated char array.',
        outputFormat: 'Reversed string in-place.',
        constraints: 'String length <= 1000.',
        starterCode: {
          c: `#include <stdio.h>
#include <string.h>

void reverseString(char* str) {
    // Write your C code here
}`
        },
        sampleInput: 'str = "SkillHub"',
        sampleOutput: '"buhllikS"',
        testCases: [
          { input: 'str = "hello"', expectedOutput: '"olleh"' }
        ]
      },
      {
        id: 'c_q2',
        title: 'C: Dynamic Array Resizing',
        category: 'C Structs & Memory',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Write a C program that allocates memory for an array of N integers using \`malloc\`, computes their sum, and frees the allocated memory.`,
        inputFormat: 'Integer N followed by N numbers.',
        outputFormat: 'Total integer sum.',
        constraints: '1 <= N <= 10^5',
        starterCode: {
          c: `#include <stdio.h>
#include <stdlib.h>

int computeSum(int* arr, int n) {
    // Write your C code here
    return 0;
}`
        },
        sampleInput: 'N = 5, arr = [10, 20, 30, 40, 50]',
        sampleOutput: '150',
        testCases: [
          { input: 'N = 3, arr = [5, 5, 5]', expectedOutput: '15' }
        ]
      },
      {
        id: 'c_q3',
        title: 'C Pointer Arithmetic',
        category: 'C Fundamentals MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'What is the correct format specifier to print a memory address in C using `printf`?',
        options: [
          '%p',
          '%d',
          '%x',
          '%addr'
        ],
        correctOptionIndex: 0,
        explanation: '`%p` is the standard format specifier used in C to print pointer values in hexadecimal representation.'
      },
      {
        id: 'c_q4',
        title: 'C Dynamic Memory',
        category: 'C Fundamentals MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Which C library function allocates dynamic memory and initializes all bytes to ZERO?',
        options: [
          'calloc()',
          'malloc()',
          'realloc()',
          'zalloc()'
        ],
        correctOptionIndex: 0,
        explanation: '`calloc(n, size)` allocates memory for `n` elements of size `size` and initializes all bits to zero.'
      }
    ]
  },
  {
    id: 'cpp',
    title: 'C++ Developer Certification',
    category: 'System & High-Performance Computing',
    level: 'Intermediate',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['C++ 17/20', 'STL (Vectors, Maps)', 'Pointers & Smart Pointers', 'RAII & Templates'],
    description: 'Covers Modern C++ features, Standard Template Library (STL), Object-Oriented Principles, memory management, and efficiency.',
    sections: [
      { name: 'C++ STL & Data Structures', count: 1, type: 'Algorithmic Coding' },
      { name: 'C++ OOP & Templates', count: 1, type: 'Modern C++' },
      { name: 'C++ Concepts MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'cpp_q1',
        title: 'C++: Top K Frequent Elements using STL',
        category: 'C++ STL & Data Structures',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Given an integer vector \`nums\` and an integer \`k\`, return the \`k\` most frequent elements using C++ \`unordered_map\` and \`priority_queue\`.`,
        inputFormat: 'vector<int>& nums, int k',
        outputFormat: 'vector<int> containing top k elements.',
        constraints: '1 <= nums.size() <= 10^5',
        starterCode: {
          cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        // Write your C++ code here
        return {};
    }
};`
        },
        sampleInput: 'nums = [1,1,1,2,2,3], k = 2',
        sampleOutput: '[1, 2]',
        testCases: [
          { input: 'nums = [1], k = 1', expectedOutput: '[1]' }
        ]
      },
      {
        id: 'cpp_q2',
        title: 'C++: RAII & Smart Pointer Resource Management',
        category: 'C++ OOP & Templates',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Write a C++ class \`ResourceManager\` that uses \`std::unique_ptr<int[]>\` to manage a dynamic array safely without memory leaks.`,
        inputFormat: 'Size of dynamic buffer.',
        outputFormat: 'RAII managed buffer operations.',
        constraints: 'Buffer size > 0',
        starterCode: {
          cpp: `#include <memory>
#include <iostream>

class ResourceManager {
private:
    std::unique_ptr<int[]> buffer;
    size_t size;
public:
    ResourceManager(size_t n) {
        // Write your constructor logic here
    }
    void setValue(size_t index, int val) {
        // Write your code here
    }
    int getValue(size_t index) const {
        // Write your code here
        return 0;
    }
};`
        },
        sampleInput: 'rm = ResourceManager(5); rm.setValue(0, 42); rm.getValue(0);',
        sampleOutput: '42',
        testCases: [
          { input: 'rm.getValue(0)', expectedOutput: '42' }
        ]
      },
      {
        id: 'cpp_q3',
        title: 'C++ Virtual Functions & Polymorphism',
        category: 'C++ Concepts MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'What keyword is used in a derived C++ class to explicitly indicate that a member function overrides a virtual function from a base class?',
        options: [
          'override',
          'virtual',
          'extends',
          'implements'
        ],
        correctOptionIndex: 0,
        explanation: '`override` (introduced in C++11) ensures that the function is indeed overriding a virtual method in the base class.'
      },
      {
        id: 'cpp_q4',
        title: 'C++ STL Complexity',
        category: 'C++ Concepts MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'What is the average time complexity of insertion into a `std::unordered_map` in C++?',
        options: [
          'O(1)',
          'O(log N)',
          'O(N)',
          'O(N log N)'
        ],
        correctOptionIndex: 0,
        explanation: '`std::unordered_map` is implemented using a hash table, providing average O(1) constant time lookup and insertion.'
      }
    ]
  },
  {
    id: 'javascript',
    title: 'JavaScript (Intermediate) Certification',
    category: 'Full Stack & Web Engineering',
    level: 'Intermediate',
    durationMinutes: 60,
    questionCount: 4,
    skills: ['Promises & Async/Await', 'Closures', 'Event Loop', 'Prototypes', 'ES6 Modules'],
    description: 'Evaluates expertise in asynchronous JavaScript, Promises, closures, DOM manipulation, functional array methods, and event loops.',
    sections: [
      { name: 'Async JS & Promises', count: 1, type: 'Algorithmic Coding' },
      { name: 'JS Data Transformation', count: 1, type: 'Functional JS' },
      { name: 'JS Core Concepts MCQ', count: 2, type: 'Multiple Choice' }
    ],
    questions: [
      {
        id: 'js_q1',
        title: 'JavaScript: Retry Failed Async Request',
        category: 'Async JS & Promises',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Implement an async function \`retryPromise(fn, retries = 3, delay = 1000)\` that retries executing \`fn()\` up to \`retries\` times if it fails before throwing an error.`,
        inputFormat: 'Async function fn, retries count, delay ms.',
        outputFormat: 'Resolved result of fn() or final error.',
        constraints: 'retries >= 1',
        starterCode: {
          javascript: `async function retryPromise(fn, retries = 3, delay = 1000) {
  // Write your async code here

}`
        },
        sampleInput: 'Fails 2 times then succeeds',
        sampleOutput: 'Resolved value returned successfully',
        testCases: [
          { input: 'Immediate success', expectedOutput: 'Resolved value' }
        ]
      },
      {
        id: 'js_q2',
        title: 'JavaScript: Deep Flatten Object',
        category: 'JS Data Transformation',
        type: 'coding',
        tag: 'Coding',
        difficulty: 'Medium',
        description: `Write a function \`flattenObject(obj, prefix = '')\` that takes a nested object and flattens it into dot-notation keys.

Example: \`{ a: { b: 1 } }\` -> \`{ "a.b": 1 }\``,
        inputFormat: 'Nested JavaScript object.',
        outputFormat: 'Flat object with dot notation keys.',
        constraints: 'Depth <= 10.',
        starterCode: {
          javascript: `function flattenObject(obj, prefix = '') {
  // Write your code here

}`
        },
        sampleInput: '{"user":{"name":"Alice","address":{"city":"NYC"}}}',
        sampleOutput: '{"user.name":"Alice","user.address.city":"NYC"}',
        testCases: [
          { input: '{"a":1}', expectedOutput: '{"a":1}' }
        ]
      },
      {
        id: 'js_q3',
        title: 'JavaScript Event Loop & Microtasks',
        category: 'JS Core Concepts MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'Which queue has higher priority in the Node.js / Browser Event Loop?',
        options: [
          'Microtask Queue (Promise callbacks)',
          'Macrotask Queue (setTimeout / setInterval)',
          'RequestAnimationFrame Queue',
          'Both have equal priority'
        ],
        correctOptionIndex: 0,
        explanation: 'Microtasks (Promises, process.nextTick) are executed immediately after the current operation finishes, before any Macrotasks.'
      },
      {
        id: 'js_q4',
        title: 'JavaScript Hoisting & Scoping',
        category: 'JS Core Concepts MCQ',
        type: 'mcq',
        tag: 'MCQ',
        difficulty: 'Easy',
        description: 'What is the behavior of accessing a variable declared with `let` before its declaration line?',
        options: [
          'Throws a ReferenceError (Temporal Dead Zone)',
          'Returns undefined',
          'Returns null',
          'Throws a TypeError'
        ],
        correctOptionIndex: 0,
        explanation: 'Variables declared with `let` and `const` are hoisted but remain uninitialized in the Temporal Dead Zone (TDZ).'
      }
    ]
  }
];

export function getAllTracks() {
  return CERTIFICATION_TRACKS;
}

export function getTrackById(id) {
  const tracks = getAllTracks();
  return tracks.find(t => t.id === id || t.id?.toLowerCase() === id?.toLowerCase()) || tracks[0];
}
