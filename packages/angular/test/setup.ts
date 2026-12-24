import { getTestBed } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { afterEach, beforeEach, expect, vi } from 'vitest';

// Lets Angular compile each test's template in the browser.
import '@angular/compiler';

getTestBed().initTestEnvironment(
  BrowserTestingModule,
  platformBrowserTesting()
);

// Angular reports unknown elements and properties here.
beforeEach(() => {
  vi.spyOn(console, 'error');
});

afterEach(() => {
  getTestBed().resetTestingModule();
  expect(console.error).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});
