# Docker Volume Scanning

CleanStack can automatically detect and help you clean up Docker volumes defined in docker-compose files.

## How It Works

When you use the `--docker-volumes` flag, CleanStack will:

1. **Find docker-compose files** - Searches for:
   - `docker-compose.yml`
   - `docker-compose.yaml`
   - `docker-compose.*.yml` (e.g., `docker-compose.dev.yml`, `docker-compose.prod.yml`)
   - `compose.yml`
   - `compose.yaml`

2. **Parse YAML configurations** - Extracts volume mount information from:
   - Service volumes (both short and long syntax)
   - Bind mounts (local directories)

3. **Resolve paths** - Handles:
   - Relative paths (`./data`, `../shared`)
   - Absolute paths (only if within scan root)
   - Home directory paths (`~/volumes`)

4. **Filter results** - Only includes:
   - Directories that actually exist
   - Paths within the scanned directory
   - Local bind mounts (not named volumes or external volumes)

## Usage

### Basic usage
```bash
clean-stack-cli scan --docker-volumes
```

### Scan specific project
```bash
clean-stack-cli scan ~/my-docker-project --docker-volumes
```

### Combine with other filters
```bash
# Only large Docker volumes
clean-stack-cli scan --docker-volumes --min-size 1GB

# Docker volumes and node_modules
clean-stack-cli scan --docker-volumes

# Only Docker volumes, ignore everything else
clean-stack-cli scan --docker-volumes --include ""
```

## What Gets Detected

### ✅ Detected (Local Bind Mounts)

```yaml
services:
  web:
    volumes:
      # Short syntax with relative path
      - ./data:/var/www/data

      # Short syntax with absolute path (if in scan root)
      - /home/user/project/logs:/var/log

      # Long syntax
      - type: bind
        source: ./postgres-data
        target: /var/lib/postgresql/data
```

### ❌ Not Detected

```yaml
services:
  web:
    volumes:
      # Named volumes (managed by Docker)
      - db-data:/var/lib/mysql

      # tmpfs mounts
      - type: tmpfs
        target: /tmp

      # Absolute paths outside scan root
      - /var/system/data:/data
```

## Example Output

When scanning a Docker project:

```
Found 4 cleanable directories (2.5 GB total)

❯ ☐ [docker] postgres-data    1.2 GB
    Docker volume from docker-compose.yml

  ☐ [docker] logs              500 MB
    Docker volume from docker-compose.yml, web service

  ☐ [docker] uploads           800 MB
    Docker volume from docker-compose.prod.yml

  ☐ [dependency] node_modules  50 MB
    npm/yarn/pnpm dependencies
```

## Common Use Cases

### Clean up development volumes
```bash
# After switching branches or resetting dev environment
clean-stack-cli scan --docker-volumes --min-size 100MB
```

### Audit Docker storage usage
```bash
# Just see what's taking up space
clean-stack-cli scan ~/projects --docker-volumes
# Then quit without deleting (press Q)
```

### Clean specific Docker project
```bash
cd my-docker-project
clean-stack-cli scan --docker-volumes
```

### Clean up old project volumes
```bash
# Scan entire projects directory
clean-stack-cli scan ~/projects --docker-volumes --min-size 500MB
```

## Safety Notes

- **Volumes are only detected if they exist** - Non-existent paths are automatically skipped
- **Only local bind mounts** - Named volumes managed by Docker are not included
- **Path validation** - Only volumes within the scanned directory can be deleted
- **Explicit confirmation required** - You must select volumes before deletion
- **Services are shown** - The description shows which docker-compose file and services use each volume

## Example docker-compose.yml

Here's an example project that would have detectable volumes:

```yaml
version: '3.8'

services:
  web:
    image: nginx:alpine
    volumes:
      - ./static:/usr/share/nginx/html    # Detected
      - ./logs:/var/log/nginx             # Detected

  database:
    image: postgres:14
    volumes:
      - ./postgres-data:/var/lib/postgresql/data  # Detected
      - db-cache:/var/cache                       # Not detected (named)

  redis:
    image: redis:alpine
    volumes:
      - redis-data:/data                          # Not detected (named)

volumes:
  db-cache:
    driver: local
  redis-data:
    driver: local
```

Running `clean-stack-cli scan --docker-volumes` would detect:
- `./static`
- `./logs`
- `./postgres-data`

## Troubleshooting

### "No Docker volumes found"

This means either:
- No docker-compose files in the directory
- No local bind mount volumes defined
- The volume directories don't exist yet

### Volumes not showing up

Check that:
- The directories actually exist on disk
- The paths are relative or within the scan root
- The docker-compose file is named correctly
- The volume syntax is using bind mounts, not named volumes

### Permission errors

Some Docker volumes may be owned by root or Docker users. You may need to:
- Run with appropriate permissions
- Change ownership before cleaning: `sudo chown -R $USER ./volume-dir`
