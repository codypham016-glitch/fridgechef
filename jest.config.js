module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    // Jest cannot load the ES module build that React Native resolves to.
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
  testPathIgnorePatterns: ['/node_modules/', '/supabase/', '/dist/', '/e2e/'],
};
