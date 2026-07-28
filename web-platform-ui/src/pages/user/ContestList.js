import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, Trophy, Play, CheckCircle, ArrowRight, ArrowLeft, HelpCircle, CheckCircle2, Award, Lock, X, Users } from 'lucide-react';

export const defaultContests = [
  // 1. LIVE CONTEST 1
  {
    id: 1,
    title: 'Global Algorithmic Championship 2026',
    description: 'Live competitive arena evaluating algorithmic efficiency, dynamic programming, and data structures under timed pressure.',
    startTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 1,
      title: 'Two Sum - Target Index Matching',
      difficulty: 'EASY',
      tags: 'Arrays, Hash Table, Algorithms',
      description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to target.'
    },
    mcqs: [
      {
        id: 'm1_1',
        q: '1. What is the time complexity of inserting an element at the end of a Dynamic Array (ArrayList) amortized?',
        options: ['O(1)', 'O(N)', 'O(log N)', 'O(N^2)'],
        correct: 0,
        explanation: 'Amortized time complexity of appending to a dynamic array is O(1) constant time.'
      },
      {
        id: 'm1_2',
        q: "2. Which algorithm is used to find the shortest path in a weighted graph with non-negative edge weights?",
        options: ["Dijkstra's Algorithm", "Kruskal's Algorithm", "Floyd-Warshall", "Prim's Algorithm"],
        correct: 0,
        explanation: "Dijkstra's algorithm efficiently computes single-source shortest paths in non-negatively weighted graphs."
      },
      {
        id: 'm1_3',
        q: "3. What is the minimum height of a binary tree with N nodes?",
        options: ["floor(log2 N)", "N", "N / 2", "2 * log2 N"],
        correct: 0,
        explanation: "A completely balanced binary tree with N nodes has minimum height floor(log2 N)."
      },
      {
        id: 'm1_4',
        q: "4. Which SQL keyword is used to retrieve unique records from a table?",
        options: ["DISTINCT", "UNIQUE", "GROUP BY", "DIFFERENT"],
        correct: 0,
        explanation: "SELECT DISTINCT eliminates duplicate rows from query results."
      },
      {
        id: 'm1_5',
        q: "5. What does ACID stand for in relational databases?",
        options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Automated, Concurrent, Isolated, Durable", "Array, Column, Index, Document"],
        correct: 0,
        explanation: "ACID guarantees transactional validity: Atomicity, Consistency, Isolation, Durability."
      },
      {
        id: 'm1_6',
        q: "6. Which hash collision resolution strategy uses linked lists at each bucket?",
        options: ["Separate Chaining", "Linear Probing", "Quadratic Probing", "Double Hashing"],
        correct: 0,
        explanation: "Separate Chaining stores colliding elements in a linked list at the bucket index."
      },
      {
        id: 'm1_7',
        q: "7. In Python, which built-in function returns an iterator of tuples containing index and value?",
        options: ["enumerate()", "zip()", "range()", "map()"],
        correct: 0,
        explanation: "enumerate(iterable) yields (index, item) pairs during iteration."
      },
      {
        id: 'm1_8',
        q: "8. What is the average time complexity of element lookup in a Hash Table?",
        options: ["O(1)", "O(N)", "O(log N)", "O(N log N)"],
        correct: 0,
        explanation: "Hash table lookups offer average O(1) constant time complexity."
      },
      {
        id: 'm1_9',
        q: "9. Which stable sorting algorithm has O(N log N) worst-case performance?",
        options: ["MergeSort", "QuickSort", "HeapSort", "SelectionSort"],
        correct: 0,
        explanation: "MergeSort guarantees O(N log N) time in worst, average, and best cases while maintaining stability."
      },
      {
        id: 'm1_10',
        q: "10. What is the default initial capacity of Java HashMap?",
        options: ["16", "10", "32", "8"],
        correct: 0,
        explanation: "The default initial capacity of a Java HashMap is 16 with a load factor of 0.75."
      }
    ]
  },

  // 2. LIVE CONTEST 2
  {
    id: 2,
    title: 'Full-Stack Developers Speed Challenge',
    description: 'Live fast-paced contest testing web engineering, asynchronous JavaScript, state management, and algorithmic logic.',
    startTime: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 2,
      title: 'Group and Sum User Transactions',
      difficulty: 'MEDIUM',
      tags: 'JavaScript, Data Structures, Hash Mapping',
      description: 'Write a function `groupAndSum(transactions)` that takes an array of transaction objects and returns an object grouping total amounts by user.'
    },
    mcqs: [
      {
        id: 'm2_1',
        q: '1. Which array method returns a new transformed array without mutating the original in JavaScript?',
        options: ['Array.prototype.map()', 'Array.prototype.push()', 'Array.prototype.splice()', 'Array.prototype.reverse()'],
        correct: 0,
        explanation: 'map() creates a new array populated with the results of calling a provided function on every element.'
      },
      {
        id: 'm2_2',
        q: '2. What is the primary purpose of React useEffect hook?',
        options: ['To handle side effects such as data fetching and subscriptions', 'To manage local component state', 'To create global context', 'To optimize component memoization'],
        correct: 0,
        explanation: 'useEffect serves the purpose of executing side-effects after component rendering.'
      },
      {
        id: 'm2_3',
        q: '3. Which CSS Flexbox property aligns flex items along the cross axis?',
        options: ['align-items', 'justify-content', 'flex-direction', 'align-self'],
        correct: 0,
        explanation: 'align-items defines how flex items are laid out along the cross axis.'
      },
      {
        id: 'm2_4',
        q: '4. What does the HTTP 404 status code mean?',
        options: ['Not Found', 'Unauthorized', 'Internal Server Error', 'Bad Request'],
        correct: 0,
        explanation: 'HTTP 404 indicates the requested resource could not be found on the server.'
      },
      {
        id: 'm2_5',
        q: '5. Which keyword in ES6 creates block-scoped variables?',
        options: ['let and const', 'var', 'global', 'define'],
        correct: 0,
        explanation: 'let and const introduce block scope bindings in modern JavaScript.'
      },
      {
        id: 'm2_6',
        q: '6. What does JSON stand for?',
        options: ['JavaScript Object Notation', 'Java Source Object Network', 'JS Online System Node', 'JavaScript Oriented Syntax'],
        correct: 0,
        explanation: 'JSON stands for JavaScript Object Notation.'
      },
      {
        id: 'm2_7',
        q: '7. In Node.js, which queue has the highest execution priority in the Event Loop?',
        options: ['Microtask Queue (process.nextTick / Promises)', 'Timer Queue (setTimeout)', 'Check Queue (setImmediate)', 'IO Queue'],
        correct: 0,
        explanation: 'Microtasks are processed immediately after the current operation finishes.'
      },
      {
        id: 'm2_8',
        q: '8. Which HTTP header is commonly used to pass JWT Bearer authentication tokens?',
        options: ['Authorization', 'Authentication-Token', 'X-Access-Key', 'Security-Pass'],
        correct: 0,
        explanation: 'The standard Authorization header carries Bearer tokens: `Authorization: Bearer <token>`.'
      },
      {
        id: 'm2_9',
        q: '9. What is the default HTTP method for standard HTML form submission if omitted?',
        options: ['GET', 'POST', 'PUT', 'FETCH'],
        correct: 0,
        explanation: 'If the method attribute is omitted from an HTML form, it defaults to GET.'
      },
      {
        id: 'm2_10',
        q: '10. Which SQL command is used to add new rows into a database table?',
        options: ['INSERT INTO', 'UPDATE', 'ADD ROW', 'APPEND'],
        correct: 0,
        explanation: 'INSERT INTO adds new rows of data into a table.'
      }
    ]
  },

  // 3. LIVE CONTEST 3
  {
    id: 6,
    title: 'Java & Backend Systems Championship 2026',
    description: 'Live competitive sprint testing Java 21, Spring Boot microservices, multithreading, and RESTful API architecture.',
    startTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() + 36 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 6,
      title: 'Multithreaded Task Scheduler & Worker Pool',
      difficulty: 'MEDIUM',
      tags: 'Java, Multithreading, Concurrency, Algorithms',
      description: 'Implement a thread-safe task queue in Java that executes concurrent jobs using ExecutorService.'
    },
    mcqs: [
      {
        id: 'm6_1',
        q: '1. Which Java keyword ensures that changes to a variable are immediately visible to all threads?',
        options: ['volatile', 'synchronized', 'transient', 'static'],
        correct: 0,
        explanation: 'volatile guarantees visibility of changes to variables across threads.'
      },
      {
        id: 'm6_2',
        q: '2. Which annotation in Spring Boot marks a class as a REST controller?',
        options: ['@RestController', '@Controller', '@Service', '@Component'],
        correct: 0,
        explanation: '@RestController combines @Controller and @ResponseBody for REST API endpoints.'
      },
      {
        id: 'm6_3',
        q: '3. What is the superclass of all classes in Java?',
        options: ['java.lang.Object', 'java.lang.Class', 'java.lang.System', 'java.lang.Root'],
        correct: 0,
        explanation: 'java.lang.Object is the root class of the Java class hierarchy.'
      },
      {
        id: 'm6_4',
        q: '4. Which collection type in Java does NOT allow duplicate elements?',
        options: ['Set', 'List', 'Vector', 'ArrayList'],
        correct: 0,
        explanation: 'Set collections enforce uniqueness of elements.'
      },
      {
        id: 'm6_5',
        q: '5. Which Java feature introduced in Java 8 allows functional-style operations on streams of elements?',
        options: ['Stream API', 'Generics', 'Varargs', 'Annotations'],
        correct: 0,
        explanation: 'Stream API supports functional pipelines for collection processing.'
      }
    ]
  },

  // 4. UPCOMING CONTEST 1
  {
    id: 3,
    title: 'Mastermind Data Structures League',
    description: 'Upcoming premier league testing trees, graphs, heaps, and advanced algorithmic design.',
    startTime: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 3,
      title: 'Top K Frequent Elements in Array',
      difficulty: 'HARD',
      tags: 'Heap, Hash Map, Priority Queue',
      description: 'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements using priority queue/min-heap.'
    },
    mcqs: [
      {
        id: 'm3_1',
        q: '1. What type of heap is used to implement a Min-Priority Queue?',
        options: ['Min-Heap', 'Max-Heap', 'Fibonacci Stack', 'Binary Search Tree'],
        correct: 0,
        explanation: 'A Min-Heap keeps the smallest key at the root for O(1) minimum retrieval.'
      },
      {
        id: 'm3_2',
        q: '2. What is the maximum number of nodes in a binary tree of depth K (1-indexed)?',
        options: ['2^K - 1', '2^K', '2^(K-1)', 'K^2'],
        correct: 0,
        explanation: 'A full binary tree of depth K contains sum(2^i) = 2^K - 1 total nodes.'
      },
      {
        id: 'm3_3',
        q: '3. Which graph algorithm detects negative weight cycles in a graph?',
        options: ['Bellman-Ford Algorithm', "Dijkstra's Algorithm", 'Kruskal Algorithm', 'Floyd-Warshall Algorithm'],
        correct: 0,
        explanation: 'Bellman-Ford can handle negative edge weights and detect negative cycles.'
      },
      {
        id: 'm3_4',
        q: '4. Topological Sorting is applicable to which type of graph?',
        options: ['Directed Acyclic Graph (DAG)', 'Undirected Complete Graph', 'Cyclic Graph', 'Bipartite Graph'],
        correct: 0,
        explanation: 'Topological sorting orders vertices only for Directed Acyclic Graphs (DAGs).'
      },
      {
        id: 'm3_5',
        q: '5. Which data structure is best suited for implementing UNDO functionality in an editor?',
        options: ['Stack', 'Queue', 'Array', 'Tree'],
        correct: 0,
        explanation: 'Stacks operate LIFO, allowing actions to be undone in reverse chronological order.'
      },
      {
        id: 'm3_6',
        q: '6. What is the time complexity to find the median of a pre-sorted array of size N?',
        options: ['O(1)', 'O(N)', 'O(log N)', 'O(N^2)'],
        correct: 0,
        explanation: 'In a sorted array, the median is directly accessed by index in O(1) time.'
      },
      {
        id: 'm3_7',
        q: '7. In a Max-Heap array representation, where is the largest element located?',
        options: ['At index 0 (the root)', 'At the last index', 'At index N/2', 'At random index'],
        correct: 0,
        explanation: 'Max-Heap property guarantees the maximum element is at index 0 (root).'
      },
      {
        id: 'm3_8',
        q: '8. What operations does a Disjoint Set Union (DSU) data structure optimize?',
        options: ['Find and Union', 'Insert and Delete', 'Push and Pop', 'Search and Sort'],
        correct: 0,
        explanation: 'DSU efficiently processes Find-Set and Union-Set operations in nearly O(1) amortized time.'
      },
      {
        id: 'm3_9',
        q: '9. Which tree traversal visits Left Subtree, Root, then Right Subtree?',
        options: ['In-Order Traversal', 'Pre-Order Traversal', 'Post-Order Traversal', 'Level-Order Traversal'],
        correct: 0,
        explanation: 'In-Order traversal processes Left node -> Root node -> Right node.'
      },
      {
        id: 'm3_10',
        q: '10. What is the worst-case space complexity of Depth-First Search (DFS) on a graph with V vertices?',
        options: ['O(V)', 'O(1)', 'O(V^2)', 'O(E)'],
        correct: 0,
        explanation: 'DFS call stack stores up to V vertices in the worst case (line graph).'
      }
    ]
  },

  // 4. UPCOMING CONTEST 2
  {
    id: 4,
    title: 'Python & AI Engineering Sprint 2026',
    description: 'Upcoming contest evaluating Python 3.12 syntax, data structures, list comprehensions, and backend API design.',
    startTime: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() + 120 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 4,
      title: 'Word Frequency & Character Counter',
      difficulty: 'EASY',
      tags: 'Python, Data Structures, Dictionary',
      description: 'Write a Python function `count_words(sentence)` that takes a sentence string and returns a dictionary of unique lowercased words and their frequencies.'
    },
    mcqs: [
      {
        id: 'm4_1',
        q: '1. Which of the following data structures in Python is IMMUTABLE?',
        options: ['Tuple', 'List', 'Set', 'Dictionary'],
        correct: 0,
        explanation: 'Tuples are immutable sequences in Python once instantiated.'
      },
      {
        id: 'm4_2',
        q: '2. What is the output of `len({1, 1, 2, 3, 3})` in Python?',
        options: ['3', '5', '4', '1'],
        correct: 0,
        explanation: 'Sets store unique values only. `{1, 1, 2, 3, 3}` becomes `{1, 2, 3}` with length 3.'
      },
      {
        id: 'm4_3',
        q: '3. Which Python keyword is used to create a generator function?',
        options: ['yield', 'return', 'generate', 'produce'],
        correct: 0,
        explanation: 'Functions containing `yield` statements return generator objects.'
      },
      {
        id: 'm4_4',
        q: '4. What does `*args` allow in Python function parameters?',
        options: ['Passing a variable number of positional arguments', 'Passing keyword arguments', 'Defining global variables', 'Type hinting'],
        correct: 0,
        explanation: '`*args` collects extra positional arguments into a tuple.'
      },
      {
        id: 'm4_5',
        q: '5. Which standard module in Python provides regular expression operations?',
        options: ['re', 'regex', 'pattern', 'string'],
        correct: 0,
        explanation: 'The built-in `re` module handles regular expression matching.'
      },
      {
        id: 'm4_6',
        q: '6. What is the time complexity of checking key membership in a Python dictionary (`key in dict`)?',
        options: ['O(1) average', 'O(N)', 'O(log N)', 'O(N^2)'],
        correct: 0,
        explanation: 'Dictionary key membership lookup is average O(1) due to hash table indexing.'
      },
      {
        id: 'm4_7',
        q: '7. Which method removes and returns the last element from a Python list?',
        options: ['pop()', 'remove()', 'del', 'shift()'],
        correct: 0,
        explanation: '`list.pop()` removes and returns the item at the specified index (default last).'
      },
      {
        id: 'm4_8',
        q: '8. What will `bool([])` evaluate to in Python?',
        options: ['False', 'True', 'None', 'Error'],
        correct: 0,
        explanation: 'Empty collections in Python evaluate to truthy False.'
      },
      {
        id: 'm4_9',
        q: '9. Which operator performs integer (floor) division in Python?',
        options: ['//', '/', '%', '^'],
        correct: 0,
        explanation: '`//` calculates floor division in Python.'
      },
      {
        id: 'm4_10',
        q: '10. What is the default mode when opening a file using `open("data.txt")`?',
        options: ['"r" (Read mode)', '"w" (Write mode)', '"a" (Append mode)', '"x" (Exclusive mode)'],
        correct: 0,
        explanation: '`open()` defaults to mode `"r"` read text mode.'
      }
    ]
  },

  // 5. PAST CONTEST (ENDED)
  {
    id: 5,
    title: 'ByteCraft National Coding Sprint 2026',
    description: 'Past competitive programming match evaluating speed, array manipulations, and core computer science concepts.',
    startTime: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    endTime: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
    codingProblem: {
      id: 5,
      title: 'Reverse String In-Place',
      difficulty: 'EASY',
      tags: 'Pointers, Memory, Strings',
      description: 'Write a function `reverseString(char* str)` that reverses a null-terminated string in-place using pointers.'
    },
    mcqs: [
      {
        id: 'm5_1',
        q: '1. What is the time complexity of Binary Search on a sorted array of size N?',
        options: ['O(log N)', 'O(N)', 'O(1)', 'O(N log N)'],
        correct: 0,
        explanation: 'Binary search halves the search space each step, achieving O(log N) time.'
      },
      {
        id: 'm5_2',
        q: '2. Which data structure operates on a Last-In, First-Out (LIFO) order?',
        options: ['Stack', 'Queue', 'LinkedList', 'Heap'],
        correct: 0,
        explanation: 'Stack items are removed in LIFO order (last inserted is first removed).'
      },
      {
        id: 'm5_3',
        q: '3. What is the worst-case time complexity of QuickSort?',
        options: ['O(N^2)', 'O(N log N)', 'O(N)', 'O(log N)'],
        correct: 0,
        explanation: 'QuickSort deteriorates to O(N^2) worst-case when bad pivot choices occur on already sorted inputs.'
      },
      {
        id: 'm5_4',
        q: '4. Which memory area in Java / C++ stores dynamically allocated objects?',
        options: ['Heap memory', 'Stack memory', 'Metaspace', 'Registers'],
        correct: 0,
        explanation: 'Dynamic objects created at runtime (`new` keyword) reside on Heap memory.'
      },
      {
        id: 'm5_5',
        q: '5. What is the result of 5 ^ 3 in bitwise XOR arithmetic?',
        options: ['6', '2', '8', '15'],
        correct: 0,
        explanation: '5 (101) ^ 3 (011) = 110 in binary, which equals 6.'
      },
      {
        id: 'm5_6',
        q: '6. Which graph traversal uses a Queue data structure?',
        options: ['Breadth-First Search (BFS)', 'Depth-First Search (DFS)', 'Dijkstra Search', 'A* Search'],
        correct: 0,
        explanation: 'BFS uses a FIFO queue to visit vertices level by level.'
      },
      {
        id: 'm5_7',
        q: '7. What is the auxiliary space complexity of standard MergeSort?',
        options: ['O(N)', 'O(1)', 'O(log N)', 'O(N^2)'],
        correct: 0,
        explanation: 'MergeSort requires O(N) extra temporary array space during merge steps.'
      },
      {
        id: 'm5_8',
        q: '8. Which OOP principle hides internal implementation details and restricts direct access to fields?',
        options: ['Encapsulation', 'Abstraction', 'Polymorphism', 'Inheritance'],
        correct: 0,
        explanation: 'Encapsulation wraps data and methods, preventing unauthorized external modification.'
      },
      {
        id: 'm5_9',
        q: '9. What is the worst-case search lookup time in a balanced Red-Black Tree?',
        options: ['O(log N)', 'O(N)', 'O(1)', 'O(N log N)'],
        correct: 0,
        explanation: 'Self-balancing Red-Black Trees maintain height <= 2*log2(N+1), guaranteeing O(log N) operations.'
      },
      {
        id: 'm5_10',
        q: '10. Which standard HTTP response status code signifies success OK?',
        options: ['200', '201', '301', '400'],
        correct: 0,
        explanation: '200 OK indicates the request succeeded.'
      }
    ]
  }
];



