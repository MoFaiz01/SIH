// React Native polyfills for Node.js modules
// This file should be imported before any other imports

// Import required polyfill modules first
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

// Define all polyfills in an IIFE to ensure immediate execution
(function setupPolyfills() {
  // Ensure global object exists
  let globalObj;
  if (typeof global !== 'undefined') {
    globalObj = global;
  } else if (typeof globalThis !== 'undefined') {
    globalObj = globalThis;
  } else if (typeof window !== 'undefined') {
    globalObj = window;
    window.global = window;
  } else if (typeof self !== 'undefined') {
    globalObj = self;
    self.global = self;
  } else {
    throw new Error('Unable to locate global object');
  }

  // Import modules after ensuring global exists
  let Buffer, process;
  try {
    Buffer = require('buffer').Buffer;
  } catch (e) {
    // Fallback if require fails
    console.warn('Could not require buffer module:', e.message);
  }
  
  try {
    process = require('process');
  } catch (e) {
    // Fallback process object
    process = {
      env: {},
      platform: 'react-native',
      version: '',
      versions: { node: '0' },
      nextTick: (fn, ...args) => setTimeout(fn, 0, ...args),
      cwd: () => '/',
      exit: () => {},
    };
  }

  // Set up global polyfills
  globalObj.Buffer = globalObj.Buffer || Buffer;
  globalObj.process = globalObj.process || process;
  
  // Set up require function
  if (!globalObj.require) {
    if (typeof require !== 'undefined') {
      globalObj.require = require;
    } else {
      // Create a minimal require function
      globalObj.require = function(moduleId) {
        switch (moduleId) {
          case 'buffer':
            return { Buffer: globalObj.Buffer };
          case 'process':
            return globalObj.process;
          case 'util':
            return {
              inherits: function(ctor, superCtor) {
                ctor.prototype = Object.create(superCtor.prototype);
                ctor.prototype.constructor = ctor;
              }
            };
          default:
            console.error(`Module '${moduleId}' not available in React Native environment`);
            return {};
        }
      };
    }
  }

  // Additional Node.js globals
  if (!globalObj.setImmediate) {
    globalObj.setImmediate = (fn, ...args) => setTimeout(fn, 0, ...args);
    globalObj.clearImmediate = clearTimeout;
  }
  
  console.log('Polyfills initialized successfully');
})();

// Re-export for explicit imports if needed
export const Buffer = global.Buffer;
export const process = global.process;
