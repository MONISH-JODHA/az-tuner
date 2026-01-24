// Initialize scheduler on server startup
// This should be called when the Next.js server starts

import { initializeScheduler } from '@/lib/scheduler';

// Initialize the scheduler when this module is imported
if (typeof window === 'undefined') {
  // Only run on server-side
  console.log('Initializing CloudKeeper Tuner scheduler...');
  
  // Small delay to ensure database is ready
  setTimeout(() => {
    try {
      initializeScheduler();
      console.log('Scheduler initialized successfully');
    } catch (error) {
      console.error('Failed to initialize scheduler:', error);
    }
  }, 2000);
}

export {};
