# Contributing to CleanStack

Thank you for your interest in contributing to CleanStack! We welcome contributions from the community.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/huantt/clean-stack-cli.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Development

### Project Structure

```
clean-stack/
├── src/
│   ├── scanner/          # Directory scanning and pattern detection
│   ├── ui/               # Interactive terminal UI
│   ├── cleaner/          # Deletion logic
│   └── utils/            # Utility functions
├── bin/                  # Executable entry point
└── tests/                # Test files (future)
```

### Running Locally

```bash
# Run directly
node bin/cleanstack.js scan <path>

# Or link globally for testing
npm link
cleanstack scan <path>
```

### Code Style

- Use ES modules (import/export)
- Follow existing code style
- Add comments for complex logic
- Keep functions focused and small
- Use descriptive variable names

### Adding New Patterns

To add new artifact detection patterns, edit `src/scanner/patterns.js`:

```javascript
{
  name: 'directory-name',
  pattern: '**/directory-name',
  category: 'dependency|build|cache|coverage|infrastructure',
  description: 'Human-readable description',
}
```

### Adding New Features

1. Discuss the feature in an issue first
2. Write the implementation
3. Update documentation
4. Add examples to EXAMPLES.md
5. Test thoroughly

## Submitting Changes

1. Commit your changes with clear messages
2. Push to your fork
3. Create a Pull Request
4. Describe what your PR does and why
5. Link any related issues

### Commit Message Format

```
Add feature: Brief description

Longer description if needed explaining:
- What changed
- Why it changed
- Any breaking changes
```

## Testing

Currently, testing is manual. We welcome contributions to add automated tests!

### Manual Testing Checklist

- [ ] Scan works on different directory types
- [ ] Interactive UI functions correctly
- [ ] Deletion works and is safe
- [ ] Error handling works
- [ ] Help text is accurate
- [ ] Examples in README work

## Reporting Bugs

When reporting bugs, please include:

- CleanStack version (`cleanstack --version`)
- Operating system and version
- Node.js version (`node --version`)
- Command you ran
- Expected vs actual behavior
- Any error messages

## Feature Requests

We welcome feature requests! Please:

- Check if it's already been requested
- Describe the use case
- Explain why it would be useful
- Provide examples if possible

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what's best for the project
- Help others learn and grow

## Questions?

Feel free to open an issue for questions or discussion.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
