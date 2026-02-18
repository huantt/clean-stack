# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-02-17

### Added
- Initial release of CleanStack
- Interactive TUI for selecting directories to delete
- Smart detection of 20+ common development artifacts
- Support for Node.js, Python, Rust, and infrastructure tools
- Size calculation and human-readable formatting
- Custom include/exclude pattern support
- Docker volume scanning from docker-compose files
- Minimum size filtering
- Maximum depth control
- List command to show all default patterns
- Comprehensive safety checks and validations
- Color-coded category badges
- Progress indicators and spinners
- Summary reports after deletion

### Categories Supported
- **Dependencies**: node_modules, .pnpm, venv, virtualenv
- **Build outputs**: dist, build, .next, .nuxt, target
- **Caches**: .cache, .parcel-cache, .turbo, __pycache__
- **Coverage**: coverage, .nyc_output, htmlcov
- **Infrastructure**: .terraform
- **Docker**: Local volumes from docker-compose files

### Features
- `--min-size` filter for focusing on large directories
- `--max-depth` to control scan depth
- `--include` for custom patterns
- `--ignore` to exclude specific patterns
- `--docker-volumes` to scan Docker compose volumes
- Interactive keyboard controls (arrows, space, enter, quit)
- Parallel scanning for performance
- Safe deletion with multiple validation layers

### Documentation
- Comprehensive README with examples
- DOCKER.md for Docker volume feature
- EXAMPLES.md with real-world use cases
- CONTRIBUTING.md for contributors
- Detailed inline code documentation

[1.0.0]: https://github.com/huantt/clean-stack-cli/releases/tag/v1.0.0
