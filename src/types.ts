export interface Violation {
  file: string;
  line?: number;
  rule: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  suggestion?: string;
}

export interface AnalysisResult {
  repositoryUrl: string;
  repositoryName: string;
  subdirectoryPath?: string;
  analyzedAt: string;
  totalFilesAnalyzed: number;
  violations: Violation[];
  summary: {
    errors: number;
    warnings: number;
    info: number;
  };
}

export interface Rule {
  id: string;
  category: string;
  description: string;
  checker: (fileContent: string, filePath: string) => Violation[];
}
