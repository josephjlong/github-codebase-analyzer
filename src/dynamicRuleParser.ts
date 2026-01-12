import { Violation } from './types.js';
import { RuleExtractor, ExtractedRule } from './ruleExtractor.js';

export class DynamicRuleParser {
  private static rules: ExtractedRule[] = [];

  /**
   * Initialize the rule parser with all loaded rules
   */
  static initialize(): void {
    this.rules = RuleExtractor.loadAllRules();
    console.log(`Rule parser initialized with ${this.rules.length} rules`);
  }

  /**
   * Get all loaded rules
   */
  static getAllRules(): ExtractedRule[] {
    if (this.rules.length === 0) {
      this.initialize();
    }
    return this.rules;
  }

  /**
   * Format rules for display
   */
  static displayRules(): string {
    return RuleExtractor.formatRulesForDisplay(this.getAllRules());
  }

  /**
   * Apply all applicable rules to content
   */
  static checkContent(
    content: string,
    filePath: string,
    allFiles?: string[]
  ): Violation[] {
    const violations: Violation[] = [];
    const rules = this.getAllRules();

    // Apply pattern-based checks
    rules.forEach((rule) => {
      const ruleViolations = this.applyRule(rule, content, filePath);
      violations.push(...ruleViolations);
    });

    return violations;
  }

  /**
   * Apply a single rule and generate violations
   */
  private static applyRule(
    rule: ExtractedRule,
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    // Route to appropriate rule checker based on rule category and ID
    switch (rule.id) {
      // TypeScript Standards
      case 'no-any-type':
        violations.push(
          ...this.checkAnyType(content, filePath, rule)
        );
        break;

      // Naming Conventions
      case 'kebab-case-directories':
        violations.push(
          ...this.checkKebabCaseDirectories(content, filePath, rule)
        );
        break;
      case 'component-pascal-case':
        violations.push(
          ...this.checkComponentPascalCase(content, filePath, rule)
        );
        break;
      case 'utility-camel-case':
        violations.push(
          ...this.checkUtilityCamelCase(content, filePath, rule)
        );
        break;
      case 'const-pascal-case':
        violations.push(
          ...this.checkConstPascalCase(content, filePath, rule)
        );
        break;
      case 'boolean-naming':
        violations.push(
          ...this.checkBooleanNaming(content, filePath, rule)
        );
        break;

      // Component Patterns
      case 'missing-component-props-interface':
        violations.push(
          ...this.checkComponentPropsInterface(content, filePath, rule)
        );
        break;
      case 'missing-component-export':
        violations.push(
          ...this.checkComponentExport(content, filePath, rule)
        );
        break;

      // Server/Client Components
      case 'missing-use-client-directive':
        violations.push(
          ...this.checkUseClientDirective(content, filePath, rule)
        );
        break;

      // Sitecore Integration
      case 'missing-sitecore-import':
        violations.push(
          ...this.checkSitecoreImport(content, filePath, rule)
        );
        break;
      case 'unsafe-field-access':
        violations.push(
          ...this.checkFieldAccess(content, filePath, rule)
        );
        break;

      // Error Handling
      case 'missing-error-handling':
        violations.push(
          ...this.checkErrorHandling(content, filePath, rule)
        );
        break;
      case 'improper-error-throwing':
        violations.push(
          ...this.checkErrorThrowing(content, filePath, rule)
        );
        break;

      // Configuration
      case 'missing-config-export':
        violations.push(
          ...this.checkConfigExport(content, filePath, rule)
        );
        break;
      case 'unsafe-env-variable':
        violations.push(
          ...this.checkEnvVariables(content, filePath, rule)
        );
        break;

      // Import Patterns
      case 'client-unsafe-import':
        violations.push(
          ...this.checkUnsafeImports(content, filePath, rule)
        );
        break;
      case 'wildcard-import':
        violations.push(
          ...this.checkWildcardImports(content, filePath, rule)
        );
        break;

      // Performance
      case 'unoptimized-image':
        violations.push(
          ...this.checkImageOptimization(content, filePath, rule)
        );
        break;
      case 'missing-motion-check':
        violations.push(
          ...this.checkMotionPreference(content, filePath, rule)
        );
        break;

      // Security
      case 'dangerous-html':
        violations.push(
          ...this.checkDangerousHtml(content, filePath, rule)
        );
        break;
      case 'hardcoded-secrets':
        violations.push(
          ...this.checkHardcodedSecrets(content, filePath, rule)
        );
        break;

      default:
        // Unknown rule ID - skip
        break;
    }

    return violations;
  }

  // TypeScript Standards Checks
  private static checkAnyType(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];
    const lines = content.split('\n');

