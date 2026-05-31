export interface DocumentSummary {
  document_id: string;
  filename: string;
  original_filename: string;
  chunks: number;
  pages: number;
  size_bytes: number;
  uploaded_at: string;
}

export interface DocumentListResponse {
  documents: DocumentSummary[];
}

export interface UploadResponse {
  message: string;
  document: DocumentSummary;
  chunks: number;
}

