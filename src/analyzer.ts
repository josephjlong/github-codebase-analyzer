import fs from 'fs';
import path from 'path';
import { simpleGit } from 'simple-git';
import { AnalysisResult, Violation } from './types.js';
import { DynamicRuleParser } from './dynamicRuleParser.js';

export class RepositoryAnalyzer {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(process.cwd(), '.analyzer-temp');
  }

  /**
   * Clone or update a GitHub repository
   */
  async cloneRepository(repoUrl: string, subdirectoryPath?: string): Promise<string> {
    const repoName = repoUrl.split('/').pop()?.replace('.git', '') || 'repo';
    const repoPath = path.join(this.tempDir, repoName);

    // Create temp directory if it doesn't exist
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }

    // Clone if doesn't exist
    if (!fs.existsSync(repoPath)) {
      console.log(`Cloning repository from ${repoUrl}...`);
      const git = simpleGit();
      
      // Configure git to support long paths on Windows
      // This is critical for Windows systems - without this, paths >260 chars fail
      try {
        await git.addConfig('core.longpaths', 'true', false, 'global');
      } catch {
        // Ignore if global config fails
      }
      
      // Clone with shallow history (only latest commit) to improve performance
      // and reduce the chance of long path issues
      await git.clone(repoUrl, repoPath, ['--depth=1']).catch(async (error) => {
        // If clone fails with long path error, try setting config and retry
        if (error.message && error.message.includes('Filename too long')) {
          console.log('Retrying clone with long path support...');
          const gitInRepo = simpleGit(repoPath);
          await gitInRepo.addConfig('core.longpaths', 'true');
          const retryGit = simpleGit();
          await retryGit.clone(repoUrl, repoPath, ['--depth=1']);
        } else {
          throw error;
        }
      });
      
      // Set long paths config in the cloned repo as well
      try {
        const gitInRepo = simpleGit(repoPath);
        await gitInRepo.addConfig('core.longpaths', 'true');
      } catch {
        // Ignore if it fails
      }
    } else {
      console.log(`Repository already exists at ${repoPath}, pulling latest...`);
      const git = simpleGit(repoPath);
      try {
        await git.addConfig('core.longpaths', 'true');
        await git.pull(['--depth=1']);
      } catch {
        // Pull might fail, just continue
      }
    }

    return repoPath;
  }

  /**
   * Get all relevant files from repository
   */
  private getAllFiles(
    dir: string,
    fileList: string[] = [],
    basePath = ''
  ): string[] {
    const files = fs.readdirSync(dir);

    files.forEach((file) => {
      const filePath = path.join(dir, file);
      const relativePath = path.join(basePath, file);

      // Skip node_modules, .git, dist, build, etc.
      if (
        file.startsWith('.') ||
        file === 'node_modules' ||
        file === 'dist' ||
        file === 'build' ||
        file === '.next' ||
        file === 'out'
      ) {
        return;
      }

      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        this.getAllFiles(filePath, fileList, relativePath);
      } else if (
        /\.(ts|tsx|js|jsx|json|md|yaml|yml)$/.test(file)
      ) {
        fileList.push(relativePath);
      }
    });

    return fileList;
  }

  /**
   * Parse subdirectory path from GitHub URL format: /tree/branch/path
   */
  private parseSubdirectoryPath(repoUrl: string): { baseUrl: string; subdirectory?: string } {
    // Match pattern: /tree/[branch-name]/[path...]
    const match = repoUrl.match(/\/tree\/[^\\/]+(\/.*)/);
    if (match && match[1]) {
      const subdirectory = match[1].substring(1); // Remove leading slash
      const baseUrl = repoUrl.split('/tree/')[0];
      return { baseUrl, subdirectory };
    }
    return { baseUrl: repoUrl };
  }

  /**
   * Analyze a repository
   */
  async analyzeRepository(repoUrl: string, subdirectoryPath?: string): Promise<AnalysisResult> {
    // Parse subdirectory from URL if not explicitly provided
    const { baseUrl, subdirectory: urlSubdirectory } = this.parseSubdirectoryPath(repoUrl);
    const effectiveSubdirectory = subdirectoryPath || urlSubdirectory;
    
    // Pass subdirectory to clone for sparse checkout optimization
    const repoPath = await this.cloneRepository(baseUrl, effectiveSubdirectory);
    const repoName = baseUrl.split('/').pop()?.replace('.git', '') || 'repo';

    const analysisPath = effectiveSubdirectory
      ? path.join(repoPath, effectiveSubdirectory)
      : repoPath;

    // Verify the subdirectory exists if specified
    if (effectiveSubdirectory && !fs.existsSync(analysisPath)) {
      // List available directories for error message
      const items = fs.readdirSync(repoPath)
        .filter(f => {
          const fullPath = path.join(repoPath, f);
          return !f.startsWith('.') && fs.statSync(fullPath).isDirectory();
        })
        .sort();
      const dirList = items.length > 0 
        ? items.map(d => `  - ${d}`).join('\n')
        : '  (no subdirectories found)';
      
      throw new Error(
        `Subdirectory "${effectiveSubdirectory}" not found in repository.\n\n` +
        `Available top-level directories in ${repoName}:\n${dirList}\n\n` +
        `Repository: ${baseUrl}`
      );
    }

    console.log(`\nAnalyzing repository: ${repoName}`);
    if (effectiveSubdirectory) {
      console.log(`Subdirectory: ${effectiveSubdirectory}`);
    }

    // Get all relevant files from the analysis path
    const allFiles = this.getAllFiles(analysisPath);
    
    // Map file paths relative to analysis directory
    const displayFiles = effectiveSubdirectory
      ? allFiles.map(f => path.join(effectiveSubdirectory, f))
      : allFiles;

    console.log(`Found ${allFiles.length} relevant files to analyze`);

    const violations: Violation[] = [];

    // Initialize rule parser
    DynamicRuleParser.initialize();

    // Analyze each file
    allFiles.forEach((file, index) => {
      process.stdout.write(
        `\rAnalyzing files... ${index + 1}/${allFiles.length}`
      );

      const filePath = path.join(analysisPath, file);
      const displayPath = effectiveSubdirectory
        ? path.join(effectiveSubdirectory, file)
        : file;

      try {
        const content = fs.readFileSync(filePath, 'utf-8');

        // Run all dynamic rules
        violations.push(...DynamicRuleParser.checkContent(content, displayPath, displayFiles));
      } catch (error) {
        // Skip files that can't be read
      }
    });

    console.log(`\n\nAnalysis complete!\n`);

    // Deduplicate violations - keep highest severity for each rule per file
    const deduplicatedViolations = this.deduplicateViolations(violations);

    // Calculate summary
    const summary = {
      errors: deduplicatedViolations.filter((v) => v.severity === 'error').length,
      warnings: deduplicatedViolations.filter((v) => v.severity === 'warning').length,
      info: deduplicatedViolations.filter((v) => v.severity === 'info').length,
    };

    return {
      repositoryUrl: repoUrl,
      repositoryName: repoName,
      subdirectoryPath: effectiveSubdirectory,
      analyzedAt: new Date().toISOString(),
      totalFilesAnalyzed: allFiles.length,
      violations: deduplicatedViolations,
      summary,
    };
  }

  /**
   * Deduplicate violations - keep only the highest severity for each rule per file
   * Severity order: error > warning > info
   */
  private deduplicateViolations(violations: Violation[]): Violation[] {
    const severityOrder: { [key: string]: number } = {
      'error': 3,
      'warning': 2,
      'info': 1,
    };

    // Group by file and rule ID
    const grouped: { [key: string]: Violation[] } = {};
    violations.forEach((v) => {
      const key = `${v.file}||${v.rule}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(v);
    });

    // Keep only highest severity for each group
    const deduped: Violation[] = [];
    Object.values(grouped).forEach((group) => {
      // Sort by severity (highest first)
      const sorted = group.sort((a, b) => {
        return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
      });
      // Keep only the first (highest severity)
      deduped.push(sorted[0]);
    });

    return deduped;
  }

  /**
   * Clean up temporary files
   */
  cleanup(): void {
    if (fs.existsSync(this.tempDir)) {
      fs.rmSync(this.tempDir, { recursive: true, force: true });
    }
  }
}