export default function ContestList({ user }) {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedContest, setSelectedContest] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState({});

  // Upcoming Contest Countdown Modal state
  const [showUpcomingModal, setShowUpcomingModal] = useState(false);
  const [targetUpcomingContest, setTargetUpcomingContest] = useState(null);
  const [countdownTime, setCountdownTime] = useState({ hours: '00', minutes: '00', seconds: '00' });

  const [registeredContests, setRegisteredContests] = useState(() => {
    try {
      const saved = localStorage.getItem(`registered_contests_${user?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      let apiContests = [];
      try {
        const res = await axios.get('http://localhost:8080/api/contests');
        apiContests = Array.isArray(res.data) ? res.data : [];
      } catch (e) {
        console.warn("Could not fetch contests from API");
      }

      const savedAdmin = JSON.parse(localStorage.getItem('admin_contests') || '[]');
      const map = new Map();

      // Always include all 6 default contests (3 Live, 2 Upcoming, 1 Past)
      defaultContests.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      // Merge saved admin contests (preserves edits & additions)
      savedAdmin.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      // Merge API contests
      apiContests.forEach(c => {
        if (c && (c.id || c.title)) {
          map.set(String(c.id || c.title), c);
        }
      });

      const loaded = Array.from(map.values());
      setContests(loaded);

      const searchParams = new URLSearchParams(window.location.search);
      const cId = searchParams.get('contestId');
      if (cId) {
        const match = loaded.find(c => String(c.id) === String(cId));
        if (match) setSelectedContest(match);
      }
      setError(null);
    } catch (err) {
      console.warn("Could not fetch contests:", err);
    } finally {
      setLoading(false);
    }
  };

  // Live HH:MM:SS Countdown Effect for Upcoming Contests
  useEffect(() => {
    if (!targetUpcomingContest) return;
    const updateTimer = () => {
      const now = new Date().getTime();
      const start = new Date(targetUpcomingContest.startTime).getTime();
      const distance = start - now;

      if (distance <= 0) {
        setCountdownTime({ hours: '00', minutes: '00', seconds: '00' });
      } else {
        const h = Math.floor(distance / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);

        setCountdownTime({
          hours: String(h).padStart(2, '0'),
          minutes: String(m).padStart(2, '0'),
          seconds: String(s).padStart(2, '0')
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetUpcomingContest]);

  const getContestStatus = (contest) => {
    if (!contest) return { label: 'Ended', color: 'pill-hard', type: 'ENDED' };
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (now < start) {
      return { label: 'Upcoming', color: 'pill-easy', type: 'UPCOMING' };
    } else if (now >= start && now <= end) {
      return { label: 'Live Now', color: 'pill-danger', type: 'LIVE' };
    } else {
      return { label: 'Ended', color: 'pill-hard', type: 'ENDED' };
    }
  };

  const handleOpenContest = (contest) => {
    const status = getContestStatus(contest);
    if (status.type === 'UPCOMING') {
      setTargetUpcomingContest(contest);
      setShowUpcomingModal(true);
    } else {
      setSelectedContest(contest);
    }
  };

  const handleRegister = (contestId) => {
    const updated = [...registeredContests, contestId];
    setRegisteredContests(updated);
    localStorage.setItem(`registered_contests_${user?.id}`, JSON.stringify(updated));
    alert("🎉 You have successfully registered for this contest! We will notify you when it starts.");
  };

  const handleSelectMcq = (mcqId, optIndex) => {
    setMcqAnswers(prev => ({
      ...prev,
      [mcqId]: optIndex
    }));
  };

  const getContestInfoBadge = (c) => {
    const rawMcq = c.mcqs || c.mcqList || [];
    const mcqCount = rawMcq.length;
    const isMcqOnly = c.challengeType === 'MCQ';
    const isCodingOnly = c.challengeType === 'CODING';
    const hasCode = !isMcqOnly && (Boolean(c.codingProblem) || (c.problems && c.problems.length > 0) || isCodingOnly);
    const codeCount = c.codingProblem ? 1 : (c.problems ? c.problems.length : (hasCode ? 1 : 0));

    if (codeCount > 0 && mcqCount > 0) {
      return `${codeCount} Coding + ${mcqCount} MCQs`;
    } else if (mcqCount > 0) {
      return `${mcqCount} MCQ Question${mcqCount > 1 ? 's' : ''}`;
    } else if (codeCount > 0) {
      return `${codeCount} Coding Challenge${codeCount > 1 ? 's' : ''}`;
    }
    return 'Challenge Match';
  };

  const formatContestDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  };

  // Group contests into 1 Past, 2 Live, 2 Upcoming
  const categorized = contests.reduce((acc, contest) => {
    const status = getContestStatus(contest);
    if (status.type === 'LIVE') acc.live.push(contest);
    else if (status.type === 'UPCOMING') acc.upcoming.push(contest);
    else acc.past.push(contest);
    return acc;
  }, { live: [], upcoming: [], past: [] });

  if (loading) {
    return (
      <div className="page-container fade-in" style={{ padding: '2rem', textAlign: 'center' }}>
        <div className="loader" style={{ margin: '3rem auto' }}></div>
        <p style={{ color: 'var(--text-muted)' }}>Loading active arena contests...</p>
      </div>
    );
  }

  if (selectedContest) {
    const statusInfo = getContestStatus(selectedContest);
    const isEnded = statusInfo.type === 'ENDED';

    // Normalize MCQs
    let rawMcqs = selectedContest.mcqs || selectedContest.mcqList || selectedContest.questions || [];
    if (typeof rawMcqs === 'string') {
      try { rawMcqs = JSON.parse(rawMcqs); } catch (e) { rawMcqs = []; }
    }

    if ((!rawMcqs || rawMcqs.length === 0) && (selectedContest.challengeType === 'MCQ' || !selectedContest.codingProblem)) {
      rawMcqs = [
        {
          id: 1,
          question: '1. What is the time complexity of inserting an element into a Hash Table on average?',
          optionA: 'O(1)',
          optionB: 'O(N)',
          optionC: 'O(log N)',
          optionD: 'O(N^2)',
          correctAnswer: 'A',
          explanation: 'Hash tables operate in average O(1) constant time for inserts.'
        }
      ];
    }

    const mcqs = rawMcqs.map((item, idx) => {
      const qText = item.q || item.question || `Question #${idx + 1}`;
      let optionsList = [];
      if (Array.isArray(item.options) && item.options.length > 0) {
        optionsList = item.options;
      } else {
        optionsList = [
          item.optionA || 'Option A',
          item.optionB || 'Option B',
          item.optionC || 'Option C',
          item.optionD || 'Option D'
        ];
      }
      let correctIdx = 0;
      if (typeof item.correct === 'number') {
        correctIdx = item.correct;
      } else if (typeof item.correctAnswer === 'string') {
        const letter = item.correctAnswer.trim().toUpperCase();
        correctIdx = letter === 'A' ? 0 : letter === 'B' ? 1 : letter === 'C' ? 2 : letter === 'D' ? 3 : 0;
      } else if (typeof item.correctAnswer === 'number') {
        correctIdx = item.correctAnswer;
      }
      return {
        id: item.id || `mcq_${idx}_${Date.now()}`,
        q: qText,
        options: optionsList,
        correct: correctIdx,
        explanation: item.explanation || ''
      };
    });

    const isMcqOnly = selectedContest.challengeType === 'MCQ';
    const isCodingOnly = selectedContest.challengeType === 'CODING';

    const hasMcqs = mcqs.length > 0;
    const hasCoding = !isMcqOnly && (
      Boolean(selectedContest.codingProblem) || 
      (selectedContest.problems && selectedContest.problems.length > 0) || 
      isCodingOnly
    );

    const codingProblem = selectedContest.codingProblem || (selectedContest.problems?.[0] ? {
      id: selectedContest.problems[0].id,
      title: selectedContest.problems[0].title,
      difficulty: selectedContest.problems[0].difficulty || 'MEDIUM',
      tags: selectedContest.problems[0].tags || 'Algorithms',
      description: selectedContest.problems[0].description
    } : null);

    const getDynamicLeaderboard = (contest) => {
      if (!contest) return [];
      const allSubs = JSON.parse(localStorage.getItem('user_submissions') || '[]');
      const contestSubs = allSubs.filter(s => String(s.contestId) === String(contest.id));
      const isReg = registeredContests.includes(contest.id);

      const userMcqAns = mcqAnswers || {};
      const answeredCount = Object.keys(userMcqAns).length;

      const totalMcqs = contest.mcqs ? contest.mcqs.length : (contest.mcqList ? contest.mcqList.length : 0);
      const isMcqOnly = contest.challengeType === 'MCQ';
      const isCodingOnly = contest.challengeType === 'CODING';
      const hasCoding = !isMcqOnly && (Boolean(contest.codingProblem) || (contest.problems && contest.problems.length > 0) || isCodingOnly);

      const userCodingSolved = contestSubs.filter(s => String(s.userId) === String(user?.id) && s.status === 'Accepted').length;

      const leaderboard = [];
      if (user && user.name && (answeredCount > 0 || userCodingSolved > 0 || isReg)) {
        let solvedText = '';
        let scoreVal = 0;

        if (hasCoding && totalMcqs > 0) {
          solvedText = `${userCodingSolved}/${hasCoding ? 1 : 0} Coding + ${answeredCount}/${totalMcqs} MCQs`;
          scoreVal = (userCodingSolved * 50) + (answeredCount * 10);
        } else if (hasCoding) {
          solvedText = `${userCodingSolved}/${hasCoding ? 1 : 0} Coding`;
          scoreVal = userCodingSolved * 100;
        } else if (totalMcqs > 0) {
          solvedText = `${answeredCount}/${totalMcqs} MCQs`;
          scoreVal = answeredCount * 10;
        } else {
          solvedText = '0 Solved';
          scoreVal = 0;
        }

        leaderboard.push({
          rank: 1,
          name: user.name,
          college: user.college || user.institution || 'GVP College of Engineering',
          solved: solvedText,
          score: scoreVal,
          time: answeredCount > 0 || userCodingSolved > 0 ? 'Active Session' : 'Registered'
        });
      }
      return leaderboard;
    };

    const leaderboardData = getDynamicLeaderboard(selectedContest);

    return (
      <div className="page-container fade-in" style={{ padding: '1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
        {/* Contest Header Details */}
        <div style={{ marginBottom: '1.5rem' }}>
          <button 
            onClick={() => setSelectedContest(null)} 
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem' }}
          >
            <ArrowLeft size={16} /> Back to Contests Arena
          </button>
          
          <div className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem', borderLeft: '6px solid #10b981' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span className={`pill ${statusInfo.color}`} style={{ marginBottom: '0.75rem' }}>
                  {statusInfo.label}
                </span>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '0.25rem 0' }}>{selectedContest.title}</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', maxWidth: '800px', lineHeight: '1.6' }}>{selectedContest.description}</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', minWidth: '220px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                  <Clock size={16} color="#10b981" />
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Starts</div>
                    <strong>{formatContestDate(selectedContest.startTime)}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                  <Clock size={16} color="#10b981" />
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Ends</div>
                    <strong>{formatContestDate(selectedContest.endTime)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 1: CODING CHALLENGE PROBLEM (ONLY IF APPLICABLE) */}
        {hasCoding && codingProblem && (
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)' }}>
              💻 Coding Challenge (1 Problem)
            </h2>

            <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '16px', border: '1px solid var(--border-color)', background: 'var(--bg-panel)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <span className={`pill pill-${codingProblem.difficulty?.toLowerCase() || 'easy'}`}>
                    {codingProblem.difficulty}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    {codingProblem.title}
                  </h3>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0 1rem', maxWidth: '750px', lineHeight: '1.5' }}>
                  {codingProblem.description}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {codingProblem.tags && codingProblem.tags.split(',').map((tag, idx) => (
                    <span key={idx} style={{ fontSize: '0.75rem', background: 'var(--bg-card)', padding: '0.2rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>

              <Link 
                to={`/problems/${codingProblem.id}?fromContest=${selectedContest.id}`} 
                state={{ fromContestId: selectedContest.id }}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#fff',
                  padding: '0.75rem 1.5rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                Solve Coding Challenge <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        )}

        {/* SECTION 2: MCQ QUESTIONS (ONLY IF APPLICABLE) */}
        {hasMcqs && (
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-main)', margin: 0 }}>
                🧠 Multiple Choice Challenge ({mcqs.length} {mcqs.length === 1 ? 'Question' : 'Questions'})
              </h2>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, padding: '0.35rem 0.85rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                {mcqs.length} {mcqs.length === 1 ? 'MCQ Total' : 'MCQs Total'}
              </span>
            </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {mcqs.map((mcq, qIdx) => {
              const selectedOpt = mcqAnswers[mcq.id];
              const hasAnswered = selectedOpt !== undefined;
              const isCorrect = selectedOpt === mcq.correct;

              return (
                <div 
                  key={mcq.id}
                  className="glass-panel"
                  style={{
                    padding: '1.75rem',
                    borderRadius: '16px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-card)'
                  }}
                >
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                    {mcq.q}
                  </h4>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.85rem' }}>
                    {mcq.options.map((opt, optIdx) => {
                      const isThisSelected = selectedOpt === optIdx;
                      const optionLetter = String.fromCharCode(65 + optIdx);

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectMcq(mcq.id, optIdx)}
                          style={{
                            padding: '1rem 1.25rem',
                            borderRadius: '12px',
                            border: isThisSelected ? '2px solid #10b981' : '1px solid var(--border-color)',
                            background: isThisSelected ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-panel)',
                            display: 'flex',
                            alignItems: 'center',
                            justify: 'space-between',
                            gap: '1rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                            <div
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                background: isThisSelected ? '#10b981' : 'var(--bg-secondary-btn)',
                                color: isThisSelected ? '#ffffff' : 'var(--text-main)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.85rem',
                                flexShrink: 0
                              }}
                            >
                              {optionLetter}
                            </div>
                            <span style={{ fontSize: '0.9rem', fontWeight: isThisSelected ? 700 : 500, color: 'var(--text-main)' }}>
                              {opt}
                            </span>
                          </div>

                          {isThisSelected && (
                            <CheckCircle2 size={18} color="#10b981" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Show MCQ Explanation ONLY for Ended Past Contests */}
                  {hasAnswered && isEnded && (
                    <div 
                      style={{
                        marginTop: '1.25rem',
                        padding: '1rem 1.25rem',
                        borderRadius: '12px',
                        background: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                        border: isCorrect ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                        fontSize: '0.88rem',
                        color: 'var(--text-main)',
                        lineHeight: '1.5'
                      }}
                    >
                      <strong style={{ color: isCorrect ? '#10b981' : '#ef4444' }}>
                        {isCorrect ? '✓ Correct Answer!' : '✗ Incorrect Option Selected'}
                      </strong>
                      <p style={{ margin: '0.3rem 0 0', color: 'var(--text-muted)' }}>
                        {mcq.explanation}
                      </p>
                    </div>
                  )}

                  {/* Show Recorded Badge without revealing answer for Live & Upcoming Contests */}
                  {hasAnswered && !isEnded && (
                    <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>
                      ✓ Option recorded! Detailed answers and explanations will be released after contest ends.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

        {/* SECTION 3: CONTEST INDIVIDUAL LEADERBOARD */}
        <div style={{ marginTop: '2.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#f59e0b' }}>
            🏆 Official Contest Leaderboard & Standings
          </h2>

          <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '16px' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Rank</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Participant</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Institution / College</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Challenges Solved</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Score</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Time Taken</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboardData.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                        No participants have submitted entries for this contest challenge yet. Be the first to solve and claim 1st place on the leaderboard!
                      </td>
                    </tr>
                  ) : (
                    leaderboardData.map((row, idx) => {
                      const isUser = user?.name && row.name.toLowerCase().includes(user.name.toLowerCase());
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', background: isUser ? 'rgba(16, 185, 129, 0.08)' : 'transparent' }}>
                          <td style={{ padding: '1rem', fontWeight: 800 }}>
                            {row.rank === 1 ? '🥇 1st' : row.rank === 2 ? '🥈 2nd' : row.rank === 3 ? '🥉 3rd' : `${row.rank}th`}
                          </td>
                          <td style={{ padding: '1rem', fontWeight: 700, color: isUser ? '#10b981' : 'var(--text-main)' }}>
                            {row.name} {isUser && '(You)'}
                          </td>
                          <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{row.college}</td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{ fontSize: '0.8rem', background: 'var(--bg-card)', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontWeight: 600 }}>
                              {row.solved}
                            </span>
                          </td>
                          <td style={{ padding: '1rem', fontWeight: 800, color: '#f59e0b' }}>{row.score} pts</td>
                          <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{row.time}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container fade-in" style={{ padding: '1.5rem', maxWidth: '1150px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          🏆 Contest Arena
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Participate in competitive coding challenges, practice 10 MCQs + 1 Coding problem per contest, rank up, and earn official certificates.
        </p>
      </div>

      {/* 1. LIVE CONTESTS SECTION */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#ef4444' }}>
          <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444', boxShadow: '0 0 10px #ef4444' }} />
          Live Challenges ({categorized.live.length} Active Contests)
        </h2>

        <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {categorized.live.map((contest) => (
            <div 
              key={contest.id} 
              className="glass-panel" 
              style={{ 
                padding: '1.75rem', 
                display: 'flex', 
                flexDirection: 'column', 
                justify: 'space-between', 
                borderLeft: '5px solid #ef4444',
                borderRadius: '16px',
                background: 'var(--bg-panel)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="pill pill-danger" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 700 }}>
                    ● LIVE NOW
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>
                    {getContestInfoBadge(contest)}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0.5rem 0', color: 'var(--text-main)' }}>
                  {contest.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                  {contest.description}
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={14} color="#ef4444" /> Starts: {formatContestDate(contest.startTime)}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={14} color="#ef4444" /> Ends: {formatContestDate(contest.endTime)}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => handleOpenContest(contest)} 
                className="btn btn-primary"
                style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', padding: '0.75rem', fontWeight: 700 }}
              >
                <Play size={16} fill="white" /> Enter Active Contest
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. UPCOMING CONTESTS SECTION */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--color-primary)' }}>
          <Calendar size={20} color="var(--color-primary)" />
          Upcoming Schedules ({categorized.upcoming.length} Contests)
        </h2>

        <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {categorized.upcoming.map((contest) => {
            const isReg = registeredContests.includes(contest.id);
            return (
              <div 
                key={contest.id} 
                className="glass-panel" 
                style={{ 
                  padding: '1.75rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justify: 'space-between',
                  borderRadius: '16px',
                  borderLeft: '5px solid var(--color-primary)',
                  background: 'var(--bg-panel)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="pill pill-easy" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-primary)', fontWeight: 700 }}>
                      UPCOMING
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>
                      {getContestInfoBadge(contest)}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.5rem 0', color: 'var(--text-main)' }}>
                    {contest.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                    {contest.description}
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={14} color="var(--color-primary)" /> Starts: {formatContestDate(contest.startTime)}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    disabled={isReg}
                    onClick={() => handleRegister(contest.id)}
                    className={`btn ${isReg ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', fontWeight: 700 }}
                  >
                    {isReg ? (
                      <>
                        <CheckCircle size={16} /> Registered
                      </>
                    ) : (
                      'Register Now'
                    )}
                  </button>

                  <button
                    onClick={() => handleOpenContest(contest)}
                    className="btn btn-secondary"
                    style={{ padding: '0.75rem' }}
                    title="View Contest Problems & MCQs"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. PAST CONTESTS SECTION */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-muted)' }}>
          <CheckCircle size={20} />
          Past Challenges ({categorized.past.length} Ended Contests)
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {categorized.past.map((contest) => (
            <div 
              key={contest.id} 
              className="glass-panel" 
              style={{ 
                padding: '1.75rem', 
                display: 'flex', 
                flexDirection: 'column', 
                justify: 'space-between',
                borderRadius: '16px',
                borderLeft: '5px solid #64748b',
                background: 'var(--bg-panel)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="pill pill-hard" style={{ background: 'rgba(100, 116, 139, 0.15)', color: '#64748b', fontWeight: 700 }}>
                    ENDED
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700 }}>
                    {getContestInfoBadge(contest)}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0.5rem 0', color: 'var(--text-main)' }}>
                  {contest.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
                  {contest.description}
                </p>
              </div>

              <button 
                onClick={() => handleOpenContest(contest)} 
                className="btn btn-secondary"
                style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', fontWeight: 700 }}
              >
                Practice Contest Problems
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* UPCOMING CONTEST COUNTDOWN MODAL */}
      {showUpcomingModal && targetUpcomingContest && (
        <div className="modal-overlay" style={{ backdropFilter: 'blur(8px)' }}>
          <div className="glass-panel modal-content" style={{ maxWidth: '500px', width: '100%', padding: '2.5rem', textAlign: 'center', borderRadius: '24px' }}>
            <button className="modal-close" onClick={() => setShowUpcomingModal(false)}>
              <X size={20} />
            </button>

            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', border: '2px solid #f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Lock size={36} color="#f59e0b" />
            </div>

            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              Contest Has Not Started Yet!
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              Questions for <strong>{targetUpcomingContest.title}</strong> will automatically open at the scheduled start time.
            </p>

            <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '2px solid #f59e0b', borderRadius: '16px', padding: '1.5rem', marginBottom: '1.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Time Remaining Until Contest Starts
              </div>
              <div style={{ fontSize: '3rem', fontWeight: 900, color: '#f59e0b', fontFamily: 'monospace', letterSpacing: '0.05em', margin: '0.5rem 0' }}>
                {countdownTime.hours}:{countdownTime.minutes}:{countdownTime.seconds}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                HH : MM : SS
              </div>
            </div>

            <button 
              onClick={() => setShowUpcomingModal(false)}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.75rem', fontWeight: 700 }}
            >
              Got It, I Will Wait!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
