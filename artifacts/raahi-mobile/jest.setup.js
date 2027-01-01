jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-keyboard-controller', () =>
  require('react-native-keyboard-controller/jest'),
);
// The real SQL runs on Node's own SQLite.
jest.mock('expo-sqlite', () => require('./test-support/nodeSqlite'));
