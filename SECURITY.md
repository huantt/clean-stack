# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability in CleanStack, please follow these steps:

### 1. Do Not Open a Public Issue

Please do not report security vulnerabilities through public GitHub issues.

### 2. Report Privately

Send an email to: **security@cleanstack.dev** (or your GitHub security advisories)

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### 3. Response Timeline

- **Initial Response**: Within 48 hours
- **Status Update**: Within 7 days
- **Fix Timeline**: Depends on severity (critical issues prioritized)

### 4. Disclosure Policy

- We will acknowledge receipt of your report
- We will provide an estimated timeline for a fix
- We will notify you when the vulnerability is fixed
- We will credit you in the release notes (if desired)

## Security Considerations

### What CleanStack Does

- Scans directories for matching patterns
- Calculates directory sizes
- Deletes directories with user confirmation

### Built-in Safety Features

1. **Path Validation** - Only operates within specified directory
2. **No System Paths** - Prevents deletion of system directories
3. **Explicit Confirmation** - Requires user selection before deletion
4. **No Symlink Following** - Doesn't follow symbolic links
5. **Input Validation** - Validates all user inputs

### What CleanStack Does NOT Do

- Does not execute code from scanned directories
- Does not send data over the network
- Does not modify files (only deletes entire directories)
- Does not require elevated permissions

### Best Practices for Users

1. **Review before deleting** - Always check what's selected
2. **Test in safe directory first** - Try on test data
3. **Backup important data** - Before running on production
4. **Use --min-size** - Start with large files only
5. **Check .gitignore** - Ensure important files are tracked

### Dependencies

We regularly update dependencies to patch security vulnerabilities. Run:

```bash
npm audit
```

To check for known vulnerabilities in dependencies.

## Security Updates

Security fixes will be released as:
- **Critical**: Patch release within 24-48 hours
- **High**: Patch release within 1 week
- **Medium**: Patch release within 2 weeks
- **Low**: Included in next regular release

## Safe Usage

### ✅ Safe Operations

```bash
# Scan and review (safe - you can quit without deleting)
cleanstack scan ~/projects

# Filter by size (safer - only large directories)
cleanstack scan --min-size 1GB

# Test in isolated directory
cleanstack scan ~/test-cleanup
```

### ⚠️ Use with Caution

```bash
# Scanning system directories (not recommended)
cleanstack scan /

# Running as root (not recommended)
sudo cleanstack scan ~/projects

# Automated deletion (requires caution)
# CleanStack is interactive by design - automation not supported
```

## Contact

For security concerns: **security@cleanstack.dev**

For general issues: [GitHub Issues](https://github.com/yourusername/cleanstack/issues)
