import fs from 'fs';
import { AnalysisResult, Violation } from './types.js';

export class ReportGenerator {
  /**
   * Generate markdown report from analysis results
   */
  static generateMarkdownReport(result: AnalysisResult): string {
    const lines: string[] = [];

    // Header
    lines.push('# Code Analysis Report');
    lines.push('');

    // Metadata
    lines.push('## Analysis Summary');
    lines.push('');
    lines.push(`- **Repository**: ${result.repositoryName}`);
    lines.push(`- **URL**: ${result.repositoryUrl}`);
    if (result.subdirectoryPath) {
      lines.push(`- **Subdirectory**: ${result.subdirectoryPath}`);
    }
    lines.push(`- **Analyzed At**: ${result.analyzedAt}`);
    lines.push(`- **Total Files Analyzed**: ${result.totalFilesAnalyzed}`);
    lines.push('');

    // Statistics
    lines.push('## Violations Summary');
    lines.push('');
    lines.push('| Severity | Count |');
    lines.push('|----------|-------|');
    lines.push(`| 🔴 Errors | ${result.summary.errors} |`);
    lines.push(`| 🟡 Warnings | ${result.summary.warnings} |`);
    lines.push(`| 🔵 Info | ${result.summary.info} |`);
    lines.push(`| **Total** | **${result.violations.length}** |`);
    lines.push('');

    // Group violations by severity
    const errorViolations = result.violations.filter(
      (v) => v.severity === 'error'
    );
    const warningViolations = result.violations.filter(
      (v) => v.severity === 'warning'
    );
    const infoViolations = result.violations.filter(
      (v) => v.severity === 'info'
    );

    // Errors section
    if (errorViolations.length > 0) {
      lines.push('## 🔴 Critical Errors');
      lines.push('');
      lines.push(
        'These issues must be fixed to comply with coding standards.'
      );
      lines.push('');
      lines.push(...this.formatViolationSection(errorViolations));
      lines.push('');
    }

    // Warnings section
    if (warningViolations.length > 0) {
      lines.push('## 🟡 Warnings');
      lines.push('');
      lines.push(
        'These issues should be addressed to improve code quality.'
      );
      lines.push('');
      lines.push(...this.formatViolationSection(warningViolations));
      lines.push('');
    }

    // Info section
    if (infoViolations.length > 0) {
      lines.push('## 🔵 Information');
      lines.push('');
      lines.push('These are minor suggestions for improvement.');
      lines.push('');
      lines.push(...this.formatViolationSection(infoViolations));
      lines.push('');
    }

    // Grouped by file
    if (result.violations.length > 0) {
      lines.push('## Violations by File');
      lines.push('');

      const groupedByFile = this.groupViolationsByFile(result.violations);
      Object.entries(groupedByFile).forEach(([file, violations]) => {
        lines.push(`### ${file || 'Project Root'}`);
        lines.push('');
        violations.forEach((v) => {
          const lineInfo = v.line ? ` (Line ${v.line})` : '';
          lines.push(`- **${v.rule}**${lineInfo}`);
          lines.push(`  - ${v.message}`);
          if (v.suggestion) {
            lines.push(`  - **Suggestion**: ${v.suggestion}`);
          }
        });
        lines.push('');
      });
    }

    // Rules reference
    lines.push('## Rules Reference');
    lines.push('');
    lines.push('### TypeScript Standards');
    lines.push('- `no-any-type`: Avoid using "any" type, use explicit type assertions');
    lines.push('');
    lines.push('### Naming Conventions');
    lines.push('- `kebab-case-directories`: Directory names should be kebab-case');
    lines.push('- `component-pascal-case`: Component files should use PascalCase');
    lines.push('- `utility-camel-case`: Utility files should use camelCase');
    lines.push('- `const-pascal-case`: Variable declarations should use camelCase');
    lines.push('- `boolean-naming`: Boolean variables should be prefixed with is/has/can/should');
    lines.push('');
    lines.push('### Component Patterns');
    lines.push('- `missing-component-props-interface`: Components should define Props interface');
    lines.push('- `missing-component-export`: Components must have export statement');
    lines.push('');
    lines.push('### Server/Client Components');
    lines.push('- `missing-use-client-directive`: Client components need "use client" directive');
    lines.push('');
    lines.push('### Sitecore Integration');
    lines.push('- `missing-sitecore-import`: Sitecore functionality requires proper imports');
    lines.push('- `unsafe-field-access`: Field access should use optional chaining');
    lines.push('');
    lines.push('### Error Handling');
    lines.push('- `missing-error-handling`: Async functions should have try-catch blocks');
    lines.push('- `improper-error-throwing`: Use Error objects for throwing');
    lines.push('');
    lines.push('### Configuration');
    lines.push('- `missing-config-export`: Config files must export configuration');
    lines.push('- `unsafe-env-variable`: Environment variables need fallback values');
    lines.push('');
    lines.push('### Imports');
    lines.push('- `client-unsafe-import`: Client components cannot import from /config-cli or /tools');
    lines.push('- `wildcard-import`: Avoid wildcard imports, be explicit');
    lines.push('');
    lines.push('### Performance');
    lines.push('- `unoptimized-image`: Use Next.js Image component instead of <img>');
    lines.push('- `missing-motion-check`: Animations should respect prefers-reduced-motion');
    lines.push('');
    lines.push('### Security');
    lines.push('- `dangerous-html`: Avoid dangerouslySetInnerHTML');
    lines.push('- `hardcoded-secrets`: Never hardcode passwords/API keys');
    lines.push('');
    lines.push('### Project Structure');
    lines.push('- `missing-app-directory`: Project should have src/app directory');
    lines.push('- `missing-components-directory`: Project should have src/components directory');
    lines.push('');

    // Footer
    lines.push('---');
    lines.push('Generated by GitHub Codebase Analyzer');
    lines.push(`Generated at: ${new Date().toLocaleString()}`);

    return lines.join('\n');
  }

