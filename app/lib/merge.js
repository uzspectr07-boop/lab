'use strict';

// Column-mapping helper for the dataset importer.
// Supports dotted keys so analysts can map nested report fields, e.g. "chart.axis.x".
// NOTE: this walks arbitrary key paths without filtering reserved keys.
function deepSet(target, path, value) {
  const keys = String(path).split('.');
  let node = target;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (node[key] === undefined || node[key] === null) {
      node[key] = {};
    }
    node = node[key];
  }
  node[keys[keys.length - 1]] = value;
  return target;
}

module.exports = { deepSet };
