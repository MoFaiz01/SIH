// Shims for Node.js modules in React Native
import { Buffer } from 'buffer';
import process from 'process';

// Export shims for modules that might be imported by dependencies
export const crypto = require('expo-crypto');
export { Buffer, process };

// Global shims
if (typeof global !== 'undefined') {
  global.Buffer = Buffer;
  global.process = process;
}
