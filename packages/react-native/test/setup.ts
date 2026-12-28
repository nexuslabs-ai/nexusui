import {
  afterEach,
  beforeEach,
  expect,
  restoreAllMocks,
  spyOn,
} from 'react-native-harness';

// React reports unknown props and missing keys here.
beforeEach(() => {
  spyOn(console, 'error');
});

afterEach(() => {
  expect(console.error).not.toHaveBeenCalled();
  restoreAllMocks();
});
