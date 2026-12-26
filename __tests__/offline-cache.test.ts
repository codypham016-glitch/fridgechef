import AsyncStorage from '@react-native-async-storage/async-storage';

import { clearDevice, openCache } from '@/services/offline-cache';
import { queryClient } from '@/services/query-client';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const keys = () => AsyncStorage.getAllKeys();

describe('what is kept on the device', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await AsyncStorage.clear();
  });
  afterEach(() => {
    queryClient.clear();
    jest.useRealTimers();
  });

  it('keeps what someone last saw', async () => {
    const close = await openCache('ana');
    queryClient.setQueryData(['kitchen'], ['Milk']);
    await jest.advanceTimersByTimeAsync(3000);
    expect(await keys()).toEqual(['cache:ana']);
    close();
  });

  it('does not write a waiting copy back after signing out', async () => {
    const close = await openCache('ana');
    queryClient.setQueryData(['kitchen'], ['Milk']);
    await jest.advanceTimersByTimeAsync(100);
    // A second change so soon after the first one waits its turn.
    queryClient.setQueryData(['kitchen'], ['Milk', 'Eggs']);
    queryClient.clear();
    close();
    await clearDevice();
    await jest.advanceTimersByTimeAsync(5000);
    expect(await keys()).toEqual([]);
  });
});
