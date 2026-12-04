export default [
  {
    files: ['src/**/*.js', 'tests/**/*.js'],
    rules: {
      'no-unused-vars': 'error',
    },
  },
  {
    files: ['src/main.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['./controllers/*', './repositories/*', './connectors/*', './mappers/*', './models/*'] }],
    },
  },
  {
    files: ['src/controllers/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['three', 'three/*', '../screens/*', '../objects/*'] }],
      'no-restricted-globals': ['error', 'document', 'window'],
    },
  },
  {
    files: ['src/screens/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['../repositories/*', '../connectors/*', '../mappers/*', '../models/*'] }],
    },
  },
  {
    files: ['src/objects/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['../controllers/*', '../repositories/*', '../connectors/*', '../mappers/*', '../screens/*'] }],
    },
  },
  {
    files: ['src/mappers/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['three', '../controllers/*', '../repositories/*', '../connectors/*', '../screens/*', '../objects/*'] }],
    },
  },
  {
    files: ['src/models/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['*'] }],
    },
  },
];
