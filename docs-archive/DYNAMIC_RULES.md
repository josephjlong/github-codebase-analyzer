# Dynamic Rule System - Architecture

## Overview

The GitHub Codebase Analyzer has been refactored to use a **dynamic rule system** that reads coding standards from markdown files instead of hardcoding them into the application. This makes the system flexible and maintainable as rules evolve.

## How It Works

### 1. Rule Storage (src/rules/)

Rules are defined in markdown files located in `src/rules/`:

- **GitHub Copilot Instructions for Sitecore Content SDK Next.js App Router Project.md**
- **GitHub Copilot Instructions for XM Cloud Starter Applications.md**

These markdown files contain all the coding standards in a human-readable format that can be easily updated and maintained.

### 2. Rule Extraction (src/ruleExtractor.ts)

The `RuleExtractor` class:

- **Loads markdown files** from the `src/rules/` directory
- **Parses rule definitions** from markdown sections and list items
- **Extracts rule metadata**:
  - Rule ID (from backticks: `` `rule-id` ``)
  - Description (text after rule ID)
  - Category (from section headers)
  - Severity (inferred from keywords: "must"=error, "should"=warning, "optional"=info)
  - Suggestions and file patterns when available

```typescript
// Load all rules from markdown files
const rules = RuleExtractor.loadAllRules();

// Get rules for specific category
const typescriptRules = RuleExtractor.getRulesByCategory(rules, 'typescript');

// Format for display
const formatted = RuleExtractor.formatRulesForDisplay(rules);
```

### 3. Rule Application (src/dynamicRuleParser.ts)

The `DynamicRuleParser` class:

- **Initializes** by loading rules from markdown files
- **Routes rules** to appropriate checker functions based on rule ID
- **Applies rule-specific logic** to detect violations
- **Returns violations** with severity, message, and suggestions

```typescript
// Initialize with rules
DynamicRuleParser.initialize();

// Check content against all rules
const violations = DynamicRuleParser.checkContent(content, filePath, allFiles);

// Display formatted rules
const display = DynamicRuleParser.displayRules();
```

## Adding New Rules

### Step 1: Update Markdown Rule File

Add a rule definition to one of the markdown files in `src/rules/`. Rules should be in a section with a category heading and listed with backtick-quoted IDs:

```markdown
## TypeScript Standards

- `no-any-type` - Avoid using TypeScript's "any" type when possible
  - Use explicit type assertions instead
  - Suggestion: Replace "any" with a specific type

- `strict-null-checks` - Always enable strict null checks
  - Required for type safety
```

### Step 2: Implement Rule Logic

Add the rule check logic to `DynamicRuleParser` class:

```typescript
// In the applyRule() method, add a case:
case 'no-any-type':
  violations.push(...this.checkAnyType(content, filePath, rule));
  break;

// Implement the checker method:
private static checkAnyType(
  content: string,
  filePath: string,
  rule: ExtractedRule
): Violation[] {
  const violations: Violation[] = [];
  
  if (content.includes(': any') || content.includes('as any')) {
    violations.push({
      file: filePath,
      rule: rule.id,
      severity: rule.severity,
      message: rule.description,
      suggestion: rule.suggestion,
    });
  }
  
  return violations;
}
```

### Step 3: Rebuild and Test

```bash
npm run build
node dist/index.js rules  # View new rule in output
node dist/index.js analyze <repo-url>  # Test the new rule
```

## Rule Metadata Structure

```typescript
interface ExtractedRule {
  id: string;                    // Unique rule identifier (kebab-case)
  name: string;                  // Human-readable name
  category: string;              // Rule category from section header
  severity: 'error' | 'warning' | 'info';  // Severity level
  description: string;           // What the rule checks
  suggestion?: string;           // How to fix violations
  pattern?: string;              // Regex pattern if applicable
  filePattern?: string;          // File types it applies to
  examples?: string[];           // Example violations
}
```

## Rule Categories

Rules are organized by category based on markdown section headers:

- **TypeScript Standards** - Type safety and strict mode
- **Naming Conventions** - camelCase, PascalCase, kebab-case, etc.
- **Component Patterns** - Component structure and patterns
- **Server/Client Components** - Use client directives and component types
- **Sitecore Integration** - SDK usage and field handling
- **Error Handling** - Try/catch and error throwing patterns
- **Configuration** - Config file requirements
- **Import Patterns** - Safe imports and module usage
- **Performance** - Image optimization, animations
- **Security** - Hardcoded secrets, XSS prevention

## Benefits

1. **Maintainability** - Rules live in readable markdown files
2. **Flexibility** - Easy to add, modify, or remove rules without code changes
3. **Documentation** - Rules are self-documenting in markdown
4. **Collaboration** - Non-developers can contribute rule updates
5. **Version Control** - Rule changes are tracked in git commits
6. **Scalability** - Can easily add many new rules and categories

## Future Enhancements

- Load rules from external sources (API, databases, etc.)
- Custom rule configuration per project
- Rule disable/enable flags
- Rule severity overrides
- Per-file rule exceptions
- Rule composition and inheritance
- Custom rule plugins

## Current Rule Statistics

The system currently loads rules from two comprehensive markdown files:

1. **Sitecore Content SDK Next.js App Router Project** - Core standards for Next.js projects
2. **XM Cloud Starter Applications** - Extended standards for starter kits and examples

Run `node dist/index.js rules` to see all loaded rules with descriptions.

## File References

- [src/ruleExtractor.ts](src/ruleExtractor.ts) - Rule loading and parsing
- [src/dynamicRuleParser.ts](src/dynamicRuleParser.ts) - Rule application and checking
- [src/rules/](src/rules/) - Markdown rule definition files