  /**
   * Format violations for display
   */
  private static formatViolationSection(violations: Violation[]): string[] {
    const lines: string[] = [];

    // Group by rule
    const groupedByRule = violations.reduce(
      (acc, v) => {
        if (!acc[v.rule]) {
          acc[v.rule] = [];
        }
        acc[v.rule].push(v);
        return acc;
      },
      {} as Record<string, Violation[]>
    );

    Object.entries(groupedByRule).forEach(([rule, ruleViolations]) => {
      lines.push(`### ${rule}`);
      lines.push(`**Count**: ${ruleViolations.length}`);
      lines.push('');

      // Show first few examples
      ruleViolations.slice(0, 3).forEach((v) => {
        const lineInfo = v.line ? ` (Line ${v.line})` : '';
        lines.push(`- **File**: ${v.file}${lineInfo}`);
        lines.push(`  - ${v.message}`);
        if (v.suggestion) {
          lines.push(`  - **Suggestion**: ${v.suggestion}`);
        }
      });

      if (ruleViolations.length > 3) {
        lines.push(
          `- ... and ${ruleViolations.length - 3} more occurrences`
        );
      }
      lines.push('');
    });

    return lines;
  }

  /**
   * Group violations by file
   */
  private static groupViolationsByFile(
    violations: Violation[]
  ): Record<string, Violation[]> {
    return violations.reduce(
      (acc, v) => {
        if (!acc[v.file]) {
          acc[v.file] = [];
        }
        acc[v.file].push(v);
        return acc;
      },
      {} as Record<string, Violation[]>
    );
  }

  /**
   * Save report to file
   */
  static saveReport(report: string, outputPath: string): void {
    fs.writeFileSync(outputPath, report, 'utf-8');
    console.log(`\n✅ Report saved to: ${outputPath}`);
  }
}
