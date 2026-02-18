import fs from 'fs-extra';
import ora from 'ora';
import chalk from 'chalk';
import { formatSize } from '../utils/format.js';
import { isSafeToDelete } from '../utils/error-handler.js';

/**
 * Delete selected directories safely
 * @param {Array<Object>} selectedItems - Array of items to delete
 * @param {string} rootPath - Root directory that was scanned
 * @returns {Promise<Object>} - Deletion results
 */
export async function deleteDirectories(selectedItems, rootPath) {
  const results = {
    deleted: [],
    failed: [],
    totalSize: 0,
    totalCount: 0,
  };

  for (const item of selectedItems) {
    const spinner = ora(`Deleting ${item.name}...`).start();

    try {
      // Safety check
      if (!isSafeToDelete(item.path, rootPath)) {
        spinner.fail(chalk.red(`Skipped (unsafe path): ${item.name}`));
        results.failed.push({
          ...item,
          error: 'Path is outside scan root or unsafe',
        });
        continue;
      }

      // Delete the directory
      await fs.remove(item.path);

      spinner.succeed(chalk.green(`Deleted ${item.name} (${formatSize(item.size)})`));
      results.deleted.push(item);
      results.totalSize += item.size;
      results.totalCount++;
    } catch (error) {
      spinner.fail(chalk.red(`Failed to delete ${item.name}: ${error.message}`));
      results.failed.push({
        ...item,
        error: error.message,
      });
    }
  }

  return results;
}

/**
 * Display deletion summary
 */
export function displaySummary(results) {
  console.log('\n' + chalk.bold('=== Summary ==='));
  console.log(chalk.green(`✓ Successfully deleted: ${results.totalCount} directories`));
  console.log(chalk.green(`✓ Space freed: ${formatSize(results.totalSize)}`));

  if (results.failed.length > 0) {
    console.log(chalk.red(`✗ Failed: ${results.failed.length} directories`));
    results.failed.forEach(item => {
      console.log(chalk.red(`  - ${item.name}: ${item.error}`));
    });
  }
}
