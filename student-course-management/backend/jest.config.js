module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
  verbose: true,
  coveragePathIgnorePatterns: ['/node_modules/', '/src/config/seed.js', '/src/server.js'],
};
