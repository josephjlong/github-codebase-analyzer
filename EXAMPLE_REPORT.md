# Example Analysis Report

This document shows what a generated report looks like when analyzing a repository.

---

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

## 🔴 Critical Errors

These issues must be fixed to comply with coding standards.

### hardcoded-secrets

**Count**: 2

- **File**: src/lib/api-config.ts (Line 12)

  - Potential hardcoded sensitive data detected (password, API key, secret)
  - **Suggestion**: Move sensitive data to environment variables in .env files

- **File**: src/services/sitecore-client.ts (Line 8)
  - Potential hardcoded sensitive data detected
  - **Suggestion**: Move sensitive data to environment variables in .env files

### client-unsafe-import

**Count**: 1

- **File**: src/components/DataFetcher.tsx (Line 3)
  - Client component should not import from /config-cli or /tools submodules
  - **Suggestion**: Remove /config-cli and /tools imports from client components

### dangerous-html

**Count**: 2

- **File**: src/components/RichContent.tsx (Line 25)

  - Using dangerouslySetInnerHTML can lead to XSS vulnerabilities
  - **Suggestion**: Sanitize content or use RichText component from Sitecore SDK

- **File**: src/pages/blog-post.tsx (Line 42)
  - Using dangerouslySetInnerHTML can lead to XSS vulnerabilities
  - **Suggestion**: Sanitize content or use RichText component from Sitecore SDK

## 🟡 Warnings

These issues should be addressed to improve code quality.

### missing-use-client-directive

**Count**: 8

- **File**: src/components/Button.tsx (Line 1)

  - File uses React hooks but is missing "use client" directive
  - **Suggestion**: Add "use client" directive at the top of the file

- **File**: src/components/Counter.tsx (Line 5)

  - File uses React hooks but is missing "use client" directive
  - **Suggestion**: Add "use client" directive at the top of the file

- **File**: src/components/Modal.tsx

  - File uses React hooks but is missing "use client" directive
  - **Suggestion**: Add "use client" directive at the top of the file

- ... and 5 more occurrences

### unsafe-field-access

**Count**: 6

- **File**: src/components/ArticleHeader.tsx (Line 18)

  - Accessing fields without proper null checking or optional chaining
  - **Suggestion**: Use optional chaining (fields?.property) or check field existence

- **File**: src/components/ProductCard.tsx (Line 12)

  - Accessing fields without proper null checking or optional chaining
  - **Suggestion**: Use optional chaining (fields?.property) or check field existence

- ... and 4 more occurrences

### missing-error-handling

**Count**: 5

- **File**: src/lib/data-fetcher.ts (Line 22)

  - Async function with await expression should have try-catch error handling
  - **Suggestion**: Wrap await expressions in try-catch blocks

- **File**: src/pages/api/content.ts (Line 15)

  - Async function with await expression should have try-catch error handling
  - **Suggestion**: Wrap await expressions in try-catch blocks

- ... and 3 more occurrences

### missing-component-props-interface

**Count**: 4

- **File**: src/components/Hero.tsx

  - Component file should define Props interface for type safety
  - **Suggestion**: Add interface definition for component props

- **File**: src/components/Footer.tsx

  - Component file should define Props interface for type safety
  - **Suggestion**: Add interface definition for component props

- ... and 2 more occurrences

## 🔵 Information

These are minor suggestions for improvement.

### no-any-type

**Count**: 12

- **File**: src/lib/utils.ts (Line 45)

  - Use of "any" type detected. Prefer explicit type assertions.
  - **Suggestion**: Replace "any" with a specific type assertion

- **File**: src/hooks/useData.ts (Line 8)

  - Use of "any" type detected. Prefer explicit type assertions.
  - **Suggestion**: Replace "any" with a specific type assertion

- ... and 10 more occurrences

### boolean-naming

**Count**: 8

- **File**: src/components/Accordion.tsx (Line 12)

  - Boolean variable "active" should be prefixed with is/has/can/should
  - **Suggestion**: Rename to "isActive"

- **File**: src/lib/validators.ts (Line 5)

  - Boolean variable "valid" should be prefixed with is/has/can/should
  - **Suggestion**: Rename to "isValid"

- ... and 6 more occurrences

### wildcard-import

**Count**: 5

- **File**: src/components/Layout.tsx (Line 2)

  - Wildcard imports should be explicit when possible
  - **Suggestion**: List specific imports instead of using import \*

- **File**: src/pages/index.tsx (Line 1)

  - Wildcard imports should be explicit when possible
  - **Suggestion**: List specific imports instead of using import \*

- ... and 3 more occurrences

### unoptimized-image

**Count**: 9

