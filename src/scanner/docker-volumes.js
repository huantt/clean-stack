import fs from 'fs/promises';
import path from 'path';
import yaml from 'js-yaml';
import fastGlob from 'fast-glob';

/**
 * Find all docker-compose files in a directory
 * @param {string} rootPath - Root directory to search
 * @param {number} maxDepth - Maximum search depth
 * @returns {Promise<Array<string>>} - Array of docker-compose file paths
 */
async function findDockerComposeFiles(rootPath, maxDepth = 10) {
  const patterns = [
    '**/docker-compose.yml',
    '**/docker-compose.yaml',
    '**/docker-compose.*.yml',
    '**/docker-compose.*.yaml',
    '**/compose.yml',
    '**/compose.yaml',
  ];

  const files = await fastGlob(patterns, {
    cwd: rootPath,
    absolute: true,
    deep: maxDepth,
    suppressErrors: true,
    followSymbolicLinks: false,
  });

  return files;
}

/**
 * Parse docker-compose file and extract volume paths
 * @param {string} filePath - Path to docker-compose file
 * @param {string} rootPath - Root directory for resolving relative paths
 * @returns {Promise<Array<Object>>} - Array of volume information
 */
async function parseDockerComposeFile(filePath, rootPath) {
  const volumes = [];

  try {
    const content = await fs.readFile(filePath, 'utf8');
    const composeConfig = yaml.load(content);

    if (!composeConfig || typeof composeConfig !== 'object') {
      return volumes;
    }

    const composeDir = path.dirname(filePath);

    // Parse services volumes
    if (composeConfig.services) {
      for (const [serviceName, service] of Object.entries(composeConfig.services)) {
        if (!service.volumes || !Array.isArray(service.volumes)) {
          continue;
        }

        for (const volume of service.volumes) {
          let volumePath = null;
          let volumeType = 'bind';

          // Handle different volume formats
          if (typeof volume === 'string') {
            // Format: "host:container" or "./path:container"
            const parts = volume.split(':');
            if (parts.length >= 2) {
              const hostPath = parts[0];

              // Only process bind mounts (local paths)
              if (hostPath.startsWith('.') || hostPath.startsWith('/') || hostPath.startsWith('~')) {
                volumePath = hostPath;
              } else {
                // Named volume - check if defined in top-level volumes
                const volumeName = hostPath;
                if (composeConfig.volumes && composeConfig.volumes[volumeName]) {
                  const volumeConfig = composeConfig.volumes[volumeName];
                  if (volumeConfig && volumeConfig.driver_opts && volumeConfig.driver_opts.device) {
                    volumePath = volumeConfig.driver_opts.device;
                  }
                }
              }
            }
          } else if (typeof volume === 'object') {
            // Format: { type: "bind", source: "...", target: "..." }
            if (volume.type === 'bind' && volume.source) {
              volumePath = volume.source;
            }
          }

          if (volumePath) {
            // Resolve relative paths
            let absolutePath;
            if (volumePath.startsWith('.')) {
              absolutePath = path.resolve(composeDir, volumePath);
            } else if (volumePath.startsWith('~')) {
              absolutePath = path.resolve(process.env.HOME, volumePath.substring(2));
            } else {
              absolutePath = path.resolve(volumePath);
            }

            // Only include paths within the scan root
            if (absolutePath.startsWith(rootPath)) {
              // Check if directory exists
              try {
                const stats = await fs.stat(absolutePath);
                if (stats.isDirectory()) {
                  volumes.push({
                    path: absolutePath,
                    composeFile: filePath,
                    serviceName,
                    volumeType,
                  });
                }
              } catch (err) {
                // Directory doesn't exist, skip
              }
            }
          }
        }
      }
    }
  } catch (err) {
    // Failed to parse file - skip silently
    console.warn(`Warning: Failed to parse ${filePath}: ${err.message}`);
  }

  return volumes;
}

/**
 * Scan for Docker volumes in docker-compose files
 * @param {string} rootPath - Root directory to scan
 * @param {Object} options - Scan options
 * @param {number} options.maxDepth - Maximum directory depth
 * @returns {Promise<Array<Object>>} - Array of Docker volume artifacts
 */
export async function scanDockerVolumes(rootPath, options = {}) {
  const { maxDepth = 10 } = options;

  // Find all docker-compose files
  const composeFiles = await findDockerComposeFiles(rootPath, maxDepth);

  if (composeFiles.length === 0) {
    return [];
  }

  // Parse each compose file and extract volumes
  const allVolumes = [];
  for (const composeFile of composeFiles) {
    const volumes = await parseDockerComposeFile(composeFile, rootPath);
    allVolumes.push(...volumes);
  }

  // Deduplicate volumes by path
  const uniqueVolumes = new Map();
  for (const volume of allVolumes) {
    if (!uniqueVolumes.has(volume.path)) {
      uniqueVolumes.set(volume.path, {
        path: volume.path,
        name: path.basename(volume.path),
        category: 'docker',
        description: `Docker volume from ${path.basename(volume.composeFile)}`,
        composeFile: volume.composeFile,
        serviceName: volume.serviceName,
        size: 0, // Will be calculated later
      });
    } else {
      // Add additional service reference
      const existing = uniqueVolumes.get(volume.path);
      existing.description += `, ${volume.serviceName}`;
    }
  }

  return Array.from(uniqueVolumes.values());
}

/**
 * Get summary of docker-compose files found
 * @param {string} rootPath - Root directory to scan
 * @param {number} maxDepth - Maximum search depth
 * @returns {Promise<Object>} - Summary information
 */
export async function getDockerComposeSummary(rootPath, maxDepth = 10) {
  const composeFiles = await findDockerComposeFiles(rootPath, maxDepth);

  return {
    filesFound: composeFiles.length,
    files: composeFiles.map(f => path.relative(rootPath, f)),
  };
}
