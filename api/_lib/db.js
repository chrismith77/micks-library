import { neon } from '@neondatabase/serverless';
import { createHandlers } from './books.js';

// DATABASE_URL is added by the Neon integration in Vercel. EDIT_CODE is set by hand.
export const handlers = () => createHandlers(neon(process.env.DATABASE_URL), process.env.EDIT_CODE || '');
