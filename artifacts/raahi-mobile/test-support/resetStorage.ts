import AsyncStorage from '@react-native-async-storage/async-storage';
import { closeDatabase } from '@/src/storage/database';
import { files } from './nodeSqlite';

/** Starts a test as a fresh install. */
export async function resetStorage() {
  await closeDatabase();
  files.clear();
  await AsyncStorage.clear();
}
