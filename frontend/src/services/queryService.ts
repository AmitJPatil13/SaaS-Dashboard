import { apiRequest } from './api'
import {
  QueryRequest,
  QueryResponse,
  SimilarChunksResponse,
  QuerySuggestionsResponse,
  QueryAnalytics,
} from '../types/query'

export const queryContracts = async (request: QueryRequest): Promise<QueryResponse> => {
  return apiRequest.post<QueryResponse>('/query', request)
}

export const findSimilarChunks = async (request: QueryRequest): Promise<SimilarChunksResponse> => {
  return apiRequest.post<SimilarChunksResponse>('/query/similar', request)
}

export const getQuerySuggestions = async (): Promise<QuerySuggestionsResponse> => {
  return apiRequest.get<QuerySuggestionsResponse>('/query/suggestions')
}

export const getQueryAnalytics = async (): Promise<QueryAnalytics> => {
  return apiRequest.get<QueryAnalytics>('/query/analytics')
}

// Helper functions for query processing
export const highlightText = (text: string, query: string): string => {
  if (!query.trim()) return text

  const words = query.trim().split(/\s+/)
  let highlightedText = text

  words.forEach(word => {
    const regex = new RegExp(`(${word})`, 'gi')
    highlightedText = highlightedText.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>')
  })

  return highlightedText
}

export const truncateText = (text: string, maxLength: number = 200): string => {
  if (text.length <= maxLength) return text
  
  const truncated = text.substring(0, maxLength)
  const lastSpaceIndex = truncated.lastIndexOf(' ')
  
  return lastSpaceIndex > 0 
    ? truncated.substring(0, lastSpaceIndex) + '...'
    : truncated + '...'
}

export const formatSimilarityScore = (similarity: number): string => {
  return `${(similarity * 100).toFixed(1)}%`
}

export const getSimilarityColor = (similarity: number): string => {
  if (similarity >= 0.8) return 'text-success-600'
  if (similarity >= 0.6) return 'text-warning-600'
  return 'text-gray-600'
}

export const categorizeQuery = (query: string): string => {
  const lowerQuery = query.toLowerCase()
  
  if (lowerQuery.includes('termination') || lowerQuery.includes('terminate')) {
    return 'termination'
  }
  if (lowerQuery.includes('liability') || lowerQuery.includes('liable')) {
    return 'liability'
  }
  if (lowerQuery.includes('payment') || lowerQuery.includes('pay')) {
    return 'payment'
  }
  if (lowerQuery.includes('confidential') || lowerQuery.includes('nda')) {
    return 'confidentiality'
  }
  if (lowerQuery.includes('expir') || lowerQuery.includes('renewal')) {
    return 'expiration'
  }
  if (lowerQuery.includes('risk') || lowerQuery.includes('compliance')) {
    return 'risk'
  }
  
  return 'general'
}

export const getQueryIcon = (category: string): string => {
  switch (category) {
    case 'termination':
      return '⚠️'
    case 'liability':
      return '🛡️'
    case 'payment':
      return '💰'
    case 'confidentiality':
      return '🔒'
    case 'expiration':
      return '📅'
    case 'risk':
      return '⚡'
    default:
      return '🔍'
  }
}
