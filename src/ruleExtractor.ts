import fs from 'fs';
import path from 'path';

export interface ExtractedRule {
  id: string;
  name: string;
  category: string;
  severity: 'error' | 'warning' | 'info';
  description: string;
  suggestion?: string;
  pattern?: string;
  filePattern?: string;
  examples?: string[];
}

export class RuleExtractor {
  private static readonly RULES_DIR = path.join(
    process.cwd(),
    'src',
    'rules'
  );

  /**
   * Load all rules from markdown files in the rules directory
   */
  static loadAllRules(): ExtractedRule[] {
    const rules: ExtractedRule[] = [];

    try {
      if (!fs.existsSync(this.RULES_DIR)) {
        console.warn(`Rules directory not found: ${this.RULES_DIR}`);
        return rules;
      }

      const files = fs.readdirSync(this.RULES_DIR);
      const markdownFiles = files.filter((f) => f.endsWith('.md'));

      markdownFiles.forEach((file) => {
        const filePath = path.join(this.RULES_DIR, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const extractedRules = this.extractRulesFromMarkdown(content);
        rules.push(...extractedRules);
      });

      console.log(`Loaded ${rules.length} rules from markdown files`);
      return rules;
    } catch (error) {
      console.error('Error loading rules from markdown files:', error);
      return rules;
    }
  }

  /**
   * Extract rules from markdown content
   * Parses best practices from comprehensive documentation files
   */
  private static extractRulesFromMarkdown(content: string): ExtractedRule[] {
    const rules: ExtractedRule[] = [];

    // Extract section-based rules from ## and ### headers with bullet points
    const lines = content.split('\n');
    let currentSection = '';
    let currentSubsection = '';
    let currentCategory = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Track main section (## level) as category
      if (line.startsWith('## ')) {
        currentSection = line.replace(/^## /, '').trim();
        currentCategory = this.normalizeCategoryName(currentSection);
        continue;
      }

      // Track subsection (### level)
      if (line.startsWith('### ')) {
        currentSubsection = line.replace(/^### /, '').trim();
        continue;
      }

      // Convert bullet points into rules
      if (line.match(/^- /)) {
        const content = line.replace(/^- /, '').trim();
        
        // Extract bold text as rule ID if available
        const boldMatch = content.match(/^\*\*([^*]+)\*\*\s*-\s*(.*)/);
        const backQuoteMatch = content.match(/^`([^`]+)`\s*-?\s*(.*)/);

        let ruleId: string | null = null;
        let description: string | null = null;
        let suggestion: string | undefined;

        if (boldMatch) {
          ruleId = this.normalizeRuleId(boldMatch[1]);
          description = boldMatch[2].trim();
        } else if (backQuoteMatch) {
          ruleId = backQuoteMatch[1];
          description = backQuoteMatch[2].trim();
        } else {
          // Treat the entire line as a best practice guideline
          ruleId = this.normalizeRuleId(content.substring(0, Math.min(40, content.length)));
          description = content;
        }

        if (ruleId && description) {
          // Determine severity
          let severity: 'error' | 'warning' | 'info' = 'info';
          const fullText = content.toLowerCase();
          if (
            fullText.includes('must') ||
            fullText.includes('required') ||
            fullText.includes('always') ||
            fullText.includes('never') ||
            fullText.includes('avoid')
          ) {
            severity = 'error';
          } else if (
            fullText.includes('should') ||
            fullText.includes('prefer') ||
            fullText.includes('recommend') ||
            fullText.includes('important') ||
            fullText.includes('implement')
          ) {
            severity = 'warning';
          } else {
            severity = 'info';
          }

          // Create better rule IDs based on description keywords for common patterns
          let improvedRuleId = ruleId;
          const descLower = description.toLowerCase();
          
          // Map common patterns to standard rule IDs
          if ((descLower.includes('any') && descLower.includes('avoid')) || 
              (descLower.includes('any') && descLower.includes('type'))) {
            improvedRuleId = 'no-any-type';
          } else if (descLower.includes('pascalcase') && descLower.includes('component')) {
            improvedRuleId = 'component-pascal-case';
          } else if (descLower.includes('kebab') && descLower.includes('director')) {
            improvedRuleId = 'kebab-case-directories';
          } else if (descLower.includes('use client') || descLower.includes('client') && descLower.includes('directive')) {
            improvedRuleId = 'missing-use-client-directive';
          } else if (descLower.includes('boolean') && (descLower.includes('is') || descLower.includes('has'))) {
            improvedRuleId = 'boolean-naming';
          } else if ((descLower.includes('error') && descLower.includes('handling')) ||
                     (descLower.includes('try') && descLower.includes('catch'))) {
            improvedRuleId = 'missing-error-handling';
          } else if (descLower.includes('export') && descLower.includes('component')) {
            improvedRuleId = 'missing-component-export';
          } else if ((descLower.includes('sitecore') && descLower.includes('field')) ||
                     (descLower.includes('field') && descLower.includes('optional'))) {
            improvedRuleId = 'unsafe-field-access';
          } else if (descLower.includes('dangerously') || descLower.includes('innerhtml')) {
            improvedRuleId = 'dangerous-html';
          } else if (descLower.includes('hardcod') || descLower.includes('secret') || descLower.includes('api') && descLower.includes('key')) {
            improvedRuleId = 'hardcoded-secrets';
          } else if (descLower.includes('image') && descLower.includes('next')) {
            improvedRuleId = 'unoptimized-image';
          }

          const rule: ExtractedRule = {
            id: improvedRuleId,
            name: this.humanizeRuleId(improvedRuleId),
            category: currentCategory || 'general',
            severity,
            description,
            suggestion,
          };

          rules.push(rule);
        }
      }
    }

    return rules;
  }

  /**
   * Parse a rule block and extract rule information
   */
  private static parseRuleBlock(
    lines: string[],
    category: string
  ): ExtractedRule | null {
    if (lines.length === 0) return null;

    const firstLine = lines[0];

    // Extract rule ID from backticks
    const ruleIdMatch = firstLine.match(/`([^`]+)`/);
    if (!ruleIdMatch) return null;

    const ruleId = ruleIdMatch[1];
    const fullText = lines.join('\n');

    // Extract description (typically first line after rule ID)
    const descriptionMatch = firstLine.match(/`[^`]+`\s*-\s*(.+?)(?:\n|$)/);
    const description = descriptionMatch
      ? descriptionMatch[1].trim()
      : 'No description provided';

    // Try to extract suggestion
    let suggestion: string | undefined;
    const suggestionMatch = fullText.match(
      /(?:Suggestion|Recommendation):\s*(.+?)(?:\n|$)/i
    );
    if (suggestionMatch) {
      suggestion = suggestionMatch[1].trim();
    }

    // Try to extract pattern info
    let filePattern: string | undefined;
    const patternMatch = fullText.match(/File\s*Pattern:\s*(.+?)(?:\n|$)/i);
    if (patternMatch) {
      filePattern = patternMatch[1].trim();
    }

    // Determine severity from content
    let severity: 'error' | 'warning' | 'info' = 'warning';
    if (
      fullText.toLowerCase().includes('must') ||
      fullText.toLowerCase().includes('required') ||
      fullText.toLowerCase().includes('critical')
    ) {
      severity = 'error';
    } else if (
      fullText.toLowerCase().includes('should') ||
      fullText.toLowerCase().includes('important')
    ) {
      severity = 'warning';
    } else if (
      fullText.toLowerCase().includes('optional') ||
      fullText.toLowerCase().includes('nice-to-have')
    ) {
      severity = 'info';
    }

    return {
      id: ruleId,
      name: this.humanizeRuleId(ruleId),
      category,
      severity,
      description,
      suggestion,
      filePattern,
    };
  }

  /**
   * Normalize a string to a rule ID (kebab-case)
   */
  private static normalizeRuleId(text: string): string {
    return text
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50); // Limit length
  }

  /**
   * Convert rule ID to human-readable name
   */
  private static humanizeRuleId(ruleId: string): string {
    return ruleId
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  /**
   * Normalize section name to category
   */
  private static normalizeCategoryName(sectionName: string): string {
    return sectionName
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }

  /**
   * Get rules for a specific category
   */
  static getRulesByCategory(
    rules: ExtractedRule[],
    category: string
  ): ExtractedRule[] {
    const normalizedCategory = this.normalizeCategoryName(category);
    return rules.filter(
      (rule) =>
        rule.category.toLowerCase() === normalizedCategory.toLowerCase()
    );
  }

  /**
   * Get rule by ID
   */
  static getRuleById(
    rules: ExtractedRule[],
    ruleId: string
  ): ExtractedRule | undefined {
    return rules.find(
      (rule) => rule.id.toLowerCase() === ruleId.toLowerCase()
    );
  }

  /**
   * Display all rules in a formatted way
   */
  static formatRulesForDisplay(rules: ExtractedRule[]): string {
    const grouped = rules.reduce(
      (acc, rule) => {
        if (!acc[rule.category]) {
          acc[rule.category] = [];
        }
        acc[rule.category].push(rule);
        return acc;
      },
      {} as Record<string, ExtractedRule[]>
    );

    let output = '# Coding Standards Reference\n\n';

    Object.entries(grouped).forEach(([category, categoryRules]) => {
      output += `## ${this.humanizeRuleId(category)}\n\n`;

      categoryRules.forEach((rule) => {
        output += `### ${rule.id}\n`;
        output += `- **Severity**: ${rule.severity}\n`;
        output += `- **Description**: ${rule.description}\n`;
        if (rule.suggestion) {
          output += `- **Suggestion**: ${rule.suggestion}\n`;
        }
        if (rule.filePattern) {
          output += `- **Applies to**: ${rule.filePattern}\n`;
        }
        output += '\n';
      });
    });

    return output;
  }
}
