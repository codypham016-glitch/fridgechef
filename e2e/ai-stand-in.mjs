// Answers like the Claude API, with fixed text, so tests run the real server functions without a
// key or cost. It says nothing about the quality of real answers.
// Usage: node e2e/ai-stand-in.mjs [port]. See "Browser tests" in docs/TESTING.md.
import { createServer } from 'node:http';

const recipe = (title, ingredients, contains = []) => ({
  title,
  description: 'A plain test dish.',
  meals: ['lunch', 'dinner'],
  prep_minutes: 5,
  cook_minutes: 15,
  difficulty: 'easy',
  equipment: ['Frying pan'],
  ingredients: ingredients.map(([name, quantity, unit]) => ({
    name,
    quantity,
    unit,
    essential: true,
    swap: null,
  })),
  steps: [{ text: `Cook the ${ingredients.map(([name]) => name).join(', ')}.`, timer_minutes: 5 }],
  contains,
});

const recipes = [
  recipe('Test rice with tomatoes', [
    ['Rice', 150, 'g'],
    ['Tomatoes', 2, null],
    ['Basil', 1, 'bunch'],
  ]),
  // Breaks a peanut allergy on purpose. The server has to drop it.
  recipe(
    'Test peanut noodles',
    [
      ['Noodles', 200, 'g'],
      ['Peanut butter', 50, 'g'],
    ],
    ['Peanuts'],
  ),
];

function answerFor(system) {
  if (system.includes('someone who is cooking')) {
    return { answer: 'Test answer: keep the heat at medium.', swaps: [] };
  }
  if (system.includes('Writing each recipe')) return { recipes };
  return {
    items: [
      {
        name: 'Oranges',
        category: 'fruits',
        storage_location: 'refrigerator',
        amount_words: 'three oranges',
        quantity: 3,
        unit: null,
      },
    ],
  };
}

createServer((request, response) => {
  let body = '';
  request.on('data', (part) => (body += part));
  request.on('end', () => {
    const { system, model } = JSON.parse(body || '{}');
    response.setHeader('Content-Type', 'application/json');
    response.end(
      JSON.stringify({
        id: 'msg_test',
        type: 'message',
        role: 'assistant',
        model,
        content: [{ type: 'text', text: JSON.stringify(answerFor(String(system))) }],
        stop_reason: 'end_turn',
        stop_sequence: null,
        usage: { input_tokens: 10, output_tokens: 10 },
      }),
    );
  });
}).listen(Number(process.argv[2] ?? 8098), '0.0.0.0');
