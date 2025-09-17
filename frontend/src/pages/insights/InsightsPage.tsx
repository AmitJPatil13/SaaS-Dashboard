import React from 'react'
import { ChartBarIcon, TrendingUpIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'

const InsightsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
          AI Insights
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          AI-powered analysis and insights across your contract portfolio
        </p>
      </div>

      {/* Coming Soon */}
      <div className="text-center py-12">
        <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">AI Insights Coming Soon</h3>
        <p className="mt-1 text-sm text-gray-500">
          Advanced analytics and AI-powered insights will be available here.
        </p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="p-4 border border-gray-200 rounded-lg">
            <TrendingUpIcon className="h-8 w-8 text-primary-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Portfolio Analytics</h4>
            <p className="text-xs text-gray-500 mt-1">Risk trends and contract performance</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <ExclamationTriangleIcon className="h-8 w-8 text-warning-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Risk Assessment</h4>
            <p className="text-xs text-gray-500 mt-1">Automated risk scoring and alerts</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <ChartBarIcon className="h-8 w-8 text-success-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Compliance Tracking</h4>
            <p className="text-xs text-gray-500 mt-1">Monitor regulatory compliance</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InsightsPage
