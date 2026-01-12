# Rules Moved to Markdown Files - Architecture Update

## Summary

The **GitHub Codebase Analyzer** has been successfully refactored to use a **dynamic rule system** that reads and applies coding standards from external markdown files instead of hardcoded rule checks. This makes the system highly flexible and maintainable as rules and best practices evolve.

## What Changed

### Before
- Rules were hardcoded in `src/ruleParser.ts`
- Adding new rules required modifying TypeScript code
- Hard to update rules without code changes
- Difficult for non-developers to contribute rules

### After
- Rules are stored in markdown files in `src/rules/`
- System automatically loads and applies rules from markdown
- Easy to add, modify, or remove rules by editing markdown
- Non-developers can update rules without touching code

## New Files Created

1. **src/ruleExtractor.ts**
   - Loads markdown files from `src/rules/` directory
   - Parses rules and metadata from markdown content
   - Extracts rule ID, description, category, and severity
   - Formats rules for display

2. **src/dynamicRuleParser.ts**
   - Initializes rule system by loading from markdown files
   - Routes each rule to appropriate checker function
   - Applies rule-specific logic to detect violations
   - Returns violations with severity, message, and suggestions

3. **DYNAMIC_RULES.md**
   - Complete documentation for the dynamic rule system
   - Instructions for adding new rules
   - Architecture overview and benefits

## How It Works

### 1. Rule Discovery
```typescript
// Rules are automatically loaded from src/rules/*.md files
const rules = RuleExtractor.loadAllRules();
```

### 2. Rule Application
```typescript
// During analysis, all rules are applied
DynamicRuleParser.initialize();
const violations = DynamicRuleParser.checkContent(content, filePath);
```

### 3. Rule Display
```bash
# Display all 153+ rules from markdown
node dist/index.js rules
```

## Rule Statistics

Currently loading **153 rules** from two comprehensive markdown files:

1. **GitHub Copilot Instructions for Sitecore Content SDK Next.js App Router Project.md**
   - Core standards for Next.js projects with Sitecore integration
   - TypeScript standards, naming conventions, component patterns
   - Sitecore field components, error handling, security

2. **GitHub Copilot Instructions for XM Cloud Starter Applications.md**
   - Extended standards for XM Cloud starter kits
   - Component development patterns, data source validation
   - Safe field handling, editing mode support
   - Safe and server-only imports

## Adding New Rules

### Simple Example

Edit `src/rules/GitHub Copilot Instructions for Sitecore Content SDK Next.js App Router Project.md`:

```markdown
## Error Handling

- **Use try-catch for async operations** - All async functions must be wrapped in try-catch blocks
- **Throw proper Error objects** - Never throw strings or objects, always throw Error instances
- **Handle edge cases** - Use guard clauses for null/undefined checks
```

The system automatically:
1. Parses these bullet points as rules
2. Creates rule IDs from the descriptions
3. Sets severity based on keywords ("must", "should", "optional")
4. Applies the rules during analysis

### Adding Rule Logic

If your rule needs custom detection logic:

1. Add case in `DynamicRuleParser.applyRule()`:
   ```typescript
   case 'your-rule-id':
     violations.push(...this.checkYourRule(content, filePath, rule));
     break;
   ```

2. Implement the checker method:
   ```typescript
   private static checkYourRule(
     content: string,
     filePath: string,
     rule: ExtractedRule
   ): Violation[] {
     const violations: Violation[] = [];
     
     if (/* your condition */) {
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

## Benefits

✅ **Flexibility** - Add rules by editing markdown, no code changes needed
✅ **Maintainability** - Rules are self-documenting in readable markdown
✅ **Scalability** - Easily manage 150+ rules across multiple files
✅ **Collaboration** - Non-developers can contribute rule updates
✅ **Version Control** - Rule changes tracked in git commits
✅ **Faster Updates** - No need to rebuild code for most rule changes
✅ **Automatic Loading** - All rules in `src/rules/*.md` are automatically loaded

## Current Rule Categories

The markdown files contain rules for:

- **Project Purpose & Tech Stack** - Technology overview and setup
- **Coding Standards** - TypeScript, naming conventions, structure
- **Functional Programming** - Pure functions, immutability, composition
- **Component Development Patterns** - Sitecore component structure
- **Sitecore Integration** - SDK imports, safe imports, field handling
- **Error Handling & Validation** - Try/catch, validation patterns
- **Styling & UI Patterns** - Tailwind, responsive design, accessibility
- **Development Environment** - Setup, environment variables
- **Safety Guidelines** - Files to never edit, focus areas
- ... and many more

## Files Modified

- **src/index.ts** - Updated to use DynamicRuleParser for rules display
- **src/analyzer.ts** - Updated to use DynamicRuleParser for analysis
- **src/dynamicRuleParser.ts** - New flexible rule application engine
- **src/ruleExtractor.ts** - New rule loading and parsing from markdown

## Backward Compatibility

The old hardcoded `RuleParser` class remains in place but is no longer used. The new system is transparent to the CLI:

```bash
# Same commands, now using dynamic rules
node dist/index.js analyze https://github.com/owner/repo
node dist/index.js rules
```

## Next Steps

### To Add New Rules
1. Edit a markdown file in `src/rules/`
2. Add bullet points describing the rules
3. Run analysis - rules are automatically loaded

### To Customize Rules
1. Modify markdown descriptions
2. Update severity keywords (must, should, optional)
3. Changes take effect on next run

### To Remove Rules
1. Delete the bullet point from markdown
2. Rules are no longer checked

## Technical Details

### Rule Extraction Process

The system intelligently parses markdown:
1. Groups content by section headers (## and ###)
2. Extracts bullet points as individual rules
3. Derives rule IDs from descriptions
4. Infers severity from keywords
5. Normalizes all data into `ExtractedRule` objects

### Rule Structure

```typescript
interface ExtractedRule {
  id: string;                    // Unique identifier
  name: string;                  // Human-readable name
  category: string;              // Category from section
  severity: 'error' | 'warning' | 'info';
  description: string;           // Rule description
  suggestion?: string;           // How to fix
  pattern?: string;              // Regex pattern
  filePattern?: string;          // Applies to file types
  examples?: string[];           // Example violations
}
```

## Performance

- Rules are loaded once at startup
- 153 rules load in milliseconds
- Efficient pattern matching during analysis
- Scales well to hundreds of rules

## Future Enhancements

- [ ] Load rules from external APIs
- [ ] Per-project rule configuration
- [ ] Rule enable/disable flags
- [ ] Rule severity overrides
- [ ] Per-file rule exceptions
- [ ] Custom rule plugins
- [ ] Rule composition and inheritance
- [ ] Interactive rule configuration

---

## Quick Reference

```bash
# Build the project
npm run build

# Display all loaded rules from markdown
node dist/index.js rules

# Analyze a repository with dynamic rules
node dist/index.js analyze https://github.com/owner/repo

# With subdirectory support
node dist/index.js analyze https://github.com/owner/repo --path "apps/frontend"
```

See [DYNAMIC_RULES.md](DYNAMIC_RULES.md) for complete documentation on the dynamic rule system.
