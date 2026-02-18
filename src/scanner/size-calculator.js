import fs from 'fs/promises';
import path from 'path';
import pMap from 'p-map';

/**
 * Calculate the total size of a directory recursively
 * @param {string} dirPath - Path to the directory
 * @returns {Promise<number>} - Total size in bytes
 */
export async function calculateDirectorySize(dirPath) {
  let totalSize = 0;
  const errors = [];

  async function getSize(itemPath) {
    try {
      const stats = await fs.lstat(itemPath); // Use lstat to not follow symlinks

      if (stats.isSymbolicLink()) {
        // Don't follow symlinks
        return 0;
      }

      if (stats.isFile()) {
        return stats.size;
      }

      if (stats.isDirectory()) {
        let dirSize = 0;
        try {
          const entries = await fs.readdir(itemPath, { withFileTypes: true });

          // Process entries with limited concurrency to avoid file descriptor exhaustion
          const sizes = await pMap(
            entries,
            async (entry) => {
              const fullPath = path.join(itemPath, entry.name);
              return getSize(fullPath);
            },
            { concurrency: 10 }
          );

          dirSize = sizes.reduce((sum, size) => sum + size, 0);
        } catch (err) {
          if (err.code !== 'EACCES' && err.code !== 'EPERM') {
            errors.push({ path: itemPath, error: err.message });
          }
        }
        return dirSize;
      }

      return 0;
    } catch (err) {
      // Silently skip permission errors and other stat errors
      if (err.code !== 'EACCES' && err.code !== 'EPERM' && err.code !== 'ENOENT') {
        errors.push({ path: itemPath, error: err.message });
      }
      return 0;
    }
  }

  totalSize = await getSize(dirPath);

  return totalSize;
}

/**
 * Calculate sizes for multiple directories in parallel
 * @param {Array<{path: string}>} items - Array of items with path property
 * @returns {Promise<Array<{path: string, size: number}>>}
 */
export async function calculateSizes(items) {
  return pMap(
    items,
    async (item) => {
      const size = await calculateDirectorySize(item.path);
      return { ...item, size };
    },
    { concurrency: 5 } // Limit concurrency for directory size calculations
  );
}
