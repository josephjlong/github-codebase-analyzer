# GitHub Codebase Analyzer - Complete Documentation

A powerful Node.js application that analyzes GitHub repositories against custom coding standards defined in markdown rule files. Perfect for enforcing code quality standards across teams and projects.

---

## 📚 Table of Contents

- [Quick Start](#quick-start)
- [Features](#features)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [Subdirectory Support](#subdirectory-support)
- [Command Reference](#command-reference)
- [Dynamic Rule System](#dynamic-rule-system)
- [Supported Rules](#supported-rules)
- [Understanding Violations](#understanding-violations)
- [Report Structure](#report-structure)
- [Project Structure](#project-structure)
- [Workflow Examples](#workflow-examples)
- [Development Guide](#development-guide)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

---

## Quick Start

### Installation & Setup

```bash
# Navigate to the project directory
cd github-codebase-analyzer

# Install dependencies
npm install

# Build the TypeScript code
npm run build
```

### Basic Usage

#### 1. View Coding Standards

```bash
node dist/index.js rules
```

This displays all the coding standards that will be checked against any repository.

#### 2. Analyze a GitHub Repository

```bash
node dist/index.js analyze https://github.com/Sitecore/xm-cloud-introduction
```

This will:

- Clone the repository
- Analyze all files against the standards
- Generate a markdown report (analysis-report.md)
- Display a summary in the console
- Clean up temporary files

#### 3. Custom Output Path

```bash
node dist/index.js analyze https://github.com/Sitecore/xm-cloud-introduction -o ./my-report.md
```

---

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
- **Subdirectory Support**: Analyze specific directories within repositories for monorepo analysis

---

## Installation & Setup

### Prerequisites

- Node.js 18+ (for ES modules)
- Git (for repository cloning)
- npm or yarn

### Installation Steps

```bash
# Navigate to the project directory
cd github-codebase-analyzer

# Install dependencies (already done)
npm install

# Build the TypeScript code
npm run build
```

### Dependencies

- `simple-git` - Git operations
- `commander` - CLI interface
- `axios` - HTTP requests
- `dotenv` - Environment variables

---

## Usage Guide

### Example Output

When analyzing a repository, you'll see:

```
🔍 Starting code analysis...

Cloning repository from https://github.com/...
Analyzing files... 156/156

📝 Generating markdown report...

✅ Report saved to: ./analysis-report.md

============================================================
ANALYSIS RESULTS
============================================================
Repository: xm-cloud-introduction
Files Analyzed: 156

Violations Found:
  🔴 Errors: 5
  🟡 Warnings: 23
  🔵 Info: 42

Total Violations: 70
============================================================
```

---

## Subdirectory Support

The GitHub Codebase Analyzer now supports analyzing specific subdirectories within repositories. This is useful when repositories contain multiple applications or projects, and you only want to analyze one specific app.

### How to Use

#### Option 1: Include Path in GitHub URL

```bash
node dist/index.js analyze https://github.com/josephjlong/josl-xmcloud-starter-js/tree/main/examples/nhs
```

This format works with GitHub's standard URL structure for viewing specific branches/directories.

#### Option 2: Use the --path Flag

```bash
node dist/index.js analyze https://github.com/josephjlong/josl-xmcloud-starter-js --path "examples/nhs"
```

This is useful when the URL doesn't include the path, or for scripting.

### Examples

#### Analyze the NHS example from the xm-cloud-starter-js repository

```bash
node dist/index.js analyze https://github.com/josephjlong/josl-xmcloud-starter-js --path "examples/nhs" -o ./nhs-report.md
```

This will:

1. Clone the full `josl-xmcloud-starter-js` repository
2. Navigate to the `examples/nhs` subdirectory
3. Analyze only files within that subdirectory
4. Generate a report showing `Subdirectory: examples/nhs`
5. Clean up temporary files

#### Analyze a Monorepo's Specific App

```bash
node dist/index.js analyze https://github.com/vercel/next.js/tree/canary/examples/with-typescript
```

#### Analyze Multiple Apps from Same Repo

```bash
# Analyze app 1
node dist/index.js analyze https://github.com/myorg/monorepo --path "apps/frontend" -o ./frontend-report.md

# Analyze app 2
node dist/index.js analyze https://github.com/myorg/monorepo --path "apps/backend" -o ./backend-report.md
```

#### Combined with Custom Output

```bash
node dist/index.js analyze https://github.com/owner/repo/tree/main/packages/ui-library -o ./analysis-report.md
```

### Report Output with Subdirectory

The generated report now includes the subdirectory path in the summary:

```markdown
## Analysis Summary

- **Repository**: josl-xmcloud-starter-js
- **URL**: https://github.com/josephjlong/josl-xmcloud-starter-js
- **Subdirectory**: examples/nhs
- **Analyzed At**: 2026-01-02T15:30:45.123Z
- **Total Files Analyzed**: 42
```

### Subdirectory Feature Details

#### URL Path Support

- **Format**: `https://github.com/owner/repo/tree/branch-name/path/to/dir`
- **Example**: `https://github.com/josephjlong/josl-xmcloud-starter-js/tree/main/examples/nhs`
- Automatically extracts the path after `/tree/branch-name/`

#### Command-Line Flag

- **Flag**: `--path <subdirectory>`
- **Short form**: `-p <subdirectory>`
- **Example**: `--path "examples/nhs"`

#### Backward Compatibility

All existing commands still work exactly the same way:

```bash
# Still works - analyzes entire repo
node dist/index.js analyze https://github.com/owner/repo
```

#### Error Handling

If the specified subdirectory doesn't exist:

```
❌ Error during analysis: Subdirectory "examples/invalid" not found in repository.
Available path: https://github.com/josephjlong/josl-xmcloud-starter-js
```

### Use Cases

1. **Monorepos** - Analyze individual apps/packages
2. **Multi-project Repos** - Focus on specific projects
3. **Workspace Analysis** - Check specific workspace members
4. **Organization Standards** - Verify individual team projects
5. **Comparative Analysis** - Analyze multiple versions/branches

### Limitations

- Repository must be cloned in full first (we can't clone a subdirectory)
- Subdirectory path must exist in the repository
- Works with public repositories (private repos require authentication)

---

## Command Reference

### `analyze [repository-url]`

Analyze a GitHub repository against coding standards.

**Options:**

- `-o, --output <path>` - Output report path (default: ./analysis-report.md)
- `-p, --path <subdirectory>` - Analyze specific subdirectory within repository
- `-c, --cleanup` - Clean up temporary files after analysis (default: true)

**Examples:**

```bash
# Basic analysis
npm run analyze https://github.com/Sitecore/xm-cloud-introduction

# With custom output path
npm run analyze https://github.com/Sitecore/xm-cloud-introduction -o ./report.md

# With subdirectory support
npm run analyze https://github.com/owner/monorepo --path "apps/frontend" -o ./frontend-report.md

# Subdirectory in URL
npm run analyze https://github.com/owner/repo/tree/main/packages/ui-library

# Keep temporary files
npm run analyze https://github.com/owner/repo --no-cleanup
```

### `rules`

Display the complete list of coding standards being checked.

**Example:**

```bash
node dist/index.js rules
npm run dev -- rules
```

---

## Project Configuration

The analyzer checks code against the **Sitecore Content SDK Next.js App Router** standards. The rules are embedded in the analyzer and cover all aspects of the coding standards.

### How It Works

1. **Clone Repository**: The analyzer clones the target GitHub repository
2. **File Discovery**: Scans for TypeScript, JavaScript, JSON, and Markdown files
3. **Rule Application**: Applies 40+ rules to each file
4. **Report Generation**: Creates a comprehensive markdown report
5. **Cleanup**: Removes temporary files (optional)

### Build & Run Commands

When building or running analysis commands, use the subdirectory support in your package.json scripts:

```json
{
  "scripts": {
    "build": "tsc",
    "analyze": "node dist/index.js analyze",
    "analyze:subdir": "node dist/index.js analyze --path",
    "rules": "node dist/index.js rules",
    "dev": "ts-node src/index.ts"
  }
}
```

Example build commands with subdirectory support:

```bash
# Build and then analyze a repository with subdirectory
npm run build && npm run analyze https://github.com/owner/monorepo --path "apps/frontend"

# Or use the subdir script with path
npm run build && npm run analyze:subdir apps/frontend -- https://github.com/owner/monorepo
```

---

## Supported Rules

### TypeScript Standards (5 rules)

- `no-any-type` - No usage of "any" type
- Discriminated unions and type assertions
- Strict null checks
- Strict function types
- Strict mode enforcement

### Naming Conventions (6 rules)

- `kebab-case-directories` - Directory names must be lowercase with hyphens
  - Example: `user-profile`, `api-clients`
- `component-pascal-case` - Component files must start with uppercase
  - Example: `UserProfile.tsx`, `Button.tsx`
- `utility-camel-case` - Utility files should use camelCase
  - Example: `dateUtils.ts`, `formatters.ts`
- `const-pascal-case` - Variable declarations should use camelCase
  - Example: `isActive`, `userData`
- `boolean-naming` - Boolean variables must be prefixed with is/has/can/should
  - Example: `isVisible`, `hasError`, `canSubmit`
- Constant naming in UPPER_SNAKE_CASE
  - Example: `DEFAULT_TIMEOUT`, `MAX_RETRIES`

### Component Patterns (2 rules)

- `missing-component-props-interface` - Components must define Props interface
- `missing-component-export` - Components must have export statement

### Server/Client Components (1 rule)

- `missing-use-client-directive` - Client components need 'use client' directive

### Sitecore Integration (2 rules)

- `missing-sitecore-import` - Proper SDK imports required
- `unsafe-field-access` - Fields must use optional chaining

### Error Handling (2 rules)

- `missing-error-handling` - Async functions need try/catch
- `improper-error-throwing` - Errors must be Error objects

### Configuration (3 rules)

- `missing-config-export` - Config files must export
- `unsafe-env-variable` - Environment variables need fallbacks
- Config file presence checks

### Import Patterns (2 rules)

- Client components cannot import from `/config-cli` or `/tools`
- Wildcard imports should be explicit

### Performance (2 rules)

- Use Next.js Image component (not `<img>` tags)
- Animations respect `prefers-reduced-motion`

### Security (2 rules)

- No `dangerouslySetInnerHTML` usage
- No hardcoded secrets, passwords, or API keys

### Project Structure (Multiple rules)

- Required directories: `src/app`, `src/components`, `src/lib`
- Configuration file presence: `tsconfig.json`, `package.json`, `next.config.js`
- Environment variables have fallback values

---

## Understanding Violations

### 🔴 Errors (Critical)

Must be fixed before code is considered compliant:

- Missing required exports
- Security vulnerabilities (hardcoded secrets)
- Invalid configuration
- Dangerous patterns

**Example:**

```
- **missing-component-export**
  - Component file must have an export statement
```

### 🟡 Warnings (Important)

Should be addressed to improve code quality:

- Missing type definitions
- Best practice violations
- Type safety issues
- Incomplete error handling

**Example:**

```
- **missing-use-client-directive** (Line 5)
  - File uses React hooks but is missing "use client" directive
  - **Suggestion**: Add "use client" directive at the top of the file
```

### 🔵 Info (Optional)

Nice-to-have improvements:

- Naming convention tips
- Code organization hints
- Optional enhancements

**Example:**

```
- **no-any-type** (Line 12)
  - Use of "any" type detected. Prefer explicit type assertions.
  - **Suggestion**: Replace "any" with a specific type assertion
```

---

## Report Structure

The generated markdown report includes:

### 1. Summary Section

- Repository name and URL
- Subdirectory (if analyzed)
- Analysis timestamp
- Total files analyzed

### 2. Statistics Table

```
| Severity | Count |
|----------|-------|
| 🔴 Errors | 5 |
| 🟡 Warnings | 23 |
| 🔵 Info | 42 |
| Total | 70 |
```

### 3. Critical Errors Section

Details of must-fix issues with suggestions and file locations.

### 4. Warnings Section

Important issues that should be addressed with examples.

### 5. Information Section

Minor suggestions for improvement.

### 6. Violations by File

All issues grouped by file path with context.

### 7. Rules Reference

Documentation of all checking rules.

### Example Report Excerpt

```markdown
# Code Analysis Report

## Analysis Summary

- **Repository**: xm-cloud-introduction
- **URL**: https://github.com/Sitecore/xm-cloud-introduction
- **Analyzed At**: 2026-01-02T15:30:45.123Z
- **Total Files Analyzed**: 156

## Violations Summary

| Severity    | Count  |
| ----------- | ------ |
| 🔴 Errors   | 5      |
| 🟡 Warnings | 23     |
| 🔵 Info     | 42     |
| **Total**   | **70** |
```

---

## Workflow Examples

### Step 1: Analyze Your Repository

```bash
node dist/index.js analyze https://github.com/YourOrg/your-repo -o ./code-review.md
```

### Step 2: Review the Report

Open `code-review.md` and look at the Errors section first.

### Step 3: Fix Critical Issues

For each error, implement the suggestion provided.

### Step 4: Address Warnings

Review warning violations and improve code quality.

### Step 5: Consider Info Suggestions

Implement optional improvements as time allows.

### Step 6: Re-analyze

After making changes, re-run the analysis to verify improvements:

```bash
node dist/index.js analyze https://github.com/YourOrg/your-repo -o ./code-review-v2.md
```

### Monorepo Analysis Workflow

For analyzing multiple applications in a monorepo:

```bash
# Analyze frontend app
npm run build
npm run analyze https://github.com/myorg/monorepo --path "apps/frontend" -o ./reports/frontend.md

# Analyze backend app
npm run analyze https://github.com/myorg/monorepo --path "apps/backend" -o ./reports/backend.md

# Analyze shared libraries
npm run analyze https://github.com/myorg/monorepo --path "packages/ui-library" -o ./reports/ui-lib.md
```

### CI/CD Integration

Run analysis on every pull request:

```yaml
- name: Build and Analyze Repository
  run: |
    npm run build
    npm run analyze ${{ github.repository }} -o ./analysis-report.md
```

### Automated Reporting

Generate reports nightly and commit to repository:

```bash
npm run build && \
npm run analyze https://github.com/myorg/myrepo -o ./reports/analysis-$(date +%Y%m%d).md && \
git add ./reports && \
git commit -m "Automated code analysis report"
```

---

## Troubleshooting

### Repository Not Found

Make sure the GitHub URL is public and correctly formatted:

```
✅ Correct: https://github.com/owner/repo
❌ Incorrect: github.com/owner/repo
```

### Large Repository Analysis Takes Time

Large repositories may take several minutes:

- The analyzer clones the entire repo
- Analyzes every relevant file
- Generates a detailed report

### Temporary Files Not Cleaned

By default, temporary files are cleaned up automatically. To keep them:

```bash
node dist/index.js analyze <url> --no-cleanup
```

To manually clean:

```bash
rm -r .analyzer-temp
```

### Subdirectory Not Found

If the specified subdirectory doesn't exist:

```
❌ Error during analysis: Subdirectory "examples/invalid" not found in repository.
Available path: https://github.com/josephjlong/josl-xmcloud-starter-js
```

**Solutions:**

- Verify the subdirectory path exists in the repository
- Check the branch name in the URL matches the actual branch
- Use the GitHub URL to browse and verify the path

### Build Errors

If you encounter build errors:

```bash
# Clean and rebuild
npm run build
```

If issues persist:

```bash
# Remove node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Project Structure

```
src/
├── index.ts              # CLI entry point and commands
├── types.ts              # TypeScript type definitions
├── analyzer.ts           # Repository cloning and file analysis
├── ruleParser.ts         # Rule checking logic
└── reportGenerator.ts    # Markdown report generation
```

### File Descriptions

#### src/index.ts

- CLI entry point using Commander.js
- Command definitions for `analyze` and `rules`
- Option parsing including subdirectory support
- Console output formatting and reporting

#### src/types.ts

- TypeScript interfaces for all data structures
- `AnalysisResult` interface (includes `subdirectoryPath?: string`)
- `Violation` interface with severity and file information
- `Rule` interface for rule definitions

#### src/analyzer.ts

- Repository cloning using simple-git
- File discovery and pattern matching
- Subdirectory path parsing from GitHub URLs
- Directory validation for subdirectory support
- File content reading and analysis setup

#### src/ruleParser.ts

- Rule checking logic for all 40+ rules
- Pattern matching and validation
- Violation detection and categorization
- Rule-specific analysis functions

#### src/reportGenerator.ts

- Markdown report generation
- Violation organization by severity and file
- Report formatting and structure
- Subdirectory information inclusion

---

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

---

## Notes

- The analyzer stores temporary files in `.analyzer-temp` directory
- Large repositories may take some time to analyze
- The cleanup flag automatically removes temporary files after analysis
- All violations are categorized by severity (error, warning, info)
- Subdirectory analysis uses the same temporary directory as full repository analysis
- Subdirectory paths are preserved in violation reporting

---

## Future Enhancements

- Support for custom rule configuration files
- HTML report generation
- Interactive CLI dashboard
- Performance metrics and statistics
- Integration with CI/CD pipelines
- Custom rule plugins
- Report comparison and trending
- Support for private repository authentication
- Multiple subdirectory analysis in single run
- Ignore files/patterns per subdirectory
- Cross-subdirectory dependency checks
- Recursive subdirectory analysis

---

## Integration Ideas

### 1. CI/CD Pipeline

Run analysis on every pull request:

```yaml
- name: Build and Analyze
  run: |
    npm run build
    npm run analyze ${{ github.repository }} -p "${{ github.event.pull_request.head.ref }}"
```

### 2. GitHub Actions

Create an action that generates reports automatically.

### 3. Automated Reports

Generate reports nightly for all monorepo packages:

```bash
#!/bin/bash
npm run build
for dir in apps/* packages/*; do
  npm run analyze https://github.com/myorg/monorepo --path "$dir" -o "./reports/$(basename $dir).md"
done
```

### 4. Team Standards

Share reports with team to discuss coding standards compliance.

### 5. Monorepo Validation

Validate all packages in a monorepo against standards.

---

## Dynamic Rule System

### Overview

The analyzer uses a **dynamic rule system** that reads coding standards from markdown files instead of hardcoding them. This makes the system flexible and maintainable as rules evolve.

### How It Works

#### Rule Storage

Rules are defined in markdown files in `src/rules/`:

- `GitHub Copilot Instructions for Sitecore Content SDK Next.js App Router Project.md`
- `GitHub Copilot Instructions for XM Cloud Starter Applications.md`

#### Rule Loading

The system automatically:

1. Discovers all markdown files in `src/rules/`
2. Parses rules from markdown structure
3. Extracts rule metadata (ID, description, category, severity)
4. Loads 153 rules into memory

#### Rule Application

During analysis:

1. Rules are applied to each file
2. Violations are detected
3. Results include rule metadata from markdown
4. Report is generated with suggestions

### Components

#### RuleExtractor (src/ruleExtractor.ts)

- Loads markdown files from `src/rules/`
- Intelligently parses rule definitions
- Extracts rule metadata
- Formats rules for display

#### DynamicRuleParser (src/dynamicRuleParser.ts)

- Initializes with extracted rules
- Routes rules to appropriate checker functions
- Applies rule-specific detection logic
- Returns violations with rule metadata

### Adding New Rules

#### Quick (Markdown Only)

Edit `src/rules/*.md` and add:

```markdown
## Your Category

- **your-rule-name** - Description of what the rule checks
  - Additional context or suggestions
```

The system automatically:

1. Detects the new rule from markdown
2. Creates a rule ID
3. Infers severity from keywords
4. Applies it during analysis

#### Advanced (With Custom Logic)

1. Add rule to markdown (as above)
2. Add case in `DynamicRuleParser.applyRule()`
3. Implement checker method
4. Rebuild with `npm run build`

Example:

```typescript
case 'your-rule-name':
  violations.push(...this.checkYourRule(content, filePath, rule));
  break;

private static checkYourRule(
  content: string,
  filePath: string,
  rule: ExtractedRule
): Violation[] {
  // Detection logic here
}
```

### Rules Statistics

- **Total Rules**: 153
- **Categories**: 20+
- **Markdown Files**: 2
- **Lines of Documentation**: 600+

---

## Development Guide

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

### Development with Nodemon

```bash
npm run dev -- rules
npm run dev -- analyze https://github.com/owner/repo
```

---

## Advanced Topics

### Custom Rule Logic

For rules requiring pattern detection beyond simple text matching:

1. Add rule to markdown in `src/rules/`
2. Add case in `DynamicRuleParser.applyRule()`:
   ```typescript
   case 'your-rule-id':
     violations.push(...this.checkYourRule(content, filePath, rule));
     break;
   ```
3. Implement checker method with detection logic
4. Return `Violation[]` array

### Modifying Analysis Behavior

Edit `src/analyzer.ts` to:

- Change which file types are analyzed
- Add/remove file exclusion patterns
- Modify temporary directory location
- Adjust clone behavior

### Customizing Reports

Edit `src/reportGenerator.ts` to:

- Change report sections
- Modify formatting
- Add new summary statistics
- Customize severity icons

### Integration with External Tools

The analyzer can be integrated with:

- GitHub Actions for automated analysis
- Pre-commit hooks for local checking
- CI/CD pipelines for quality gates
- Custom dashboards for reporting

---

## FAQ

### How do I add a new rule?

Edit one of the markdown files in `src/rules/` and add a bullet point with your rule. No code changes needed for basic rules. For rules requiring custom detection logic, also add a case in `DynamicRuleParser.applyRule()`.

### Can I modify existing rules?

Yes! Edit the markdown files in `src/rules/` to update descriptions, change severity, or remove rules. Rebuild and the changes take effect.

### How many rules does the system check?

The system currently checks **153 rules** loaded from two comprehensive markdown files covering Sitecore, Next.js, and general coding best practices.

### Can I analyze private repositories?

Currently, the analyzer works with public repositories. Private repository support would require authentication setup.

### How do I ignore certain files?

Edit the `getAllFiles()` method in `src/analyzer.ts` to add additional exclusion patterns.

### What file types are analyzed?

The analyzer checks: `.ts`, `.tsx`, `.js`, `.jsx`, `.json`, `.md`, `.yaml`, `.yml` files.

### How do I customize the report output?

Edit `src/reportGenerator.ts` to modify the report format, sections, or styling.

### Can I extend the rules further?

Yes! The dynamic rule system is designed to be extended. Add rules to markdown files or implement custom checker methods in `DynamicRuleParser`.

### What's the difference between the old and new rule system?

The **old system** had rules hardcoded in `src/ruleParser.ts`. The **new system** reads rules from markdown files, making them easier to maintain and update without code changes.

---

## Notes

- The analyzer stores temporary files in `.analyzer-temp` directory
- Large repositories may take some time to analyze
- The cleanup flag automatically removes temporary files after analysis
- All violations are categorized by severity (error, warning, info)
- Subdirectory analysis uses the same temporary directory as full repository analysis
- Subdirectory paths are preserved in violation reporting
- Rules are loaded once at startup and cached for performance

## Future Enhancements

- Support for custom rule configuration files
- HTML report generation
- Interactive CLI dashboard
- Performance metrics and statistics
- Integration with CI/CD pipelines
- Custom rule plugins
- Report comparison and trending
- Support for private repository authentication
- Multiple subdirectory analysis in single run
- Ignore files/patterns per subdirectory
- Cross-subdirectory dependency checks
- Recursive subdirectory analysis

## License

MIT

---

**Version**: 1.2.0 (Complete Consolidated Documentation with Dynamic Rule System)  
**Date**: January 12, 2026  
**Last Updated**: Complete documentation consolidation with dynamic rules
**Build Status**: ✅ Clean (0 errors)
**Rules Loaded**: 153 from markdown files
