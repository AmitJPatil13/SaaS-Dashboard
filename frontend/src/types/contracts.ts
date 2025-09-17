export interface Contract {
  doc_id: string
  contract_name: string | null
  parties: string[] | null
  expiry_date: string | null
  status: string
  risk_score: string
  filename: string
  file_size: number | null
  uploaded_on: string
  processing_status: string
  chunk_count: number
}

export interface ContractListResponse {
  documents: Contract[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface ContractFilters {
  status?: string
  risk_score?: string
  search?: string
  start_date?: string
  end_date?: string
}

export interface UploadResponse {
  doc_id: string
  filename: string
  file_size: number
  processing_status: string
  message: string
}

export interface ContractChunk {
  chunk_id: string
  text_chunk: string
  chunk_index: number
  metadata: Record<string, any> | null
}

export interface ContractChunksResponse {
  doc_id: string
  contract_name: string | null
  chunks: ContractChunk[]
  total_chunks: number
}

export interface ContractUpdate {
  contract_name?: string
  parties?: string[]
  expiry_date?: string
  status?: string
  risk_score?: string
}
