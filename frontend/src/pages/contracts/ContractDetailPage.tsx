import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  EyeIcon,
  ChartBarIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import { getContract, getContractChunks } from '../../services/contractService'
import { formatDate, formatFileSize, isContractExpiringSoon, isContractExpired } from '../../services/contractService'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

const ContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [activeTab, setActiveTab] = useState<'overview' | 'clauses' | 'insights'>('overview')
  const [showEvidenceDrawer, setShowEvidenceDrawer] = useState(false)

  const { data: contract, isLoading: contractLoading, error: contractError } = useQuery({
    queryKey: ['contract', id],
    queryFn: () => getContract(id!),
    enabled: !!id,
  })

  const { data: chunksData, isLoading: chunksLoading } = useQuery({
    queryKey: ['contract-chunks', id],
    queryFn: () => getContractChunks(id!),
    enabled: !!id,
  })

  if (contractLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (contractError || !contract) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <DocumentTextIcon className="mx-auto h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Contract Not Found</h3>
        <p className="text-gray-500 mb-4">The contract you're looking for doesn't exist or has been removed.</p>
        <Link to="/contracts">
          <Button variant="primary">Back to Contracts</Button>
        </Link>
      </div>
    )
  }

  const chunks = chunksData?.chunks || []
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'success'
      case 'renewal due': return 'warning'
      case 'expired': return 'danger'
      default: return 'gray'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'success'
      case 'medium': return 'warning'
      case 'high': return 'danger'
      default: return 'gray'
    }
  }

  // Mock insights data
  const mockInsights = {
    risks: [
      {
        title: 'Liability Limitation',
        description: 'Contract includes liability caps that limit exposure to 12 months of fees.',
        severity: 'medium',
        confidence: 0.92
      },
      {
        title: 'Termination Notice',
        description: 'Either party may terminate with 90 days written notice.',
        severity: 'low',
        confidence: 0.88
      },
      {
        title: 'Auto-Renewal Clause',
        description: 'Contract automatically renews unless terminated with proper notice.',
        severity: 'medium',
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

  const mockClauses = [
    {
      title: 'Termination',
      text: 'Either party may terminate this Agreement with ninety (90) days written notice to the other party.',
      confidence: 0.92,
      page: 2
    },
    {
      title: 'Liability',
      text: 'The total liability of either party shall not exceed the amount of fees paid in the twelve (12) months preceding the claim.',
      confidence: 0.89,
      page: 5
    },
    {
      title: 'Payment Terms',
      text: 'Payment is due within thirty (30) days of invoice date. Late payments may incur a 1.5% monthly fee.',
      confidence: 0.95,
      page: 3
    },
    {
      title: 'Confidentiality',
      text: 'Both parties agree to maintain the confidentiality of all proprietary information shared during the course of this agreement.',
      confidence: 0.87,
      page: 4
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/contracts">
            <Button variant="outline" icon={<ArrowLeftIcon className="w-4 h-4" />}>
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {contract.contract_name || contract.filename}
            </h1>
            <p className="text-sm text-gray-500">
              Uploaded {formatDate(contract.uploaded_on)} • {formatFileSize(contract.file_size || 0)}
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" icon={<MagnifyingGlassIcon className="w-4 h-4" />}>
            Query This Contract
          </Button>
          <Button variant="outline" icon={<EyeIcon className="w-4 h-4" />}>
            View Document
          </Button>
        </div>
      </div>

      {/* Contract Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="card">
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Status */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <CheckCircleIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <Badge variant={getStatusColor(contract.status)}>
                      {contract.status}
                    </Badge>
                  </div>
                </div>

                {/* Risk Score */}
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Risk Score</p>
                    <Badge variant={getRiskColor(contract.risk_score)}>
                      {contract.risk_score}
                    </Badge>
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
                      {contract.expiry_date ? formatDate(contract.expiry_date) : 'Not specified'}
                    </p>
                    {contract.expiry_date && isContractExpired(contract.expiry_date) && (
                      <p className="text-xs text-red-600 font-medium">Expired</p>
                    )}
                    {contract.expiry_date && !isContractExpired(contract.expiry_date) && 
                     isContractExpiringSoon(contract.expiry_date) && (
                      <p className="text-xs text-yellow-600 font-medium">Expires soon</p>
                    )}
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
                      {contract.parties && contract.parties.length > 0 
                        ? `${contract.parties.length} parties`
                        : 'Not specified'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Parties List */}
              {contract.parties && contract.parties.length > 0 && (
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
              )}
            </div>
          </div>
        </div>

        {/* Processing Status */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Processing Status</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Document Upload</span>
                <CheckCircleIcon className="h-5 w-5 text-success-500" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Text Extraction</span>
                {contract.processing_status === 'completed' ? (
                  <CheckCircleIcon className="h-5 w-5 text-success-500" />
                ) : (
                  <div className="h-5 w-5 spinner" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">AI Analysis</span>
                {contract.processing_status === 'completed' ? (
                  <CheckCircleIcon className="h-5 w-5 text-success-500" />
                ) : (
                  <div className="h-5 w-5 spinner" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Vector Indexing</span>
                {contract.processing_status === 'completed' ? (
                  <CheckCircleIcon className="h-5 w-5 text-success-500" />
                ) : (
                  <div className="h-5 w-5 spinner" />
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                <strong>{contract.chunk_count}</strong> chunks processed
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
                  ? 'border-primary-500 text-primary-600'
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
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Document Summary</h3>
              </div>
              <div className="card-body">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">File Information</h4>
                    <div className="mt-2 text-sm text-gray-600 space-y-1">
                      <p><strong>Filename:</strong> {contract.filename}</p>
                      <p><strong>Size:</strong> {formatFileSize(contract.file_size || 0)}</p>
                      <p><strong>Chunks:</strong> {contract.chunk_count}</p>
                    </div>
                  </div>
                  {contract.parties && contract.parties.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Parties</h4>
                      <div className="mt-2 space-y-1">
                        {contract.parties.map((party, index) => (
                          <p key={index} className="text-sm text-gray-600">• {party}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Quick Stats</h3>
              </div>
              <div className="card-body">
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
                      {contract.expiry_date ? 
                        (isContractExpired(contract.expiry_date) ? '❌' : '✅') : '❓'}
                    </p>
                    <p className="text-sm text-gray-500">Status</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">
                      {contract.parties?.length || 0}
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
            {mockClauses.map((clause, index) => (
              <div key={index} className="card">
                <div className="card-body">
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="text-lg font-medium text-gray-900">{clause.title}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant="info">Page {clause.page}</Badge>
                      <Badge variant="success">
                        {(clause.confidence * 100).toFixed(0)}% confidence
                      </Badge>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{clause.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risks */}
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Identified Risks</h3>
              </div>
              <div className="card-body p-0">
                <div className="divide-y divide-gray-200">
                  {mockInsights.risks.map((risk, index) => (
                    <div key={index} className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-900">{risk.title}</h4>
                        <Badge variant={
                          risk.severity === 'high' ? 'danger' :
                          risk.severity === 'medium' ? 'warning' : 'success'
                        }>
                          {risk.severity}
                        </Badge>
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
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Recommendations</h3>
              </div>
              <div className="card-body">
                <div className="space-y-3">
                  {mockInsights.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-primary-600">{index + 1}</span>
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

export default ContractDetailPage
