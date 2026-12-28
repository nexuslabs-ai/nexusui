import {
  androidEmulator,
  androidPlatform,
} from '@react-native-harness/platform-android';
import {
  applePlatform,
  appleSimulator,
} from '@react-native-harness/platform-apple';

const bundleId = 'so.nexusui.testapp';

export default {
  entryPoint: './test/app/index.js',
  appRegistryComponentName: 'NexusTestApp',
  runners: [
    applePlatform({
      name: 'ios',
      device: appleSimulator('iPhone 17', process.env.IOS_VERSION ?? ''),
      bundleId,
    }),
    androidPlatform({
      name: 'android',
      // Harness creates this emulator the first time.
      device: androidEmulator('NexusUI_API_36', {
        apiLevel: 36,
        profile: 'pixel_9',
        diskSize: '6G',
        heapSize: '1G',
      }),
      bundleId,
    }),
  ],
};
