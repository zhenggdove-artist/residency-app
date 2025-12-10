export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  type: 'image' | 'pdf' | 'text';
}

export interface GeneratedProposal {
  title: string;
  analysisSummary: string;
  // instead of simple fields, we now get full HTML pages that mimic the form
  pagesHtml: string[]; 
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  PROCESSING = 'PROCESSING',
  EDITOR = 'EDITOR',
  EXPORT = 'EXPORT'
}

export interface AnalysisRequest {
  sourceFiles: UploadedFile[];
  targetFiles: UploadedFile[];
}