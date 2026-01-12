import fs from 'fs';
import path from 'path';
import { Violation } from './types.js';

export class RuleParser {
  /**
   * Extract TypeScript standard violations
   */
  static checkTypeScriptStandards(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];
    const lines = content.split('\n');

    // Check for 'any' usage (prefer type assertions)
    lines.forEach((line, idx) => {
      if (
        line.includes(': any') ||
        line.includes('as any') ||
        line.includes('<any>')
      ) {
        violations.push({
          file: filePath,
          line: idx + 1,
          rule: 'no-any-type',
          severity: 'warning',
          message: 'Use of "any" type detected. Prefer explicit type assertions.',
          suggestion: 'Replace "any" with a specific type assertion',
        });
      }
    });

    return violations;
  }

  /**
   * Check naming conventions
   */
  static checkNamingConventions(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];
    const lines = content.split('\n');
    const fileName = path.basename(filePath);
    const dirName = path.dirname(filePath);

    // Check file/directory naming
    if (filePath.includes('src/')) {
      const relativePath = filePath.substring(filePath.indexOf('src/'));

      // Check for kebab-case in directory names
      if (
        relativePath.includes('components/') ||
        relativePath.includes('hooks/')
      ) {
        const dirPart = relativePath.split('/')[1];
        if (dirPart && /[A-Z]/.test(dirPart) && !dirPart.includes('.')) {
          violations.push({
            file: filePath,
            rule: 'kebab-case-directories',
            severity: 'warning',
            message: `Directory "${dirPart}" should use kebab-case instead of PascalCase`,
            suggestion: `Rename "${dirPart}" to "${dirPart.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '')}"`,
          });
        }
      }

      // Check for PascalCase in component files
      if (filePath.includes('/components/') && filePath.endsWith('.tsx')) {
        if (!/^[A-Z]/.test(fileName)) {
          violations.push({
            file: filePath,
            rule: 'component-pascal-case',
            severity: 'warning',
            message: `Component file "${fileName}" should use PascalCase`,
            suggestion: `Rename to "${fileName.charAt(0).toUpperCase()}${fileName.slice(1)}"`,
          });
        }
      }

      // Check for camelCase in utility files
      if (filePath.includes('/lib/') && filePath.endsWith('.ts')) {
        if (/[A-Z]/.test(fileName.charAt(0))) {
          violations.push({
            file: filePath,
            rule: 'utility-camel-case',
            severity: 'info',
            message: `Utility file "${fileName}" should use camelCase`,
          });
        }
      }
    }

    // Check variable naming in code
    const variablePattern = /const\s+([A-Z][a-zA-Z]*)\s*=/g;
    let match;
    while ((match = variablePattern.exec(content)) !== null) {
      const varName = match[1];
      // Skip if it's a React component or constant (all caps)
      if (!/^[A-Z]+$/.test(varName) && /[a-z]/.test(varName)) {
        const lineNum = content.substring(0, match.index).split('\n').length;
        violations.push({
          file: filePath,
          line: lineNum,
          rule: 'const-pascal-case',
          severity: 'info',
          message: `Variable "${varName}" declaration uses PascalCase, should use camelCase`,
          suggestion: `Use camelCase: "${varName.charAt(0).toLowerCase()}${varName.slice(1)}"`,
        });
      }
    }

    // Check boolean naming conventions
    const boolPattern = /const\s+(\w+)\s*=\s*(true|false|!!)/g;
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
          rule: 'boolean-naming',
          severity: 'info',
          message: `Boolean variable "${varName}" should be prefixed with is/has/can/should`,
          suggestion: `Rename to "is${varName.charAt(0).toUpperCase()}${varName.slice(1)}"`,
        });
      }
    }

    return violations;
  }

  /**
   * Check component structure and patterns
   */
  static checkComponentStructure(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    if (!filePath.includes('/components/')) return violations;

    // Check for interface definitions
    if (filePath.endsWith('.tsx')) {
      if (!content.includes('interface') && !content.includes('type')) {
        violations.push({
          file: filePath,
          rule: 'missing-component-props-interface',
          severity: 'warning',
          message: 'Component file should define Props interface for type safety',
          suggestion: 'Add interface definition for component props',
        });
      }

      // Check for export default
      if (!content.includes('export default') && !content.includes('export ')) {
        violations.push({
          file: filePath,
          rule: 'missing-component-export',
          severity: 'error',
          message: 'Component must have an export statement',
        });
      }
    }

    return violations;
  }

  /**
   * Check Server vs Client component usage
   */
  static checkClientServerComponents(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    const hasUseClient = content.includes("'use client'") || content.includes('"use client"');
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
        rule: 'missing-use-client-directive',
        severity: 'warning',
        message: 'File uses React hooks but is missing "use client" directive',
        suggestion: 'Add "use client" directive at the top of the file',
      });
    }

    return violations;
  }

  /**
   * Check Sitecore field component usage
   */
  static checkSitecoreFieldUsage(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    // Check for proper import of Sitecore components
    if (content.includes('field') && !filePath.includes('.test.') && !filePath.includes('.spec.')) {
      const hasProperImport =
        content.includes(
          "@sitecore-content-sdk/nextjs/client"
        ) ||
        content.includes('@sitecore-content-sdk/nextjs');

      if (
        !hasProperImport &&
        (content.includes('SitecoreClient') ||
          content.includes('GraphQLRequestClient'))
      ) {
        violations.push({
          file: filePath,
          rule: 'missing-sitecore-import',
          severity: 'error',
          message:
            'File uses Sitecore functionality but missing proper SDK import',
          suggestion:
            'Import from @sitecore-content-sdk/nextjs or @sitecore-content-sdk/nextjs/client',
        });
      }
    }

    // Check for field validation pattern
    if (content.includes('fields') && filePath.endsWith('.tsx')) {
      if (
        !content.includes('fields?.') &&
        !content.includes('fields.') &&
        !content.includes('if (!fields')
      ) {
        violations.push({
          file: filePath,
          rule: 'unsafe-field-access',
          severity: 'warning',
          message:
            'Accessing fields without proper null checking or optional chaining',
          suggestion:
            'Use optional chaining (fields?.property) or check field existence',
        });
      }
    }

    return violations;
  }

  /**
   * Check error handling patterns
   */
  static checkErrorHandling(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    // Check for try-catch in async functions
    if (content.includes('async') && content.includes('await')) {
      if (!content.includes('try') && !content.includes('catch')) {
        violations.push({
          file: filePath,
          rule: 'missing-error-handling',
          severity: 'warning',
          message:
            'Async function with await expression should have try-catch error handling',
          suggestion: 'Wrap await expressions in try-catch blocks',
        });
      }
    }

    // Check for error throwing
    if (content.includes('throw')) {
      if (!content.includes('Error') && !content.includes('throw new')) {
        violations.push({
          file: filePath,
          rule: 'improper-error-throwing',
          severity: 'info',
          message: 'Error should be thrown as Error object (throw new Error())',
          suggestion: 'Use throw new Error(message) instead of throwing strings',
        });
      }
    }

    return violations;
  }

  /**
   * Check configuration patterns
   */
  static checkConfiguration(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    if (
      filePath.includes('sitecore.config') ||
      filePath.includes('next.config')
    ) {
      if (!content.includes('export') && !content.includes('module.exports')) {
        violations.push({
          file: filePath,
          rule: 'missing-config-export',
          severity: 'error',
          message: 'Configuration file must export the configuration object',
        });
      }

      // Check for environment variables in config
      if (
        content.includes('process.env') &&
        !content.includes('process.env.') ||
        (content.includes('process.env') &&
          !content.includes('||') &&
          !content.includes('??'))
      ) {
        violations.push({
          file: filePath,
          rule: 'unsafe-env-variable',
          severity: 'warning',
          message:
            'Environment variables should have fallback values using || or ??',
          suggestion: 'Use pattern: process.env.VARIABLE || "fallback"',
        });
      }
    }

    return violations;
  }

  /**
   * Check import patterns
   */
  static checkImports(content: string, filePath: string): Violation[] {
    const violations: Violation[] = [];

    // Check for dangerous imports in client components
    if (filePath.includes('/components/') || filePath.includes('/app/')) {
      const hasUseClient = content.includes("'use client'");

      // Check for config-cli imports in client components
      if (
        content.includes('@sitecore-content-sdk/nextjs/config-cli') ||
        content.includes('@sitecore-content-sdk/nextjs/tools')
      ) {
        if (hasUseClient) {
          violations.push({
            file: filePath,
            rule: 'client-unsafe-import',
            severity: 'error',
            message:
              'Client component should not import from /config-cli or /tools submodules',
            suggestion: 'Remove /config-cli and /tools imports from client components',
          });
        }
      }
    }

    // Check for wildcard imports
    if (content.includes('import *')) {
      violations.push({
        file: filePath,
        rule: 'wildcard-import',
        severity: 'info',
        message: 'Wildcard imports should be explicit when possible',
        suggestion: 'List specific imports instead of using import *',
      });
    }

    return violations;
  }

  /**
   * Check performance patterns
   */
  static checkPerformance(
    content: string,
    filePath: string
  ): Violation[] {
    const violations: Violation[] = [];

    // Check for Image component optimization
    if (filePath.endsWith('.tsx') && content.includes('<img')) {
      violations.push({
        file: filePath,
        rule: 'unoptimized-image',
        severity: 'warning',
        message: 'Using <img> tag instead of Next.js Image component',
        suggestion: 'Use next/image Image component for automatic optimization',
      });
    }

    // Check for prefers-reduced-motion
    if (content.includes('animation') || content.includes('motion')) {
      if (!content.includes('prefers-reduced-motion')) {
        violations.push({
          file: filePath,
          rule: 'missing-motion-check',
          severity: 'info',
          message:
            'Component with animations should respect prefers-reduced-motion',
          suggestion:
            'Check for prefers-reduced-motion media query before applying animations',
        });
      }
    }

    return violations;
  }

  /**
   * Check security patterns
   */
  static checkSecurity(content: string, filePath: string): Violation[] {
    const violations: Violation[] = [];

    // Check for innerHTML usage
    if (content.includes('dangerouslySetInnerHTML')) {
      violations.push({
        file: filePath,
        rule: 'dangerous-html',
        severity: 'warning',
        message:
          'Using dangerouslySetInnerHTML can lead to XSS vulnerabilities',
        suggestion: 'Sanitize content or use RichText component from Sitecore SDK',
      });
    }

    // Check for sensitive data in code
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
          rule: 'hardcoded-secrets',
          severity: 'error',
          message:
            'Potential hardcoded sensitive data detected (password, API key, secret)',
          suggestion:
            'Move sensitive data to environment variables in .env files',
        });
      }
    }

    return violations;
  }

  /**
   * Check directory structure
   */
  static checkDirectoryStructure(allFiles: string[]): Violation[] {
    const violations: Violation[] = [];

    // Check for presence of required app directories
    const requiredDirs = [
      'src/app',
      'src/components',
      'src/lib',
      'src/types',
    ];
    const hasAppDir = allFiles.some((f) => f.includes('/app/'));
    const hasComponentsDir = allFiles.some((f) => f.includes('/components/'));

    if (!hasAppDir) {
      violations.push({
        file: '',
        rule: 'missing-app-directory',
        severity: 'warning',
        message: 'Project should have src/app directory for Next.js App Router',
      });
    }

    if (!hasComponentsDir) {
      violations.push({
        file: '',
        rule: 'missing-components-directory',
        severity: 'info',
        message:
          'Project should have src/components directory for React components',
      });
    }

    return violations;
  }

  /**
   * Check for required config files
   */
  static checkConfigFiles(allFiles: string[]): Violation[] {
    const violations: Violation[] = [];

    const requiredFiles = [
      'tsconfig.json',
      'package.json',
      'next.config.js',
    ];

    requiredFiles.forEach((file) => {
      if (!allFiles.some((f) => f.endsWith(file))) {
        violations.push({
          file: '',
          rule: `missing-${file.toLowerCase()}`,
          severity: 'warning',
          message: `Missing required configuration file: ${file}`,
        });
      }
    });

    return violations;
  }
}
