import { test as shTest } from 'playwright-self-healing';
import { expect } from '@playwright/test';

export const test = shTest;
export { expect };