    lines.forEach((line, idx) => {
      if (
        line.includes(': any') ||
        line.includes('as any') ||
        line.includes('<any>')
      ) {
        violations.push({
          file: filePath,
          line: idx + 1,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    });

    return violations;
  }

  // Naming Conventions Checks
  private static checkKebabCaseDirectories(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    // This is typically a path-based check, implemented during file analysis
    return [];
  }

  private static checkComponentPascalCase(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.includes('/components/') && filePath.endsWith('.tsx')) {
      const fileName = filePath.split('/').pop() || '';
      if (!/^[A-Z]/.test(fileName)) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkUtilityCamelCase(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.includes('/lib/') && filePath.endsWith('.ts')) {
      const fileName = filePath.split('/').pop() || '';
      if (/^[A-Z]/.test(fileName)) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkConstPascalCase(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];
    
    // Check for const/let declarations with improper naming (snake_case or UPPER_CASE)
    const variablePattern = /(?:const|let)\s+([a-z_][a-zA-Z0-9_]*)\s*=/g;
    let match;

    while ((match = variablePattern.exec(content)) !== null) {
      const varName = match[1];
      // Flag violations: snake_case variables should be camelCase
      if (varName.includes('_') && !varName.startsWith('_')) {
        const lineNum = content.substring(0, match.index).split('\n').length;
        violations.push({
          file: filePath,
          line: lineNum,
          rule: rule.id,
          severity: rule.severity,
          message: `${rule.description}: "${varName}"`,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkBooleanNaming(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];
    const boolPattern = /const\s+(\w+)\s*=\s*(true|false|!!)/g;
    let match;

    while ((match = boolPattern.exec(content)) !== null) {
      const varName = match[1];
      if (
        !varName.startsWith('is') &&
        !varName.startsWith('has') &&
        !varName.startsWith('can') &&
        !varName.startsWith('should')
      ) {
        const lineNum = content.substring(0, match.index).split('\n').length;
        violations.push({
          file: filePath,
          line: lineNum,
          rule: rule.id,
          severity: rule.severity,
          message: `${rule.description}: "${varName}"`,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Component Pattern Checks
  private static checkComponentPropsInterface(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.includes('/components/') && filePath.endsWith('.tsx')) {
      if (!content.includes('interface') && !content.includes('type')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkComponentExport(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.includes('/components/') && filePath.endsWith('.tsx')) {
      if (!content.includes('export default') && !content.includes('export ')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Server/Client Components Checks
  private static checkUseClientDirective(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    const hasUseClient =
      content.includes("'use client'") || content.includes('"use client"');
    const hasReactHooks =
      content.includes('useState') ||
      content.includes('useEffect') ||
      content.includes('useRef') ||
      content.includes('useContext');

    if (
      hasReactHooks &&
      !hasUseClient &&
      (filePath.includes('/app/') || filePath.includes('/pages/'))
    ) {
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

  // Sitecore Integration Checks
  private static checkSitecoreImport(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (
      content.includes('field') &&
      !filePath.includes('.test.') &&
      !filePath.includes('.spec.')
    ) {
      const hasProperImport =
        content.includes('@sitecore-content-sdk/nextjs/client') ||
        content.includes('@sitecore-content-sdk/nextjs');

      if (
        !hasProperImport &&
        (content.includes('SitecoreClient') ||
          content.includes('GraphQLRequestClient'))
      ) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkFieldAccess(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('fields') && filePath.endsWith('.tsx')) {
      if (
        !content.includes('fields?.') &&
        !content.includes('if (!fields') &&
        !content.includes('if (fields')
      ) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Error Handling Checks
  private static checkErrorHandling(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('async') && content.includes('await')) {
      if (!content.includes('try') && !content.includes('catch')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkErrorThrowing(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('throw')) {
      if (!content.includes('Error') && !content.includes('throw new')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Configuration Checks
  private static checkConfigExport(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (
      filePath.includes('sitecore.config') ||
      filePath.includes('next.config')
    ) {
      if (!content.includes('export') && !content.includes('module.exports')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  private static checkEnvVariables(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (
      (filePath.includes('sitecore.config') ||
        filePath.includes('next.config')) &&
      content.includes('process.env')
    ) {
      if (!content.includes('||') && !content.includes('??')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Import Checks
  private static checkUnsafeImports(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.includes('/components/') || filePath.includes('/app/')) {
      const hasUseClient = content.includes("'use client'");

      if (
        content.includes('@sitecore-content-sdk/nextjs/config-cli') ||
        content.includes('@sitecore-content-sdk/nextjs/tools')
      ) {
        if (hasUseClient) {
          violations.push({
            file: filePath,
            rule: rule.id,
            severity: rule.severity,
            message: rule.description,
            suggestion: rule.suggestion,
          });
        }
      }
    }

    return violations;
  }

  private static checkWildcardImports(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('import *')) {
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

  // Performance Checks
  private static checkImageOptimization(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (filePath.endsWith('.tsx') && content.includes('<img')) {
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

  private static checkMotionPreference(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('animation') || content.includes('motion')) {
      if (!content.includes('prefers-reduced-motion')) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }

  // Security Checks
  private static checkDangerousHtml(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (content.includes('dangerouslySetInnerHTML')) {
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

  private static checkHardcodedSecrets(
    content: string,
    filePath: string,
    rule: ExtractedRule
  ): Violation[] {
    const violations: Violation[] = [];

    if (
      content.includes('password') ||
      content.includes('apiKey') ||
      content.includes('secret')
    ) {
      if (
        !content.includes('process.env') &&
        !content.includes('.env') &&
        !filePath.includes('.example')
      ) {
        violations.push({
          file: filePath,
          rule: rule.id,
          severity: rule.severity,
          message: rule.description,
          suggestion: rule.suggestion,
        });
      }
    }

    return violations;
  }
}
