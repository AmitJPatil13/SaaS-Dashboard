import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { MagnifyingGlassIcon, SparklesIcon, LightBulbIcon, ClockIcon } from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'
import axios from 'axios'

interface QueryForm {
  question: string
  limit: number
}

interface QueryResult {
  question: string
  answer: string
  chunks: Array<{
    chunk_id: string
    text_chunk: string
    document_name: string
    similarity: number
    metadata?: any
  }>
  processing_time: number
}

export default function Query() {
  const [result, setResult] = useState<QueryResult | null>(null)
  const [loading, setLoading] = useState(false)
  
  const { register, handleSubmit, setValue, watch } = useForm<QueryForm>({
    defaultValues: { limit: 10 }
  })

  const question = watch('question')

  const sampleQuestions = [
    "What are the termination clauses in my contracts?",
    "Which contracts have liability limitations?",
    "Show me payment terms and conditions",
    "What are the renewal requirements?",
    "Find contracts expiring in the next 6 months",
    "Which agreements have confidentiality clauses?"
  ]

  const onSubmit = async (data: QueryForm) => {
    if (!data.question.trim()) {
      toast.error('Please enter a question')
      return
    }

    setLoading(true)
    try {
      // Try to query the backend
      const response = await axios.post('http://localhost:8000/query', data)
      setResult(response.data)
      toast.success('Query completed successfully!')
    } catch (error) {
      // Demo mode - simulate AI response
      const mockResult: QueryResult = {
        question: data.question,
        answer: `Based on your contract portfolio, here's what I found regarding "${data.question}": This is a simulated AI response for demonstration purposes. In a real implementation, this would analyze your contracts using vector similarity search and provide specific insights from your documents. The system would identify relevant clauses, extract key information, and provide citations to the source documents.`,
        chunks: [
          {
            chunk_id: '1',
            text_chunk: 'Either party may terminate this Agreement with ninety (90) days written notice to the other party. Upon termination, all rights and obligations shall cease except for those that by their nature should survive.',
            document_name: 'Master Service Agreement',
            similarity: 0.92,
            metadata: { page: 5, section: 'Termination' }
          },
          {
            chunk_id: '2', 
            text_chunk: 'The total liability of either party shall not exceed the amount of fees paid in the twelve (12) months preceding the claim. This limitation applies to all claims whether in contract, tort, or otherwise.',
            document_name: 'Software License Agreement',
            similarity: 0.87,
            metadata: { page: 3, section: 'Liability' }
          },
          {
            chunk_id: '3',
            text_chunk: 'Payment is due within thirty (30) days of invoice date. Late payments may incur a monthly service charge of one and one-half percent (1.5%) of the outstanding amount.',
            document_name: 'Vendor Agreement',
            similarity: 0.84,
            metadata: { page: 2, section: 'Payment Terms' }
          }
        ],
        processing_time: 1.2
      }
      
      // Simulate processing delay
      setTimeout(() => {
        setResult(mockResult)
        toast.success('Query completed successfully!')
        setLoading(false)
      }, 1500)
      return
    }
    setLoading(false)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setValue('question', suggestion)
  }

  const clearResults = () => {
    setResult(null)
    setValue('question', '')
  }

  const highlightText = (text: string, query: string) => {
    if (!query) return text
    const words = query.toLowerCase().split(' ')
    let highlighted = text
    
    words.forEach(word => {
      if (word.length > 2) {
        const regex = new RegExp(`(${word})`, 'gi')
        highlighted = highlighted.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>')
      }
    })
    
    return highlighted
  }

  const getSimilarityColor = (similarity: number) => {
    if (similarity >= 0.9) return 'text-green-600'
    if (similarity >= 0.8) return 'text-yellow-600'
    return 'text-gray-600'
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100 mb-4">
          <SparklesIcon className="h-6 w-6 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Query Your Contracts
        </h1>
        <p className="mt-2 text-sm text-gray-500 max-w-2xl mx-auto">
          Ask questions about your contracts in natural language. Our AI will search through 
          your documents and provide relevant answers with supporting evidence.
        </p>
      </div>

      {/* Query Form */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What would you like to know about your contracts?
              </label>
              <div className="relative">
                <textarea
                  {...register('question', { required: true })}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="e.g., What are the termination clauses in my contracts? Which contracts have liability limitations?"
                />
                <div className="absolute bottom-2 right-2">
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div>
                  <label className="block text-sm text-gray-700">Results limit</label>
                  <select
                    {...register('limit')}
                    className="mt-1 block px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3">
                {result && (
                  <button
                    type="button"
                    onClick={clearResults}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Clear Results
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading || !question?.trim()}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin -ml-1 mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <MagnifyingGlassIcon className="-ml-1 mr-2 h-4 w-4" />
                      Search Contracts
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Sample Questions */}
      {!result && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
            <div className="flex items-center mb-4">
              <LightBulbIcon className="h-5 w-5 text-yellow-500 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">
                Suggested Questions
              </h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Try these questions to explore your contract portfolio
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sampleQuestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                >
                  <p className="text-sm text-gray-900">{suggestion}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-12 text-center">
            <div className="animate-spin mx-auto h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mb-4" />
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
      {result && (
        <div className="space-y-6">
          {/* AI Answer */}
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <SparklesIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <h3 className="text-lg font-medium text-gray-900">AI Answer</h3>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  {result.processing_time.toFixed(2)}s
                </div>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
                <p className="text-gray-900 leading-relaxed">
                  {result.answer}
                </p>
              </div>
              <div className="mt-4 text-sm text-gray-500">
                <strong>Question:</strong> {result.question}
              </div>
            </div>
          </div>

          {/* Supporting Evidence */}
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Supporting Evidence
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {result.chunks.length} relevant chunks found from your contracts
              </p>
              
              {result.chunks.length === 0 ? (
                <div className="text-center py-8">
                  <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">
                    No relevant content found
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try rephrasing your question or upload more contracts.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {result.chunks.map((chunk, index) => (
                    <div key={chunk.chunk_id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">
                                {index + 1}
                              </span>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">
                              {chunk.document_name}
                            </h4>
                            {chunk.metadata?.page && (
                              <p className="text-xs text-gray-500">
                                Page {chunk.metadata.page} • {chunk.metadata.section}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 ${getSimilarityColor(chunk.similarity)}`}>
                          {(chunk.similarity * 100).toFixed(1)}% match
                        </span>
                      </div>
                      
                      <div className="prose prose-sm max-w-none">
                        <p
                          className="text-gray-700 leading-relaxed"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(chunk.text_chunk, result.question)
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Help Section */}
      {!result && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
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
