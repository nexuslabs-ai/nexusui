import path from 'node:path';

import { getDefaultConfig, mergeConfig } from '@react-native/metro-config';

// pnpm hoists every package to the repo's node_modules.
export default mergeConfig(getDefaultConfig(import.meta.dirname), {
  watchFolders: [path.resolve(import.meta.dirname, '../..')],
});
