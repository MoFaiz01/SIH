/**
 * Essential polyfills for React Native
 */

// Import essential polyfills first
require('react-native-get-random-values');
require('react-native-url-polyfill/auto');

// Import required modules
const { Buffer } = require('buffer');
const process = require('process');

// Ensure global object exists and set up essential polyfills
if (typeof global !== 'undefined') {
  // Set up Buffer and process globally
  global.Buffer = global.Buffer || Buffer;
  global.process = global.process || process;
  
  // Set up setImmediate polyfill
  if (typeof global.setImmediate === 'undefined') {
    global.setImmediate = (callback, ...args) => setTimeout(callback, 0, ...args);
    global.clearImmediate = (immediateId) => clearTimeout(immediateId);
  }
}

console.log('Essential polyfills initialized');
