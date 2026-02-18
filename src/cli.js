import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import bytes from 'bytes';
import path from 'path';
import { scanDirectory } from './scanner/index.js';
import { getPatternsByCategory } from './scanner/patterns.js';
import { showSelector } from './ui/selector.js';
import { deleteDirectories, displaySummary } from './cleaner/index.js';
import { handleError } from './utils/error-handler.js';
import { formatSize, getCategoryColor } from './utils/format.js';

const program = new Command();

program
  .name('cleanstack')
  .description('Clean up development artifacts and reclaim disk space')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan a directory for cleanable artifacts')
  .argument('[path]', 'Directory to scan', process.cwd())
  .option('--min-size <size>', 'Filter out directories smaller than specified size (e.g., 100MB)')
  .option('--max-depth <depth>', 'Maximum directory depth to scan', '10')
  .option('--include <patterns...>', 'Custom patterns to include (e.g., "build" "dist" "*.tmp")')
  .option('--ignore <patterns...>', 'Patterns to ignore (e.g., "important-cache" "keep-this")')
  .option('--docker-volumes', 'Include Docker volumes from docker-compose files')
  .action(async (targetPath, options) => {
    try {
      // Resolve path
      const scanPath = path.resolve(targetPath);

      // Parse options
      const maxDepth = parseInt(options.maxDepth, 10);
      const minSize = options.minSize ? bytes.parse(options.minSize) : 0;
      const include = options.include || [];
      const ignore = options.ignore || [];
      const includeDockerVolumes = options.dockerVolumes || false;

      // Show scanning spinner
      const spinner = ora('Scanning directories...').start();

      // Scan directory
      let artifacts = await scanDirectory(scanPath, { maxDepth, include, ignore, includeDockerVolumes });

      spinner.stop();

      // Apply size filter if specified
      if (minSize > 0) {
        const beforeCount = artifacts.length;
        artifacts = artifacts.filter(item => item.size >= minSize);
        const filteredCount = beforeCount - artifacts.length;
        if (filteredCount > 0) {
          console.log(chalk.dim(`Filtered out ${filteredCount} directories smaller than ${formatSize(minSize)}`));
        }
      }

      // Check if any artifacts found
      if (artifacts.length === 0) {
        console.log(chalk.green('✓ No cleanable artifacts found!'));
        process.exit(0);
      }

      // Calculate total size
      const totalSize = artifacts.reduce((sum, item) => sum + item.size, 0);
      console.log(chalk.cyan(`\nFound ${artifacts.length} cleanable directories (${formatSize(totalSize)} total)\n`));

      // Show interactive selector
      const selectedItems = await showSelector(artifacts);

      // Check if user cancelled
      if (!selectedItems || selectedItems.length === 0) {
        console.log(chalk.yellow('\nOperation cancelled. No directories were deleted.'));
        process.exit(0);
      }

      // Confirm deletion
      console.log(chalk.yellow(`\nDeleting ${selectedItems.length} directories...\n`));

      // Delete selected directories
      const results = await deleteDirectories(selectedItems, scanPath);

      // Display summary
      displaySummary(results);

    } catch (error) {
      handleError(error);
      process.exit(1);
    }
  });

program
  .command('list')
  .description('List all default patterns that will be scanned')
  .action(() => {
    try {
      const grouped = getPatternsByCategory();

      console.log(chalk.bold.cyan('\n📋 Default Scan Patterns\n'));

      for (const [category, patterns] of Object.entries(grouped)) {
        const color = getCategoryColor(category);
        console.log(color.bold(`\n${category.toUpperCase()}:`));

        for (const pattern of patterns) {
          console.log(`  ${chalk.yellow(pattern.name.padEnd(20))} ${chalk.dim(pattern.description)}`);
        }
      }

      console.log(chalk.dim('\n💡 Use --include to scan custom patterns'));
      console.log(chalk.dim('💡 Use --ignore to exclude specific patterns\n'));
    } catch (error) {
      handleError(error);
      process.exit(1);
    }
  });

export function runCLI() {
  program.parse();
}
