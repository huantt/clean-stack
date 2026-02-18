# Quick Start Guide

Get started with CleanStack in under 2 minutes!

## Installation

```bash
npm install -g clean-stack-cli
```

Or use without installing:

```bash
npx clean-stack-cli scan
```

## Your First Scan

### 1. Scan your projects directory

```bash
clean-stack-cli scan ~/projects
```

### 2. Navigate and select

Use keyboard controls:
- **↑ ↓** - Move through the list
- **Space** - Toggle selection
- **A** - Select all
- **Enter** - Delete selected
- **Q** - Quit without deleting

### 3. Review the results

CleanStack shows you:
- Directory name and category
- Size of each directory
- Full path
- Running total of selected items

### 4. Confirm deletion

Press **Enter** to delete selected directories. CleanStack will:
- Delete each directory safely
- Show progress for each deletion
- Display summary of space freed

## Common Use Cases

### Clean up after a project

```bash
cd my-project
clean-stack-cli scan
```

### Find only large artifacts

```bash
clean-stack-cli scan --min-size 500MB
```

### Clean Docker volumes

```bash
clean-stack-cli scan --docker-volumes
```

### See what patterns are available

```bash
clean-stack-cli list
```

## Safety Tips

✅ **Do this:**
- Review selections before confirming
- Start with `--min-size` to focus on large files
- Use Q to quit and review without deleting
- Test in a safe directory first

❌ **Avoid this:**
- Don't scan system directories
- Don't run as root/sudo unnecessarily
- Don't select directories you're unsure about

## Next Steps

- Read the [full documentation](./README.md)
- Learn about [Docker volume scanning](./DOCKER.md)
- See [more examples](./EXAMPLES.md)
- Check out [contributing guide](./CONTRIBUTING.md)

## Getting Help

- Run `clean-stack-cli --help` for command help
- Open an [issue](https://github.com/yourusername/cleanstack/issues) on GitHub
- Read the [documentation](./README.md)

## Typical Workflow

```bash
# 1. See what you can clean
clean-stack-cli scan ~/projects --min-size 100MB

# 2. Navigate and select directories
# Use arrow keys and space bar

# 3. Press Q to review (no deletion)
# Or press Enter to confirm deletion

# 4. Check summary
# See how much space was freed
```

That's it! You're now ready to reclaim disk space with CleanStack. 🎉
