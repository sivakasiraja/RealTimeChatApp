// Shim for Expo entry resolution.
// Some Expo setups still attempt to resolve App from the project root.
// Our actual app lives in src/App.js.

export { default } from './src/App';

