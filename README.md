# GitHub Codebase Analyzer

A powerful Node.js application that analyzes GitHub repositories against custom coding standards defined in markdown rule files. Perfect for enforcing code quality standards across teams and projects.

## Features

- **GitHub Integration**: Clone and analyze any public GitHub repository
- **Markdown Rule Parsing**: Define custom coding standards in markdown files
- **Comprehensive Analysis**: Checks for:
  - TypeScript best practices and type safety
  - Naming conventions (camelCase, PascalCase, kebab-case)
  - Component structure and patterns
  - Server/Client component usage
  - Sitecore field component patterns
  - Error handling practices
  - Import safety and organization
  - Performance optimizations
  - Security vulnerabilities
  - Project structure compliance
- **Detailed Markdown Reports**: Beautiful, organized analysis reports with:
  - Violation summary with severity levels
  - File-by-file breakdown
  - Rule reference guide
  - Actionable suggestions

## Installation

```bash
npm install
npm run build
```

## Usage

### Analyze a Repository

```bash
npm run analyze https://github.com/Sitecore/xm-cloud-introduction
```

Or with custom output path:

```bash
npm run analyze https://github.com/Sitecore/xm-cloud-introduction -o ./my-report.md
```

### View Coding Standards

```bash
npm run dev -- rules
```

## Command Reference

### `analyze [repository-url]`

Analyze a GitHub repository against coding standards.

**Options:**

- `-o, --output <path>` - Output report path (default: ./analysis-report.md)
- `-c, --cleanup` - Clean up temporary files after analysis (default: true)

**Example:**

```bash
npm run analyze https://github.com/Sitecore/xm-cloud-introduction -o ./report.md
```

### `rules`

Display the complete list of coding standards being checked.

**Example:**

```bash
npm run dev -- rules
```

## Project Structure

```
src/
├── index.ts              # CLI entry point and commands
├── types.ts              # TypeScript type definitions
├── analyzer.ts           # Repository cloning and file analysis
├── ruleParser.ts         # Rule checking logic
└── reportGenerator.ts    # Markdown report generation
```

## Supported Rules

### TypeScript Standards

- Strict mode enforcement
- No "any" type usage
- Type assertion best practices

### Naming Conventions

- Variables and functions: camelCase
- Components: PascalCase
- Constants: UPPER_SNAKE_CASE
- Directories: kebab-case
- Boolean prefix: is/has/can/should

### Component Patterns

- Props interface requirements
- Export statements
- Server/Client component directives

### Sitecore Integration

- SDK imports and usage
- Field component patterns
- Safe field access patterns

### Error Handling

- Try/catch block usage
- Error object throwing

### Project Structure

- Required directories (src/app, src/components, etc.)
- Configuration file presence

### Performance & Security

- Image optimization
- Motion accessibility
- Secret/credential handling
- XSS prevention

## Output

The analyzer generates a comprehensive markdown report including:

1. **Summary** - Repository info and analysis timestamp
2. **Statistics** - Count of errors, warnings, and info messages
3. **Violations by Severity** - Grouped and detailed findings
4. **Violations by File** - File-specific issues
5. **Rules Reference** - Complete standards documentation

## Environment Requirements

- Node.js 18+ (for ES modules)
- Git (for repository cloning)
- npm or yarn

## Dependencies

- `simple-git` - Git operations
- `commander` - CLI interface
- `axios` - HTTP requests
- `dotenv` - Environment variables

## Development

### Install dependencies

```bash
npm install
```

### Build

```bash
npm run build
```

### Run with TypeScript directly

```bash
npm run analyze https://github.com/Sitecore/xm-cloud-introduction
```

### Run compiled JavaScript

```bash
node dist/index.js analyze https://github.com/Sitecore/xm-cloud-introduction
```

## Notes

- The analyzer stores temporary files in `.analyzer-temp` directory
- Large repositories may take some time to analyze
- The cleanup flag automatically removes temporary files after analysis
- All violations are categorized by severity (error, warning, info)

## Future Enhancements

- Support for custom rule configuration files
- HTML report generation
- Interactive CLI dashboard
- Performance metrics and statistics
- Integration with CI/CD pipelines
- Custom rule plugins
- Report comparison and trending

## License

MIT
