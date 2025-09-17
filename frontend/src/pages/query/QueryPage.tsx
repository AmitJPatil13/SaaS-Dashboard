import React, { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import {
  MagnifyingGlassIcon,
  SparklesIcon,
  DocumentTextIcon,
  ClockIcon,
  LightBulbIcon,
} from '@heroicons/react/24/outline'
import { queryContracts, getQuerySuggestions } from '../../services/queryService'
import { QueryRequest, QueryResponse } from '../../types/query'
import Button from '../../components/ui/Button'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import { highlightText, truncateText, formatSimilarityScore, getSimilarityColor } from '../../services/queryService'
import toast from 'react-hot-toast'

const QueryPage: React.FC = () => {
  const [queryResult, setQueryResult] = useState<QueryResponse | null>(null)
  const [selectedSuggestion, setSelectedSuggestion] = useState<string>('')

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<QueryRequest>({
    defaultValues: { limit: 10 }
  })

  const question = watch('question')

  const { data: suggestions, isLoading: suggestionsLoading } = useQuery({
    queryKey: ['query-suggestions'],
    queryFn: getQuerySuggestions,
  })

  const queryMutation = useMutation({
    mutationFn: queryContracts,
    onSuccess: (data) => {
      setQueryResult(data)
      toast.success('Query completed successfully!')
    },
    onError: (error: any) => {
      const message = error.response?.data?.detail || 'Query failed'
      toast.error(message)
    },
  })

  const onSubmit = (data: QueryRequest) => {
    if (!data.question.trim()) {
      toast.error('Please enter a question')
      return
    }
    queryMutation.mutate(data)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setValue('question', suggestion)
    setSelectedSuggestion(suggestion)
  }

  const clearResults = () => {
    setQueryResult(null)
    setValue('question', '')
    setSelectedSuggestion('')
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100 mb-4">
          <SparklesIcon className="h-6 w-6 text-primary-600" />
        </div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl">
          Query Your Contracts
        </h1>
        <p className="mt-2 text-sm text-gray-500 max-w-2xl mx-auto">
          Ask questions about your contracts in natural language. Our AI will search through 
          your documents and provide relevant answers with supporting evidence.
        </p>
      </div>

      {/* Query Form */}
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="card-body">
          <div className="space-y-4">
            {/* Question Input */}
            <div className="form-group">
              <label htmlFor="question" className="form-label">
                What would you like to know about your contracts?
              </label>
              <div className="relative">
                <textarea
                  {...register('question', {
                    required: 'Please enter a question',
                    minLength: {
                      value: 3,
                      message: 'Question must be at least 3 characters long'
                    }
                  })}
                  id="question"
                  rows={3}
                  className="form-input resize-none"
                  placeholder="e.g., What are the termination clauses in my contracts? Which contracts have liability limitations?"
                />
                <div className="absolute bottom-2 right-2">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
              </div>
              {errors.question && (
                <p className="form-error">{errors.question.message}</p>
              )}
            </div>

            {/* Advanced Options */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="form-group mb-0">
                  <label htmlFor="limit" className="form-label text-sm">
                    Results limit
                  </label>
                  <select
                    {...register('limit')}
                    id="limit"
                    className="form-input text-sm w-20"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3">
                {queryResult && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearResults}
                  >
                    Clear Results
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  loading={queryMutation.isPending}
                  icon={<MagnifyingGlassIcon className="w-4 h-4" />}
                >
                  Search Contracts
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Query Suggestions */}
      {!queryResult && suggestions && suggestions.suggestions.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <LightBulbIcon className="h-5 w-5 text-yellow-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                Suggested Questions
              </h3>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Try these questions to explore your contract portfolio
            </p>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {suggestions.suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`text-left p-3 rounded-lg border transition-colors ${
                    selectedSuggestion === suggestion
                      ? 'border-primary-300 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <p className="text-sm text-gray-900">{suggestion}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {queryMutation.isPending && (
        <div className="card">
          <div className="card-body text-center py-12">
            <LoadingSpinner size="large" className="mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Searching Your Contracts
            </h3>
            <p className="text-sm text-gray-500">
              Analyzing documents and generating insights...
            </p>
          </div>
        </div>
      )}

      {/* Query Results */}
      {queryResult && (
        <div className="space-y-6">
          {/* AI Answer */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <SparklesIcon className="h-5 w-5 text-primary-600 mr-2" />
                  <h3 className="text-lg font-medium text-gray-900">AI Answer</h3>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  {queryResult.processing_time.toFixed(2)}s
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg p-6 border border-primary-100">
                <p className="text-gray-900 leading-relaxed">
                  {queryResult.answer}
                </p>
              </div>
              <div className="mt-4 text-sm text-gray-500">
                <strong>Question:</strong> {queryResult.question}
              </div>
            </div>
          </div>

          {/* Supporting Evidence */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">
                Supporting Evidence
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {queryResult.total_chunks} relevant chunks found from your contracts
              </p>
            </div>
            <div className="card-body p-0">
              {queryResult.chunks.length === 0 ? (
                <div className="p-6 text-center">
                  <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    No relevant content found
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try rephrasing your question or upload more contracts.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {queryResult.chunks.map((chunk, index) => (
                    <div key={chunk.chunk_id} className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm font-medium text-primary-600">
                                {index + 1}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              {chunk.document_name || 'Contract Document'}
                            </h4>
                            {chunk.metadata?.page && (
                              <p className="text-xs text-gray-500">
                                Page {chunk.metadata.page}
                              </p>
                            )}
                          </div>
                        </div>
                        {chunk.similarity && (
                          <Badge
                            variant={
                              chunk.similarity >= 0.8 ? 'success' :
                              chunk.similarity >= 0.6 ? 'warning' : 'gray'
                            }
                          >
                            {formatSimilarityScore(chunk.similarity)} match
                          </Badge>
                        )}
                      </div>
                      
                      <div className="prose prose-sm max-w-none">
                        <p
                          className="text-gray-700 leading-relaxed"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(
                              truncateText(chunk.text_chunk, 300),
                              queryResult.question
                            )
                          }}
                        />
                      </div>

                      {chunk.metadata?.confidence && (
                        <div className="mt-3 text-xs text-gray-500">
                          Confidence: {(chunk.metadata.confidence * 100).toFixed(1)}%
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Help Section */}
      {!queryResult && (
        <div className="card">
          <div className="card-body">
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Query Tips
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Example Questions</h4>
                <ul className="space-y-1">
                  <li>• "What are the termination clauses?"</li>
                  <li>• "Which contracts have liability limits?"</li>
                  <li>• "Show me payment terms"</li>
                  <li>• "What are the renewal conditions?"</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Best Practices</h4>
                <ul className="space-y-1">
                  <li>• Be specific in your questions</li>
                  <li>• Use natural language</li>
                  <li>• Ask about contract clauses or terms</li>
                  <li>• Try different phrasings if needed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QueryPage
