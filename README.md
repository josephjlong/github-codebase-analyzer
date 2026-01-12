# GitHub Codebase Analyzer

A powerful Node.js application that analyzes GitHub repositories against custom coding standards defined in markdown rule files. Perfect for enforcing code quality standards across teams and projects.

## 🚀 Quick Start

```bash
# Install
npm install
npm run build

# View 153 rules
node dist/index.js rules

# Analyze a repository
node dist/index.js analyze https://github.com/owner/repo

node dist/index.js analyze https://github.com/owner/repo --path "apps/frontend"
```

## ✨ Features

- ✅ **GitHub Integration** - Clone and analyze any public GitHub repository
- ✅ **Dynamic Rule System** - Rules loaded from markdown files, not hardcoded
- ✅ **153+ Rules** - Comprehensive checks for TypeScript, naming, components, security, and more
- ✅ **Subdirectory Support** - Analyze specific apps in monorepos
- ✅ **Detailed Reports** - Beautiful markdown reports with severity levels and suggestions
- ✅ **Flexible & Maintainable** - Add rules by editing markdown, no code changes needed

## 📋 What Gets Checked

The analyzer checks for:

- **TypeScript Standards** - Type safety, strict mode, no `any` types
- **Naming Conventions** - camelCase, PascalCase, kebab-case conventions
- **Component Patterns** - Props interfaces, exports, component structure
- **Server/Client Components** - Proper use of `'use client'` directive
- **Sitecore Integration** - SDK usage, field components, safe field access
- **Error Handling** - Try/catch blocks, proper error throwing
- **Security** - No hardcoded secrets, XSS prevention
- **Performance** - Image optimization, animation accessibility
- **Project Structure** - Required directories and configuration
- **And 100+ more rules...**

## 📦 Installation

### Prerequisites

- Node.js 18+
- Git
- npm or yarn

### Setup

```bash
cd github-codebase-analyzer
npm install
npm run build
```

## 🎯 Usage

### Display All Rules

```bash
node dist/index.js rules
```

Displays all 153 rules loaded from markdown files with descriptions and categories.

### Analyze a Repository

```bash
node dist/index.js analyze https://github.com/Sitecore/xm-cloud-introduction
```

### Analyze a Subdirectory (Monorepo)

```bash
node dist/index.js analyze https://github.com/owner/repo --path "apps/frontend" -o ./report.md
```

### Custom Output Path

```bash
node dist/index.js analyze https://github.com/owner/repo -o ./my-report.md
```

## 📊 Report Output

The analyzer generates a markdown report with:

```
============================================================
ANALYSIS RESULTS
============================================================
Repository: xm-cloud-introduction
Files Analyzed: 156

Violations Found:
  🔴 Errors: 5      (must fix)
  🟡 Warnings: 23   (should fix)
  🔵 Info: 42       (optional)

Total Violations: 70
```

The detailed report includes:

- Violations grouped by severity
- File-by-file breakdown
- Actionable suggestions
- Rules reference guide

## 🔄 Dynamic Rule System

### How It Works

Rules are loaded from markdown files in `src/rules/`:

- **GitHub Copilot Instructions for Sitecore Content SDK Next.js App Router Project.md**
- **GitHub Copilot Instructions for XM Cloud Starter Applications.md**

The system automatically:

1. Loads markdown rule files
2. Parses rule definitions
3. Applies rules during analysis
4. Returns violations with suggestions

### Adding New Rules

Edit markdown files in `src/rules/` to add rules - **no code changes needed**!

```markdown
## Your Category

- **your-rule-name** - Description of what the rule checks
  - Additional context or suggestions
```

System automatically:

- Detects new rules
- Creates rule IDs
- Infers severity
- Applies them during analysis

## 📁 Project Structure

```
src/
├── index.ts              # CLI entry point
├── analyzer.ts           # Repository analysis
├── types.ts              # Type definitions
├── reportGenerator.ts    # Report generation
├── ruleExtractor.ts      # Rule loading (dynamic)
├── dynamicRuleParser.ts  # Rule application (dynamic)
└── rules/                # Markdown rule files
    ├── Sitecore SDK Next.js Rules
    └── XM Cloud Starter Rules
```

## ⚡ Commands

```bash
# Build the project
npm run build

# View all rules
node dist/index.js rules

# Analyze a repository
node dist/index.js analyze <url>

# Analyze with options
node dist/index.js analyze <url> -o ./report.md -p "subdir" -c true
```

## 📚 Examples

### Basic Analysis

```bash
node dist/index.js analyze https://github.com/Sitecore/xm-cloud-introduction
```

### Monorepo Analysis

```bash
# Analyze frontend
node dist/index.js analyze https://github.com/myorg/monorepo --path "apps/frontend" -o ./frontend.md

# Analyze backend
node dist/index.js analyze https://github.com/myorg/monorepo --path "apps/backend" -o ./backend.md
```

### Custom Output

```bash
node dist/index.js analyze https://github.com/owner/repo -o ./custom-report.md --no-cleanup
```

### Subdirectory in URL

```bash
node dist/index.js analyze https://github.com/owner/repo/tree/main/packages/ui-library
```

## 🔧 CI/CD Integration

### GitHub Actions

```yaml
- name: Build and Analyze
  run: |
    npm run build
    npm run analyze ${{ github.repository }} -o ./analysis-report.md
```

### Automated Reports

```bash
#!/bin/bash
npm run build
for dir in apps/* packages/*; do
  npm run analyze https://github.com/myorg/monorepo --path "$dir" -o "./reports/$(basename $dir).md"
done
```

## 🐛 Troubleshooting

### Build Issues

```bash
npm run build
```

No errors? You're good!

### Rules Not Showing

Check that markdown files exist in `src/rules/`:

```bash
node dist/index.js rules
```

### Repository Not Found

Make sure the GitHub URL is public and valid:

```
✅ https://github.com/owner/repo
❌ github.com/owner/repo
```

### Large Repository Takes Time

The analyzer clones and analyzes every file. Large repos may take several minutes.

## 📖 Documentation

**→ Start here: [DOCUMENTATION.md](DOCUMENTATION.md)**

Complete documentation available including:

- ✅ Quick start guide
- ✅ Detailed feature overview
- ✅ All command options
- ✅ Dynamic rule system architecture
- ✅ How to add new rules
- ✅ Understanding violations
- ✅ Report structure
- ✅ Workflow examples
- ✅ Development guide
- ✅ Troubleshooting
- ✅ FAQ

Additional reference files:

- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick reference with visual architecture
- **[FILES_INDEX.md](FILES_INDEX.md)** - Complete file index and project structure

## 📦 Dependencies

- `simple-git` - Git operations
- `commander` - CLI interface
- `axios` - HTTP requests
- `dotenv` - Environment variables

## 📊 Statistics

| Metric              | Value       |
| ------------------- | ----------- |
| **Rules**           | 153         |
| **Rule Categories** | 20+         |
| **Build Status**    | ✅ Clean    |
| **Node.js Version** | 18+         |
| **TypeScript**      | Strict Mode |

## 🎯 Key Stats

- **153 rules** loaded from markdown files
- **20+ rule categories** covering all aspects of code quality
- **Zero hardcoded rules** - all defined in markdown files
- **Automatic rule discovery** - add rules, no code changes
- **Comprehensive documentation** - clear and detailed

## 📄 License

MIT

---

**Version**: 1.2.0  
**Date**: January 12, 2026  
**Status**: ✅ Production Ready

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
