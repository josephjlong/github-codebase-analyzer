# GitHub Codebase Analyzer - Configuration Guide

## Overview

The analyzer checks code against the **Sitecore Content SDK Next.js App Router Project** standards. The rules are embedded in the analyzer and cover all aspects of the coding standards.

## How It Works

1. **Clone Repository**: The analyzer clones the target GitHub repository
2. **File Discovery**: Scans for TypeScript, JavaScript, JSON, and Markdown files
3. **Rule Application**: Applies 40+ rules to each file
4. **Report Generation**: Creates a comprehensive markdown report

## Configuration Rules

### TypeScript Standards

**File Pattern**: `*.ts`, `*.tsx`

Checks:

- No "any" type usage
- Type safety enforcement
- Strict mode compliance

### Naming Conventions

**Patterns Checked**:

- Directories: Must be `kebab-case` (e.g., `user-profile`, `api-clients`)
- Components: Must be `PascalCase` (e.g., `UserProfile.tsx`)
- Utilities: Must be `camelCase` (e.g., `dateUtils.ts`)
- Variables: Must be `camelCase` (e.g., `isActive`, `userData`)
- Booleans: Must start with `is`, `has`, `can`, or `should`
- Constants: Must be `UPPER_SNAKE_CASE` (e.g., `DEFAULT_TIMEOUT`)

### Component Structure

**Requirements**:

- Components must define Props interface
- Components must have export statement
- Components in `/components` directory

### Server/Client Components

**Requirements**:

- Client components using hooks must have `'use client'` directive
- Proper separation of server-side and client-side code

### Sitecore Integration

**Checks**:

- Proper imports from `@sitecore-content-sdk/nextjs`
- Field components usage (Text, RichText, Image)
- Safe field access with optional chaining
- Validation of datasource existence

### Error Handling

**Requirements**:

- Async functions must have try/catch blocks
- Errors must be thrown as Error objects
- Guard clauses for edge cases

### Configuration Files

**Checks**:

- `tsconfig.json` - Required
- `package.json` - Required
- `next.config.js` - Required
- Environment variables have fallback values

### Import Patterns

**Restrictions**:

- Client components cannot import from `/config-cli` or `/tools`
- Wildcard imports should be explicit

### Performance

**Checks**:

- Use Next.js Image component (not `<img>` tags)
- Animations respect `prefers-reduced-motion`

### Security

**Checks**:

- No `dangerouslySetInnerHTML` usage
- No hardcoded secrets, passwords, or API keys
- Sensitive data in environment variables

### Project Structure

**Required Directories**:

- `src/app` - Next.js App Router pages
- `src/components` - React components
- `src/lib` - Utilities and configuration
- `src/types` - TypeScript type definitions
- `src/hooks` - Custom React hooks
- `src/i18n` - Internationalization

## Severity Levels

### Error (🔴)

Critical issues that must be fixed:

- Missing required exports
- Security vulnerabilities
- Invalid configuration
- Dangerous patterns

### Warning (🟡)

Important issues that should be addressed:

- Best practice violations
- Code quality concerns
- Performance issues
- Type safety problems

### Info (🔵)

Minor suggestions for improvement:

- Naming convention tips
- Code organization hints
- Optional enhancements

## Customization

To add new rules, modify `src/ruleParser.ts`:

```typescript
static checkYourRule(content: string, filePath: string): Violation[] {
  const violations: Violation[] = [];

  // Your rule logic here

  return violations;
}
```

Then add the check to the analyzer in `src/analyzer.ts`:

```typescript
violations.push(...RuleParser.checkYourRule(content, file));
```

## Output

The markdown report includes:

1. **Summary Table** - Files analyzed and timestamp
2. **Violations Statistics** - Count by severity
3. **Detailed Findings** - Grouped by severity level
4. **File-by-File Breakdown** - Issues per file
5. **Rules Reference** - Complete documentation

## Running Analysis

```bash
npm run analyze <github-url> -o <output-file>
```

Example:

```bash
npm run analyze https://github.com/Sitecore/xm-cloud-introduction -o ./report.md
```

## Interpreting Results

1. **Review Error-level violations first** - These must be fixed
2. **Address Warnings** - These improve code quality
3. **Consider Info suggestions** - These are optional improvements
4. **Check file-by-file section** - Understand context of violations
5. **Use suggestions** - Implement recommended fixes

## Tips

- Run analysis on development branches before merging
- Use in CI/CD pipelines for automated quality checks
- Set team standards based on the rules
- Regularly review and update rules
- Track improvements over time
