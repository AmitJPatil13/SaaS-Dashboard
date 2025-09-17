import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline'
import axios from 'axios'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalContracts: 0,
    activeContracts: 0,
    expiringSoon: 0,
    highRisk: 0,
  })
  const [recentContracts, setRecentContracts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch real data from database
      const [contractsResponse, statsResponse] = await Promise.all([
        axios.get('http://localhost:8000/contracts'),
        axios.get('http://localhost:8000/dashboard/stats').catch(() => null)
      ])
      
      const contracts = contractsResponse.data.contracts || []
      
      // Use real stats if available, otherwise calculate from contracts
      if (statsResponse?.data) {
        setStats({
          totalContracts: statsResponse.data.total_contracts,
          activeContracts: statsResponse.data.active_contracts,
          expiringSoon: statsResponse.data.expiring_soon,
          highRisk: statsResponse.data.high_risk,
        })
      } else {
        setStats({
          totalContracts: contracts.length,
          activeContracts: contracts.filter((c: any) => c.status === 'Active').length,
          expiringSoon: contracts.filter((c: any) => {
            if (!c.expiry_date) return false
            const expiry = new Date(c.expiry_date)
            const now = new Date()
            const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            return diffDays <= 30 && diffDays > 0
          }).length,
          highRisk: contracts.filter((c: any) => c.risk_score === 'High').length,
        })
      }
      
      setRecentContracts(contracts.slice(0, 5))
      
      if (contracts.length === 0) {
        console.log('📊 Dashboard: No contracts found in database')
      } else {
        console.log(`📊 Dashboard: Loaded ${contracts.length} contracts from database`)
      }
    } catch (error) {
      console.error('❌ Dashboard: Failed to fetch data from database:', error)
      // Show empty state instead of fallback data
      setStats({
        totalContracts: 0,
        activeContracts: 0,
        expiringSoon: 0,
        highRisk: 0,
      })
      setRecentContracts([])
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      name: 'Total Contracts',
      value: stats.totalContracts,
      icon: DocumentTextIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Active Contracts',
      value: stats.activeContracts,
      icon: CheckCircleIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Expiring Soon',
      value: stats.expiringSoon,
      icon: ClockIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'High Risk',
      value: stats.highRisk,
      icon: ExclamationTriangleIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
            Dashboard
          </h2>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4">
          <Link
            to="/upload"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <CloudArrowUpIcon className="-ml-1 mr-2 h-5 w-5" />
            Upload Contract
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.name} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`w-8 h-8 rounded-md ${card.bgColor} flex items-center justify-center`}>
                      <card.icon className={`w-5 h-5 ${card.color}`} />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {card.name}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {card.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Contracts & Quick Actions */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Recent Contracts */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Recent Contracts
              </h3>
              <Link
                to="/contracts"
                className="text-sm text-blue-600 hover:text-blue-500"
              >
                View all
              </Link>
            </div>
            <div className="flow-root">
              <ul className="-my-5 divide-y divide-gray-200">
                {recentContracts.length === 0 ? (
                  <li className="py-8 text-center text-gray-500">
                    No contracts found. Upload your first contract to get started.
                  </li>
                ) : (
                  recentContracts.map((contract: any) => (
                    <li key={contract.doc_id} className="py-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {contract.contract_name || contract.filename}
                          </p>
                          <p className="text-sm text-gray-500">
                            {new Date(contract.uploaded_on).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            contract.status === 'Active' ? 'bg-green-100 text-green-800' :
                            contract.status === 'Renewal Due' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {contract.status}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-4">
              <Link
                to="/upload"
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <CloudArrowUpIcon className="h-6 w-6 text-blue-600 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Upload Contract</p>
                  <p className="text-sm text-gray-500">Add new contracts to your portfolio</p>
                </div>
              </Link>
              <Link
                to="/query"
                className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <MagnifyingGlassIcon className="h-6 w-6 text-blue-600 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Query Contracts</p>
                  <p className="text-sm text-gray-500">Ask questions about your contracts</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
