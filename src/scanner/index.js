import fastGlob from 'fast-glob';
import path from 'path';
import fs from 'fs/promises';
import { ARTIFACT_PATTERNS } from './patterns.js';
import { calculateSizes } from './size-calculator.js';
import { scanDockerVolumes } from './docker-volumes.js';

const MAX_DEPTH = 10;

/**
 * Scan a directory for cleanable artifacts
 * @param {string} rootPath - Root directory to scan
 * @param {Object} options - Scan options
 * @param {number} options.maxDepth - Maximum directory depth
 * @param {Array<string>} options.include - Custom patterns to include
 * @param {Array<string>} options.ignore - Custom patterns to ignore
 * @param {boolean} options.includeDockerVolumes - Include Docker volumes from docker-compose files
 * @returns {Promise<Array<Object>>} - Array of detected artifacts
 */
export async function scanDirectory(rootPath, options = {}) {
  const { maxDepth = MAX_DEPTH, include = [], ignore = [], includeDockerVolumes = false } = options;

  // Resolve to absolute path
  const absolutePath = path.resolve(rootPath);

  // Verify the path exists and is a directory
  try {
    const stats = await fs.stat(absolutePath);
    if (!stats.isDirectory()) {
      throw new Error(`Path is not a directory: ${absolutePath}`);
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`Directory does not exist: ${absolutePath}`);
    }
    if (err.code === 'EACCES') {
      throw new Error(`Permission denied: ${absolutePath}`);
    }
    throw err;
  }

  // Build glob patterns with depth limit
  // If custom include patterns provided, use those; otherwise use default patterns
  const patterns = include.length > 0
    ? include.map(p => p.startsWith('**/') ? p : `**/${p}`)
    : ARTIFACT_PATTERNS.map(p => p.pattern);

  // Build ignore patterns
  const ignorePatterns = [
    '**/node_modules/**/node_modules/**', // Avoid nested node_modules
    ...ignore.map(p => p.startsWith('**/') ? p : `**/${p}`),
  ];

  // Scan for matching directories
  const foundPaths = await fastGlob(patterns, {
    cwd: absolutePath,
    onlyDirectories: true,
    absolute: true,
    deep: maxDepth,
    ignore: ignorePatterns,
    suppressErrors: true, // Continue on permission errors
    followSymbolicLinks: false,
  });

  // Remove duplicates and nested paths
  const uniquePaths = deduplicatePaths(foundPaths);

  // Build artifact objects with metadata
  const artifacts = uniquePaths.map(foundPath => {
    const dirName = path.basename(foundPath);
    const pattern = ARTIFACT_PATTERNS.find(p => {
      // Match by directory name
      return p.name === dirName || p.pattern.endsWith(`/${dirName}`) || p.pattern.endsWith(`/${dirName}/**`);
    });

    return {
      path: foundPath,
      name: dirName,
      category: pattern?.category || 'custom',
      description: pattern?.description || 'Custom pattern',
      size: 0, // Will be calculated later
    };
  });

  // Scan for Docker volumes if requested
  let dockerVolumes = [];
  if (includeDockerVolumes) {
    dockerVolumes = await scanDockerVolumes(absolutePath, { maxDepth });
  }

  // Combine artifacts and docker volumes
  const allArtifacts = [...artifacts, ...dockerVolumes];

  // Remove duplicates (in case a docker volume is also matched by pattern)
  const uniqueArtifacts = deduplicateArtifacts(allArtifacts);

  // Calculate sizes for all artifacts
  const artifactsWithSizes = await calculateSizes(uniqueArtifacts);

  // Sort by size descending
  artifactsWithSizes.sort((a, b) => b.size - a.size);

  return artifactsWithSizes;
}

/**
 * Remove nested paths and duplicates
 * For example, if we have both /path/to/node_modules and /path/to/node_modules/pkg/node_modules,
 * we only keep the parent /path/to/node_modules
 */
function deduplicatePaths(paths) {
  const sorted = [...paths].sort();
  const result = [];

  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    const isNested = result.some(existing => {
      // Check if current is nested under existing
      return current.startsWith(existing + path.sep);
    });

    if (!isNested) {
      result.push(current);
    }
  }

  return result;
}

/**
 * Remove duplicate artifacts by path
 */
function deduplicateArtifacts(artifacts) {
  const seen = new Map();

  for (const artifact of artifacts) {
    if (!seen.has(artifact.path)) {
      seen.set(artifact.path, artifact);
    } else {
      // Keep the one with more specific category (prefer docker over custom)
      const existing = seen.get(artifact.path);
      if (artifact.category === 'docker' && existing.category === 'custom') {
        seen.set(artifact.path, artifact);
      }
    }
  }

  return Array.from(seen.values());
}
