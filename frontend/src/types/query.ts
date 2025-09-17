export interface QueryRequest {
  question: string
  limit?: number
}

export interface ChunkResponse {
  chunk_id: string
  text_chunk: string
  metadata: Record<string, any> | null
  similarity?: number
  document_name?: string
}

export interface QueryResponse {
  question: string
  answer: string
  chunks: ChunkResponse[]
  total_chunks: number
  processing_time: number
}

export interface SimilarChunk {
  chunk_id: string
  doc_id: string
  text_chunk: string
  chunk_index: number
  metadata: Record<string, any> | null
  similarity: number
  contract_name: string | null
  filename: string
}

export interface SimilarChunksResponse {
  query: string
  similar_chunks: SimilarChunk[]
  total_found: number
}

export interface QuerySuggestionsResponse {
  suggestions: string[]
  total_contracts?: number
}

export interface QueryAnalytics {
  total_contracts: number
  total_chunks: number
  status_distribution: Record<string, number>
  risk_distribution: Record<string, number>
  recent_contracts: Array<{
    doc_id: string
    contract_name: string | null
    uploaded_on: string
    status: string
    risk_score: string
  }>
  searchable_content: boolean
}
