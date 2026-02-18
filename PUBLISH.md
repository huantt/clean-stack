# Publishing Guide

## Prerequisites

1. **npm account** - Create at [npmjs.com/signup](https://www.npmjs.com/signup)
2. **Login to npm**:
   ```bash
   npm login
   ```

## Steps to Publish

### 1. Test the package locally

```bash
# Test the CLI works
node bin/clean-stack-cli.js --version
node bin/clean-stack-cli.js list

# Test package contents
npm pack --dry-run

# Create and test actual package
npm pack
npm install -g ./clean-stack-cli-1.0.0.tgz
clean-stack-cli --version
clean-stack-cli list
npm uninstall -g clean-stack-cli
rm clean-stack-cli-1.0.0.tgz
```

### 2. Publish to npm

```bash
# Make sure you're logged in
npm whoami

# Publish
npm publish
```

### 3. Verify publication

```bash
# Check on npm
npm view clean-stack-cli

# Test installation
npx clean-stack-cli@latest --version
npm install -g clean-stack-cli@latest
clean-stack-cli --version
```

### 4. Create GitHub Release

1. Go to https://github.com/huantt/clean-stack-cli/releases
2. Click "Create a new release"
3. Tag version: `v1.0.0`
4. Release title: `v1.0.0 - Initial Release`
5. Description: Copy from CHANGELOG.md
6. Publish release

## Updating Versions

For future releases:

```bash
# Patch release (1.0.0 -> 1.0.1)
npm version patch

# Minor release (1.0.0 -> 1.1.0)
npm version minor

# Major release (1.0.0 -> 2.0.0)
npm version major

# Then publish
git push --tags
npm publish
```

## Troubleshooting

**"Package name already taken"**
- The name `clean-stack-cli` is now registered to this package

**"Not logged in"**
- Run `npm login` and enter credentials

**"Permission denied"**
- Ensure you have publish rights to the package
- For first publish, the package name must be available

## Post-Publish

- Update badges in README if needed
- Share on social media
- Monitor npm downloads: `npm view clean-stack-cli`
