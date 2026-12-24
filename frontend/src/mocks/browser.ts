import { setupWorker } from 'msw/browser';
import { clerkHandlers } from './clerkHandlers';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers, ...clerkHandlers);
