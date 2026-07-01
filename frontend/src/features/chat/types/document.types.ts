export interface DocumentSummary {
  document_id: string;
  filename: string;
  original_filename: string;
  chunks: number;
  pages: number;
  size_bytes: number;
  uploaded_at: string;
  conversation_id?: string | null;
  session_id?: string | null;
}

export interface DocumentListResponse {
  documents: DocumentSummary[];
}

export interface UploadResponse {
  message: string;
  document: DocumentSummary;
  chunks: number;
  session_id: string;
  conversation_type?: 'document';
}
