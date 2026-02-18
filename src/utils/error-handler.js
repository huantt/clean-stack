import chalk from 'chalk';

/**
 * Handle and format errors for display
 */
export function handleError(error, context = '') {
  const prefix = context ? `${context}: ` : '';

  if (error.code === 'ENOENT') {
    console.error(chalk.red(`${prefix}Path does not exist`));
  } else if (error.code === 'EACCES' || error.code === 'EPERM') {
    console.error(chalk.red(`${prefix}Permission denied`));
  } else if (error.message) {
    console.error(chalk.red(`${prefix}${error.message}`));
  } else {
    console.error(chalk.red(`${prefix}An unknown error occurred`));
  }
}

/**
 * Validate that a path is safe for deletion
 * Returns true if safe, false otherwise
 */
export function isSafeToDelete(targetPath, rootPath) {
  // Path must be within the scanned root directory
  if (!targetPath.startsWith(rootPath)) {
    return false;
  }

  // Path must not be the root itself
  if (targetPath === rootPath) {
    return false;
  }

  // Path must not be a system directory
  const systemPaths = ['/', '/usr', '/bin', '/sbin', '/etc', '/var', '/home', '/Users'];
  if (systemPaths.includes(targetPath)) {
    return false;
  }

  return true;
}
