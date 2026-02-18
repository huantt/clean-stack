/**
 * Detection patterns for common development artifacts
 */

export const ARTIFACT_PATTERNS = [
  // JavaScript/Node.js dependencies
  {
    name: 'node_modules',
    pattern: '**/node_modules',
    category: 'dependency',
    description: 'npm/yarn/pnpm dependencies',
  },
  {
    name: '.pnpm',
    pattern: '**/.pnpm',
    category: 'dependency',
    description: 'pnpm store',
  },
  {
    name: 'bower_components',
    pattern: '**/bower_components',
    category: 'dependency',
    description: 'Bower dependencies',
  },

  // Build outputs
  {
    name: 'dist',
    pattern: '**/dist',
    category: 'build',
    description: 'Distribution build output',
  },
  {
    name: 'build',
    pattern: '**/build',
    category: 'build',
    description: 'Build output',
  },
  {
    name: 'out',
    pattern: '**/out',
    category: 'build',
    description: 'Output directory',
  },
  {
    name: '.next',
    pattern: '**/.next',
    category: 'build',
    description: 'Next.js build output',
  },
  {
    name: '.nuxt',
    pattern: '**/.nuxt',
    category: 'build',
    description: 'Nuxt.js build output',
  },
  {
    name: 'target',
    pattern: '**/target',
    category: 'build',
    description: 'Rust/Maven build output',
  },

  // Caches
  {
    name: '.cache',
    pattern: '**/.cache',
    category: 'cache',
    description: 'Generic cache directory',
  },
  {
    name: '.parcel-cache',
    pattern: '**/.parcel-cache',
    category: 'cache',
    description: 'Parcel bundler cache',
  },
  {
    name: '.turbo',
    pattern: '**/.turbo',
    category: 'cache',
    description: 'Turborepo cache',
  },
  {
    name: '.pytest_cache',
    pattern: '**/.pytest_cache',
    category: 'cache',
    description: 'Pytest cache',
  },
  {
    name: '__pycache__',
    pattern: '**/__pycache__',
    category: 'cache',
    description: 'Python bytecode cache',
  },
  {
    name: '.eslintcache',
    pattern: '**/.eslintcache',
    category: 'cache',
    description: 'ESLint cache',
  },

  // Python virtual environments
  {
    name: 'venv',
    pattern: '**/venv',
    category: 'dependency',
    description: 'Python virtual environment',
  },
  {
    name: '.venv',
    pattern: '**/.venv',
    category: 'dependency',
    description: 'Python virtual environment',
  },
  {
    name: 'env',
    pattern: '**/env',
    category: 'dependency',
    description: 'Python virtual environment',
  },
  {
    name: 'virtualenv',
    pattern: '**/virtualenv',
    category: 'dependency',
    description: 'Python virtual environment',
  },

  // Coverage reports
  {
    name: 'coverage',
    pattern: '**/coverage',
    category: 'coverage',
    description: 'Code coverage reports',
  },
  {
    name: '.nyc_output',
    pattern: '**/.nyc_output',
    category: 'coverage',
    description: 'NYC coverage output',
  },
  {
    name: 'htmlcov',
    pattern: '**/htmlcov',
    category: 'coverage',
    description: 'Python coverage HTML reports',
  },

  // Infrastructure
  {
    name: '.terraform',
    pattern: '**/.terraform',
    category: 'infrastructure',
    description: 'Terraform cache',
  },
];

/**
 * Get all glob patterns for scanning
 */
export function getGlobPatterns() {
  return ARTIFACT_PATTERNS.map(p => p.pattern);
}

/**
 * Get pattern metadata by directory name
 */
export function getPatternByName(dirName) {
  return ARTIFACT_PATTERNS.find(p => p.name === dirName);
}

/**
 * Get all patterns grouped by category
 */
export function getPatternsByCategory() {
  const grouped = {};

  for (const pattern of ARTIFACT_PATTERNS) {
    if (!grouped[pattern.category]) {
      grouped[pattern.category] = [];
    }
    grouped[pattern.category].push(pattern);
  }

  return grouped;
}
