import {
  createContext,
  FC,
  ReactNode,
  use,
  useMemo,
} from 'react';
import { call } from '@decky/api';
import debounce from 'just-debounce';

import log from '../utils/log';

export const SettingsContext = createContext({});

type SettingsContextType = {
  set: (key: any, value: any, immediate?: boolean) => void;
  get: (key: any, fallback: any) => Promise<any>;
  settings: any;
};

export const SettingsProvider: FC<{ children: ReactNode }> = ({ children }) => {
  // Writes go straight to the backend. Going through React state saved only the
  // last of several settings set in the same tick, since the updates were batched.
  const save = useMemo(() => async (key: any, value: any) => {
    log('writing setting', key, value);
    await call('set_setting', key, value);
  }, []);

  // One debounced writer per key: a single shared one kept only the last call,
  // dropping a different key set within the same 1.5 seconds.
  const debouncedSaves = useMemo(() => new Map<any, (value: any, generation: number) => void>(), []);
  // Bumped on every set, so a pending debounced write that is older than the newest set is dropped
  const generations = useMemo(() => new Map<any, number>(), []);

  const set = useMemo(() => (key, value, immediate = false) => {
    const generation = (generations.get(key) ?? 0) + 1;
    generations.set(key, generation);
    if (immediate) {
      return save(key, value);
    }
    let saveLater = debouncedSaves.get(key);
    if (!saveLater) {
      saveLater = debounce((latest: any, latestGeneration: number) => {
        if (generations.get(key) === latestGeneration) save(key, latest);
      }, 1500);
      debouncedSaves.set(key, saveLater);
    }
    return saveLater(value, generation);
  }, [save, debouncedSaves, generations]) as SettingsContextType['set'];

  const get: SettingsContextType['get'] = useMemo(() => async (key, fallback) => {
    return await call('get_setting', key, fallback);
  }, []);

  return (
    <SettingsContext value={{ set, get }}>
      {children}
    </SettingsContext>
  );
};

export const useSettings = () => use(SettingsContext) as SettingsContextType;

export default useSettings;
