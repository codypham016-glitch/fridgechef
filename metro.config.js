const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The barcode decoder that some browsers need is served as a file.
config.resolver.assetExts.push('wasm');

module.exports = config;