- **File**: src/components/ImageGallery.tsx (Line 24)

  - Using <img> tag instead of Next.js Image component
  - **Suggestion**: Use next/image Image component for automatic optimization

- **File**: src/components/Hero.tsx (Line 18)

  - Using <img> tag instead of Next.js Image component
  - **Suggestion**: Use next/image Image component for automatic optimization

- ... and 7 more occurrences

## Violations by File

### src/lib/api-config.ts

- **hardcoded-secrets** (Line 12)

  - Potential hardcoded sensitive data detected (password, API key, secret)
  - **Suggestion**: Move sensitive data to environment variables in .env files

- **missing-error-handling** (Line 22)
  - Async function with await expression should have try-catch error handling
  - **Suggestion**: Wrap await expressions in try-catch blocks

### src/components/Button.tsx

- **missing-use-client-directive** (Line 1)

  - File uses React hooks but is missing "use client" directive
  - **Suggestion**: Add "use client" directive at the top of the file

- **boolean-naming** (Line 12)
  - Boolean variable "active" should be prefixed with is/has/can/should
  - **Suggestion**: Rename to "isActive"

### src/components/ArticleHeader.tsx

- **unsafe-field-access** (Line 18)

  - Accessing fields without proper null checking or optional chaining
  - **Suggestion**: Use optional chaining (fields?.property) or check field existence

- **missing-component-props-interface**
  - Component file should define Props interface for type safety
  - **Suggestion**: Add interface definition for component props

### src/components/RichContent.tsx

- **dangerous-html** (Line 25)

  - Using dangerouslySetInnerHTML can lead to XSS vulnerabilities
  - **Suggestion**: Sanitize content or use RichText component from Sitecore SDK

- **wildcard-import** (Line 2)
  - Wildcard imports should be explicit when possible
  - **Suggestion**: List specific imports instead of using import \*

### src/components/ImageGallery.tsx

- **unoptimized-image** (Line 24)

  - Using <img> tag instead of Next.js Image component
  - **Suggestion**: Use next/image Image component for automatic optimization

- **no-any-type** (Line 45)
  - Use of "any" type detected. Prefer explicit type assertions.
  - **Suggestion**: Replace "any" with a specific type assertion

## Rules Reference

### TypeScript Standards

- `no-any-type`: Avoid using "any" type, use explicit type assertions

### Naming Conventions

- `kebab-case-directories`: Directory names should be kebab-case
- `component-pascal-case`: Component files should use PascalCase
- `utility-camel-case`: Utility files should use camelCase
- `const-pascal-case`: Variable declarations should use camelCase
- `boolean-naming`: Boolean variables should be prefixed with is/has/can/should

### Component Patterns

- `missing-component-props-interface`: Components should define Props interface
- `missing-component-export`: Components must have export statement

### Server/Client Components

- `missing-use-client-directive`: Client components need "use client" directive

### Sitecore Integration

- `missing-sitecore-import`: Sitecore functionality requires proper imports
- `unsafe-field-access`: Field access should use optional chaining

### Error Handling

- `missing-error-handling`: Async functions should have try-catch blocks
- `improper-error-throwing`: Use Error objects for throwing

### Configuration

- `missing-config-export`: Config files must export configuration
- `unsafe-env-variable`: Environment variables need fallback values

### Imports

- `client-unsafe-import`: Client components cannot import from /config-cli or /tools
- `wildcard-import`: Avoid wildcard imports, be explicit

### Performance

- `unoptimized-image`: Use Next.js Image component instead of <img>
- `missing-motion-check`: Animations should respect prefers-reduced-motion

### Security

- `dangerous-html`: Avoid dangerouslySetInnerHTML
- `hardcoded-secrets`: Never hardcode passwords/API keys

### Project Structure

- `missing-app-directory`: Project should have src/app directory
- `missing-components-directory`: Project should have src/components directory

---

Generated by GitHub Codebase Analyzer
Generated at: 1/2/2026, 3:30:45 PM

---

## How to Use This Report

1. **Fix Errors First** 🔴

   - These are critical issues that violate coding standards
   - Focus on hardcoded secrets and security issues first

2. **Address Warnings** 🟡

   - These are important for code quality
   - Add missing directives and improve error handling

3. **Consider Info Suggestions** 🔵

   - These are nice-to-have improvements
   - Focus on type safety and naming conventions

4. **Use Line Numbers**

   - Navigate to the specific lines in your editor
   - Implement the suggested fixes

5. **Re-analyze**
   - After fixing issues, re-run the analyzer
   - Track improvement over time

## Next Steps

1. Open each file with violations
2. Find the line number mentioned in the report
3. Implement the suggested fix
4. Commit changes with descriptive messages
5. Re-run the analyzer to verify improvements
