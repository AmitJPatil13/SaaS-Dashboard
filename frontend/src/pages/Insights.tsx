import { ChartBarIcon, ArrowTrendingUpIcon, ExclamationTriangleIcon, DocumentTextIcon } from '@heroicons/react/24/outline'

export default function Insights() {
  // Mock analytics data
  const portfolioStats = {
    totalContracts: 45,
    totalValue: 2450000,
    avgRiskScore: 2.3,
    expiringNext30Days: 8,
    highRiskContracts: 5,
    activeContracts: 38
  }

  const riskDistribution = [
    { level: 'Low', count: 28, percentage: 62, color: 'bg-green-500' },
    { level: 'Medium', count: 12, percentage: 27, color: 'bg-yellow-500' },
    { level: 'High', count: 5, percentage: 11, color: 'bg-red-500' }
  ]

  const contractTypes = [
    { type: 'Service Agreements', count: 18, value: 980000 },
    { type: 'Software Licenses', count: 12, value: 650000 },
    { type: 'Employment Contracts', count: 8, value: 420000 },
    { type: 'Vendor Agreements', count: 7, value: 400000 }
  ]

  const monthlyTrends = [
    { month: 'Jan', contracts: 8, value: 320000 },
    { month: 'Feb', contracts: 12, value: 480000 },
    { month: 'Mar', contracts: 15, value: 620000 },
    { month: 'Apr', contracts: 10, value: 410000 }
  ]

  const topRisks = [
    {
      risk: 'Liability Exposure',
      contracts: 15,
      description: 'Contracts with unlimited liability clauses',
      severity: 'high'
    },
    {
      risk: 'Auto-Renewal Terms',
      contracts: 12,
      description: 'Contracts with automatic renewal without notice',
      severity: 'medium'
    },
    {
      risk: 'Payment Delays',
      contracts: 8,
      description: 'Contracts with extended payment terms',
      severity: 'medium'
    },
    {
      risk: 'Termination Restrictions',
      contracts: 6,
      description: 'Contracts with complex termination procedures',
      severity: 'low'
    }
  ]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Portfolio Insights</h1>
        <p className="mt-1 text-sm text-gray-500">
          AI-powered analytics and insights across your contract portfolio
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DocumentTextIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Contracts</p>
              <p className="text-2xl font-bold text-gray-900">{portfolioStats.totalContracts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ArrowTrendingUpIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Portfolio Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(portfolioStats.totalValue)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Expiring Soon</p>
              <p className="text-2xl font-bold text-gray-900">{portfolioStats.expiringNext30Days}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">High Risk</p>
              <p className="text-2xl font-bold text-gray-900">{portfolioStats.highRiskContracts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Distribution & Contract Types */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Risk Distribution</h3>
            <div className="space-y-4">
              {riskDistribution.map((risk, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">{risk.level} Risk</span>
                    <span className="text-sm text-gray-500">{risk.count} contracts ({risk.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${risk.color}`}
                      style={{ width: `${risk.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contract Types */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contract Types</h3>
            <div className="space-y-4">
              {contractTypes.map((type, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{type.type}</p>
                    <p className="text-xs text-gray-500">{type.count} contracts</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{formatCurrency(type.value)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Contract Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {monthlyTrends.map((month, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-500">{month.month} 2024</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{month.contracts}</p>
                <p className="text-xs text-gray-500">contracts</p>
                <p className="text-sm font-medium text-green-600 mt-2">{formatCurrency(month.value)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Risk Areas */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Top Risk Areas</h3>
          <div className="space-y-4">
            {topRisks.map((risk, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-sm font-medium text-gray-900">{risk.risk}</h4>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(risk.severity)}`}>
                        {risk.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{risk.description}</p>
                    <p className="text-xs text-gray-500">Affects {risk.contracts} contracts</p>
                  </div>
                  <div className="ml-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-900">{risk.contracts}</p>
                      <p className="text-xs text-gray-500">contracts</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">AI Recommendations</h3>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-5 w-5 text-blue-600 mt-0.5" />
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-blue-900">Portfolio Optimization</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Consider renegotiating the 5 high-risk contracts to reduce liability exposure. 
                    This could potentially save up to $150,000 in risk mitigation costs.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mt-0.5" />
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-yellow-900">Renewal Alert</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    8 contracts are expiring in the next 30 days. Schedule renewal discussions 
                    to avoid service interruptions and potential penalty fees.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <ArrowTrendingUpIcon className="h-5 w-5 text-green-600 mt-0.5" />
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-green-900">Cost Savings Opportunity</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Consolidating similar service agreements could reduce administrative costs 
                    by approximately 15% and simplify contract management processes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
