import fs from 'fs';
import path from 'path';
import { program } from 'commander';
import { RepositoryAnalyzer } from './analyzer.js';
import { ReportGenerator } from './reportGenerator.js';
import { DynamicRuleParser } from './dynamicRuleParser.js';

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
  console.log('CODING STANDARDS - DYNAMICALLY LOADED FROM MARKDOWN');
  console.log('='.repeat(60));
  console.log('');

  // Initialize and display rules from markdown files
  const rulesDisplay = DynamicRuleParser.displayRules();
  console.log(rulesDisplay);
}

main().catch(console.error);
