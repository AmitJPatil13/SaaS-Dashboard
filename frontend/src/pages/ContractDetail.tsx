import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  EyeIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline'

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>()
  const [activeTab, setActiveTab] = useState<'overview' | 'clauses' | 'insights'>('overview')

  // Mock contract data
  const contract = {
    doc_id: id,
    contract_name: 'Master Service Agreement',
    filename: 'msa_acme_2024.pdf',
    parties: ['Acme Corp', 'Tech Solutions Inc'],
    status: 'Active',
    risk_score: 'Medium',
    expiry_date: '2024-12-31',
    uploaded_on: '2024-01-15',
    file_size: 2048576,
    chunk_count: 45,
    processing_status: 'completed'
  }

  // Mock clauses data
  const clauses = [
    {
      title: 'Termination',
      text: 'Either party may terminate this Agreement with ninety (90) days written notice to the other party.',
      confidence: 0.92,
      page: 2,
      section: 'Section 8'
    },
    {
      title: 'Liability',
      text: 'The total liability of either party shall not exceed the amount of fees paid in the twelve (12) months preceding the claim.',
      confidence: 0.89,
      page: 5,
      section: 'Section 12'
    },
    {
      title: 'Payment Terms',
      text: 'Payment is due within thirty (30) days of invoice date. Late payments may incur a 1.5% monthly fee.',
      confidence: 0.95,
      page: 3,
      section: 'Section 4'
    },
    {
      title: 'Confidentiality',
      text: 'Both parties agree to maintain the confidentiality of all proprietary information shared during the course of this agreement.',
      confidence: 0.87,
      page: 4,
      section: 'Section 6'
    }
  ]

  // Mock insights data
  const insights = {
    risks: [
      {
        title: 'Liability Limitation',
        description: 'Contract includes liability caps that limit exposure to 12 months of fees.',
        severity: 'medium' as const,
        confidence: 0.92
      },
      {
        title: 'Termination Notice',
        description: 'Either party may terminate with 90 days written notice.',
        severity: 'low' as const,
        confidence: 0.88
      },
      {
        title: 'Auto-Renewal Clause',
        description: 'Contract automatically renews unless terminated with proper notice.',
        severity: 'medium' as const,
        confidence: 0.85
      }
    ],
    recommendations: [
      'Review termination notice requirements before contract expiry',
      'Consider negotiating shorter liability limitation periods',
      'Set calendar reminders for renewal decision dates',
      'Ensure compliance with payment terms to avoid penalties'
    ]
  }

  const formatFileSize = (bytes: number) => {
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'renewal due': return 'bg-yellow-100 text-yellow-800'
      case 'expired': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'high': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/contracts"
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <ArrowLeftIcon className="-ml-1 mr-2 h-4 w-4" />
            Back
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {contract.contract_name}
            </h1>
            <p className="text-sm text-gray-500">
              {contract.filename} • Uploaded {formatDate(contract.uploaded_on)}
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <EyeIcon className="-ml-1 mr-2 h-4 w-4" />
            View Document
          </button>
        </div>
      </div>

      {/* Contract Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Status */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <CheckCircleIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(contract.status)}`}>
                      {contract.status}
                    </span>
                  </div>
                </div>

                {/* Risk Score */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Risk Score</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(contract.risk_score)}`}>
                      {contract.risk_score}
                    </span>
                  </div>
                </div>

                {/* Expiry Date */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <CalendarIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Expiry Date</p>
                    <p className="text-sm text-gray-900">
                      {formatDate(contract.expiry_date)}
                    </p>
                  </div>
                </div>

                {/* Parties */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <UserGroupIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Parties</p>
                    <p className="text-sm text-gray-900">
                      {contract.parties.length} parties
                    </p>
                  </div>
                </div>
              </div>

              {/* Parties List */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Contracting Parties</h4>
                <div className="flex flex-wrap gap-2">
                  {contract.parties.map((party, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-800"
                    >
                      {party}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Processing Status */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Processing Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Document Upload</span>
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Text Extraction</span>
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">AI Analysis</span>
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Vector Indexing</span>
                <CheckCircleIcon className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                <strong>{contract.chunk_count}</strong> chunks processed
              </p>
              <p className="text-sm text-gray-500">
                <strong>{formatFileSize(contract.file_size)}</strong> file size
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: DocumentTextIcon },
            { id: 'clauses', name: 'Key Clauses', icon: EyeIcon },
            { id: 'insights', name: 'AI Insights', icon: ChartBarIcon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Document Summary */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Document Summary</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">File Information</h4>
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      <p><strong>Filename:</strong> {contract.filename}</p>
                      <p><strong>Size:</strong> {formatFileSize(contract.file_size)}</p>
                      <p><strong>Chunks:</strong> {contract.chunk_count}</p>
                      <p><strong>Status:</strong> {contract.processing_status}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">Contract Details</h4>
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      <p><strong>Contract Name:</strong> {contract.contract_name}</p>
                      <p><strong>Uploaded:</strong> {formatDate(contract.uploaded_on)}</p>
                      <p><strong>Expires:</strong> {formatDate(contract.expiry_date)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">{contract.chunk_count}</p>
                    <p className="text-sm text-gray-500">Text Chunks</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">
                      {contract.risk_score === 'High' ? '🔴' : 
                       contract.risk_score === 'Medium' ? '🟡' : '🟢'}
                    </p>
                    <p className="text-sm text-gray-500">Risk Level</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">
                      {contract.status === 'Active' ? '✅' : '❌'}
                    </p>
                    <p className="text-sm text-gray-500">Status</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">
                      {contract.parties.length}
                    </p>
                    <p className="text-sm text-gray-500">Parties</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'clauses' && (
          <div className="space-y-4">
            {clauses.map((clause, index) => (
              <div key={index} className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="text-lg font-medium text-gray-900">{clause.title}</h4>
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {clause.section}
                      </span>
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        {(clause.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed mb-2">{clause.text}</p>
                  <p className="text-xs text-gray-500">Page {clause.page}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risks */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Identified Risks</h3>
                <div className="space-y-4">
                  {insights.risks.map((risk, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-900">{risk.title}</h4>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(risk.severity)}`}>
                          {risk.severity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{risk.description}</p>
                      <p className="text-xs text-gray-500">
                        Confidence: {(risk.confidence * 100).toFixed(0)}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recommendations</h3>
                <div className="space-y-3">
                  {insights.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <p className="text-sm text-gray-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
