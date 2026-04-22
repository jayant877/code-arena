// problems/seed.js — seeds the database with starter problems
// Run automatically on server start if no problems exist yet

const { Problem } = require('../models');

const PROBLEMS = [
  {
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    description: `## Two Sum

Given an array of integers \`nums\` and an integer \`target\`, return the **indices** of the two numbers such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

**Example 1:**
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: 0 1
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [3,2,4], target = 6
Output: 1 2
\`\`\`

**Constraints:**
- 2 ≤ nums.length ≤ 10⁴
- Read input as: first line = space-separated nums, second line = target`,
    starterCode: {
      python: `import sys

def two_sum(nums, target):
    # Your code here
    pass

data = sys.stdin.read().split()
nums = list(map(int, data[:-1]))
target = int(data[-1])
result = two_sum(nums, target)
print(*result)
`,
      javascript: `const lines = require('fs').readFileSync('/dev/stdin','utf8').trim().split('\\n');
const nums = lines[0].split(' ').map(Number);
const target = Number(lines[1]);

function twoSum(nums, target) {
  // Your code here
}

console.log(twoSum(nums, target).join(' '));
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> nums;
    int x, target;
    string line; getline(cin, line);
    stringstream ss(line);
    while (ss >> x) nums.push_back(x);
    cin >> target;
    // Your code here
    return 0;
}
`
    },
    testCases: [
      { input: '2 7 11 15\n9',  expectedOutput: '0 1',  isHidden: false },
      { input: '3 2 4\n6',      expectedOutput: '1 2',  isHidden: false },
      { input: '3 3\n6',        expectedOutput: '0 1',  isHidden: true  },
      { input: '1 2 3 4 5\n9',  expectedOutput: '3 4',  isHidden: true  },
    ],
    tags: ['Array', 'Hash Table'],
  },

  {
    slug: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'Easy',
    description: `## Reverse a String

Given a string \`s\`, return the string reversed.

**Example 1:**
\`\`\`
Input: hello
Output: olleh
\`\`\`

**Example 2:**
\`\`\`
Input: OpenAI
Output: IAnepO
\`\`\``,
    starterCode: {
      python: `s = input().strip()
# Your code here
`,
      javascript: `const s = require('fs').readFileSync('/dev/stdin','utf8').trim();
// Your code here
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    // Your code here
    return 0;
}
`
    },
    testCases: [
      { input: 'hello',   expectedOutput: 'olleh',   isHidden: false },
      { input: 'OpenAI',  expectedOutput: 'IAnepO',  isHidden: false },
      { input: 'racecar', expectedOutput: 'racecar', isHidden: true  },
      { input: 'ab',      expectedOutput: 'ba',      isHidden: true  },
    ],
    tags: ['String'],
  },

  {
    slug: 'fibonacci',
    title: 'Fibonacci Number',
    difficulty: 'Easy',
    description: `## Fibonacci Number

The **Fibonacci sequence** is: 0, 1, 1, 2, 3, 5, 8, 13, 21, ...

Given \`n\`, return the \`n\`-th Fibonacci number (0-indexed).

**Example:**
\`\`\`
Input: 6
Output: 8
\`\`\`

**Constraints:** 0 ≤ n ≤ 30`,
    starterCode: {
      python: `n = int(input())
# Your code here
`,
      javascript: `const n = parseInt(require('fs').readFileSync('/dev/stdin','utf8').trim());
// Your code here
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    // Your code here
    return 0;
}
`
    },
    testCases: [
      { input: '0',  expectedOutput: '0',   isHidden: false },
      { input: '1',  expectedOutput: '1',   isHidden: false },
      { input: '6',  expectedOutput: '8',   isHidden: false },
      { input: '10', expectedOutput: '55',  isHidden: true  },
      { input: '20', expectedOutput: '6765',isHidden: true  },
    ],
    tags: ['Dynamic Programming', 'Recursion'],
  },

  {
    slug: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    description: `## Valid Palindrome

A phrase is a **palindrome** if it reads the same forward and backward.

Given a string, return \`true\` if it is a palindrome, or \`false\` otherwise.

**Example:**
\`\`\`
Input: racecar
Output: true

Input: hello
Output: false
\`\`\``,
    starterCode: {
      python: `s = input().strip()
# Your code here
`,
      javascript: `const s = require('fs').readFileSync('/dev/stdin','utf8').trim();
// Your code here
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s; cin >> s;
    // Your code here
    return 0;
}
`
    },
    testCases: [
      { input: 'racecar', expectedOutput: 'true',  isHidden: false },
      { input: 'hello',   expectedOutput: 'false', isHidden: false },
      { input: 'abba',    expectedOutput: 'true',  isHidden: true  },
      { input: 'a',       expectedOutput: 'true',  isHidden: true  },
    ],
    tags: ['String', 'Two Pointers'],
  },

  {
    slug: 'max-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    description: `## Maximum Subarray (Kadane's Algorithm)

Given an integer array \`nums\`, find the **contiguous subarray** with the largest sum and return its sum.

**Example 1:**
\`\`\`
Input: -2 1 -3 4 -1 2 1 -5 4
Output: 6
Explanation: [4,-1,2,1] has the largest sum = 6
\`\`\`

**Constraints:**
- 1 ≤ nums.length ≤ 10⁵
- Input: space-separated integers on one line`,
    starterCode: {
      python: `nums = list(map(int, input().split()))
# Your code here — hint: think about Kadane's algorithm
`,
      javascript: `const nums = require('fs').readFileSync('/dev/stdin','utf8').trim().split(' ').map(Number);
// Your code here
`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
    vector<int> nums;
    int x;
    while (cin >> x) nums.push_back(x);
    // Your code here
    return 0;
}
`
    },
    testCases: [
      { input: '-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6',  isHidden: false },
      { input: '1',                       expectedOutput: '1',  isHidden: false },
      { input: '-1',                      expectedOutput: '-1', isHidden: true  },
      { input: '5 4 -1 7 8',             expectedOutput: '23', isHidden: true  },
    ],
    tags: ['Array', 'Dynamic Programming'],
  },
];

async function seedProblems() {
  const count = await Problem.countDocuments();
  if (count > 0) return;  // already seeded

  await Problem.insertMany(PROBLEMS);
  console.log(`✅ Seeded ${PROBLEMS.length} problems`);
}

module.exports = { seedProblems };
