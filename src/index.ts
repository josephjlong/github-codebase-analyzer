import fs from 'fs';
import path from 'path';
import { program } from 'commander';
import { RepositoryAnalyzer } from './analyzer.js';
import { ReportGenerator } from './reportGenerator.js';

async function main() {
  program
    .name('github-codebase-analyzer')
    .description(
      'Analyze GitHub repositories against custom coding standards defined in markdown rules'
    )
    .version('1.0.0');

  program
    .command('analyze')
    .description('Analyze a GitHub repository')
    .argument('<repository-url>', 'GitHub repository URL (e.g., https://github.com/user/repo or https://github.com/user/repo/tree/branch/path)')
    .option(
      '-o, --output <path>',
      'Output report path (default: ./analysis-report.md)',
      './analysis-report.md'
    )
    .option(
      '-p, --path <subdirectory>',
      'Subdirectory to analyze (e.g., "examples/nhs" or "apps/web")'
    )
    .option(
      '-c, --cleanup',
      'Clean up temporary files after analysis',
      true
    )
    .action(async (repoUrl: string, options) => {
      try {
        const analyzer = new RepositoryAnalyzer();

        // Validate repo URL
        if (!repoUrl.includes('github.com')) {
          console.error(
            '❌ Error: Please provide a valid GitHub repository URL'
          );
          process.exit(1);
        }

        // Run analysis
        console.log('🔍 Starting code analysis...\n');
        const result = await analyzer.analyzeRepository(repoUrl, options.path);

        // Generate report
        console.log('📝 Generating markdown report...');
        const report = ReportGenerator.generateMarkdownReport(result);

        // Save report
        const outputPath = path.resolve(options.output);
        const outputDir = path.dirname(outputPath);

        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        ReportGenerator.saveReport(report, outputPath);

        // Print summary to console
        console.log('\n' + '='.repeat(60));
        console.log('ANALYSIS RESULTS');
        console.log('='.repeat(60));
        console.log(`Repository: ${result.repositoryName}`);
        if (result.subdirectoryPath) {
          console.log(`Subdirectory: ${result.subdirectoryPath}`);
        }
        console.log(`Files Analyzed: ${result.totalFilesAnalyzed}`);
        console.log(`\nViolations Found:`);
        console.log(`  🔴 Errors: ${result.summary.errors}`);
        console.log(`  🟡 Warnings: ${result.summary.warnings}`);
        console.log(`  🔵 Info: ${result.summary.info}`);
        console.log(`\nTotal Violations: ${result.violations.length}`);
        console.log('='.repeat(60));

        // Cleanup
        if (options.cleanup) {
          analyzer.cleanup();
        }

        process.exit(0);
      } catch (error) {
        if (error instanceof Error) {
          console.error('❌ Error during analysis:', error.message);
        } else {
          console.error('❌ An unexpected error occurred');
        }
        process.exit(1);
      }
    });

  program
    .command('rules')
    .description('Display the coding standards being used for analysis')
    .action(() => {
      displayRules();
    });

  program.parse(process.argv);

  // Show help if no command provided
  if (!process.argv.slice(2).length) {
    program.outputHelp();
  }
}

function displayRules() {
  console.log('\n' + '='.repeat(60));
  console.log('SITECORE CONTENT SDK NEXT.JS APP ROUTER - CODING STANDARDS');
  console.log('='.repeat(60));
  console.log('');

  const rules = [
    {
      category: 'TypeScript Standards',
      items: [
        'Use strict mode in tsconfig.json',
        'Prefer explicit types over "any"',
        'Use discriminated unions for complex state',
        'Enable strict null checks',
        'Enable strict function types',
      ],
    },
    {
      category: 'Naming Conventions',
      items: [
        'Variables/Functions: camelCase',
        'Components: PascalCase',
        'Constants: UPPER_SNAKE_CASE',
        'Directories: kebab-case',
        'Types/Interfaces: PascalCase',
        'Booleans: prefix with is/has/can/should',
      ],
    },
    {
      category: 'Project Structure',
      items: [
        'src/app - App Router pages and layouts',
        'src/components - UI components',
        'src/lib - Configuration and utilities',
        'src/i18n - Internationalization',
        'src/types - TypeScript definitions',
        'src/hooks - Custom React hooks',
      ],
    },
    {
      category: 'Component Development',
      items: [
        'Define Props interface for type safety',
        'Use Server Components for data fetching',
        'Use "use client" directive for interactivity',
        'Validate field existence before rendering',
        'Use Sitecore field components',
        'Handle empty/null fields gracefully',
      ],
    },
    {
      category: 'Sitecore Integration',
      items: [
        'Use SitecoreClient for content fetching',
        'Cache API responses appropriately',
        'Handle content preview vs published content',
        'Use Text, RichText, Image components',
        'Access field values through jsonValue property',
        'Proper error handling with try/catch',
      ],
    },
    {
      category: 'Error Handling',
      items: [
        'Wrap async/await in try/catch blocks',
        'Throw Error objects, not strings',
        'Handle edge cases with guard clauses',
        'Provide meaningful error messages',
      ],
    },
    {
      category: 'Performance & Security',
      items: [
        'Use Next.js Image component for images',
        'Respect prefers-reduced-motion',
        'Never hardcode secrets/passwords',
        'Sanitize user inputs',
        'Avoid dangerouslySetInnerHTML',
        'Use HTTPS for Sitecore connections',
      ],
    },
  ];

  rules.forEach((rule) => {
    console.log(`\n📌 ${rule.category}`);
    console.log('-'.repeat(40));
    rule.items.forEach((item) => {
      console.log(`  • ${item}`);
    });
  });

  console.log('\n' + '='.repeat(60) + '\n');
}

main().catch(console.error);
