import React from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  ChartBarIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import { getContracts } from '../../services/contractService'
import { getQueryAnalytics } from '../../services/queryService'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Link } from 'react-router-dom'
import { formatDate, isContractExpiringSoon, isContractExpired } from '../../services/contractService'

const DashboardPage: React.FC = () => {
  const { data: contractsData, isLoading: contractsLoading } = useQuery({
    queryKey: ['contracts', 1, 5],
    queryFn: () => getContracts(1, 5),
  })

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['query-analytics'],
    queryFn: getQueryAnalytics,
  })

  const contracts = contractsData?.documents || []
  const totalContracts = contractsData?.total || 0

  // Calculate dashboard metrics
  const activeContracts = contracts.filter(c => c.status === 'Active').length
  const expiringSoon = contracts.filter(c => 
    c.expiry_date && isContractExpiringSoon(c.expiry_date)
  ).length
  const expired = contracts.filter(c => 
    c.expiry_date && isContractExpired(c.expiry_date)
  ).length
  const highRisk = contracts.filter(c => c.risk_score === 'High').length

  const stats = [
    {
      name: 'Total Contracts',
      value: totalContracts,
      icon: DocumentTextIcon,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      name: 'Active Contracts',
      value: activeContracts,
      icon: CheckCircleIcon,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
    },
    {
      name: 'Expiring Soon',
      value: expiringSoon,
      icon: ClockIcon,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100',
    },
    {
      name: 'High Risk',
      value: highRisk,
      icon: ExclamationTriangleIcon,
      color: 'text-danger-600',
      bgColor: 'bg-danger-100',
    },
  ]

  if (contractsLoading || analyticsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your contract portfolio and key metrics
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0 space-x-3">
          <Link to="/upload">
            <Button variant="outline" icon={<DocumentTextIcon className="w-4 h-4" />}>
              Upload Contract
            </Button>
          </Link>
          <Link to="/query">
            <Button variant="primary" icon={<MagnifyingGlassIcon className="w-4 h-4" />}>
              Query Contracts
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="card-body">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-semibold text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Contracts */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Recent Contracts</h3>
              <Link to="/contracts" className="text-sm text-primary-600 hover:text-primary-500">
                View all
              </Link>
            </div>
          </div>
          <div className="card-body p-0">
            {contracts.length === 0 ? (
              <div className="p-6 text-center">
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No contracts</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by uploading your first contract.
                </p>
                <div className="mt-6">
                  <Link to="/upload">
                    <Button variant="primary">Upload Contract</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {contracts.map((contract) => (
                  <div key={contract.doc_id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/contracts/${contract.doc_id}`}
                          className="text-sm font-medium text-gray-900 hover:text-primary-600"
                        >
                          {contract.contract_name || contract.filename}
                        </Link>
                        <div className="mt-1 flex items-center space-x-2">
                          <Badge
                            variant={
                              contract.status === 'Active' ? 'success' :
                              contract.status === 'Renewal Due' ? 'warning' : 'danger'
                            }
                          >
                            {contract.status}
                          </Badge>
                          <Badge
                            variant={
                              contract.risk_score === 'Low' ? 'success' :
                              contract.risk_score === 'Medium' ? 'warning' : 'danger'
                            }
                          >
                            {contract.risk_score} Risk
                          </Badge>
                        </div>
                        {contract.parties && contract.parties.length > 0 && (
                          <p className="mt-1 text-xs text-gray-500">
                            Parties: {contract.parties.join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 flex-shrink-0 text-right">
                        <p className="text-xs text-gray-500">
                          {formatDate(contract.uploaded_on)}
                        </p>
                        {contract.expiry_date && (
                          <p className="text-xs text-gray-500">
                            Expires: {formatDate(contract.expiry_date)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Analytics */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 gap-4">
                <Link
                  to="/upload"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <DocumentTextIcon className="w-6 h-6 text-primary-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Upload Contract</p>
                    <p className="text-xs text-gray-500">Add new contracts to your portfolio</p>
                  </div>
                </Link>
                <Link
                  to="/query"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <MagnifyingGlassIcon className="w-6 h-6 text-primary-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Query Contracts</p>
                    <p className="text-xs text-gray-500">Ask questions about your contracts</p>
                  </div>
                </Link>
                <Link
                  to="/insights"
                  className="flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <ChartBarIcon className="w-6 h-6 text-primary-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">View Insights</p>
                    <p className="text-xs text-gray-500">AI-powered contract analysis</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Analytics Summary */}
          {analytics && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Analytics Summary</h3>
              </div>
              <div className="card-body">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Total Chunks</span>
                      <span className="font-medium">{analytics.total_chunks}</span>
                    </div>
                  </div>
                  
                  {Object.keys(analytics.status_distribution).length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">Status Distribution</p>
                      <div className="space-y-1">
                        {Object.entries(analytics.status_distribution).map(([status, count]) => (
                          <div key={status} className="flex justify-between text-xs">
                            <span className="text-gray-500">{status}</span>
                            <span>{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {Object.keys(analytics.risk_distribution).length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">Risk Distribution</p>
                      <div className="space-y-1">
                        {Object.entries(analytics.risk_distribution).map(([risk, count]) => (
                          <div key={risk} className="flex justify-between text-xs">
                            <span className="text-gray-500">{risk} Risk</span>
                            <span>{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500">
                      {analytics.searchable_content ? 
                        '✅ Content ready for AI queries' : 
                        '⏳ Processing content for search'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
