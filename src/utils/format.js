import prettyBytes from 'pretty-bytes';
import chalk from 'chalk';

/**
 * Format bytes to human-readable string
 */
export function formatSize(bytes) {
  return prettyBytes(bytes);
}

/**
 * Format a path for display (shorten if too long)
 */
export function formatPath(fullPath, maxLength = 60) {
  if (fullPath.length <= maxLength) {
    return fullPath;
  }

  // Simply truncate from the beginning
  return '...' + fullPath.slice(-maxLength);
}

/**
 * Get color for category
 */
export function getCategoryColor(category) {
  const colors = {
    dependency: chalk.blue,
    build: chalk.yellow,
    cache: chalk.magenta,
    coverage: chalk.cyan,
    infrastructure: chalk.green,
    docker: chalk.blueBright,
    custom: chalk.white,
    unknown: chalk.gray,
  };

  return colors[category] || chalk.gray;
}

/**
 * Format category badge
 */
export function formatCategory(category) {
  const color = getCategoryColor(category);
  return color(`[${category}]`);
}
