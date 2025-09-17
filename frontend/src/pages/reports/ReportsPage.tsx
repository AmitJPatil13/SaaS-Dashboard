import React from 'react'
import { DocumentChartBarIcon, DocumentArrowDownIcon, CalendarIcon } from '@heroicons/react/24/outline'

const ReportsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
          Reports
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate and export detailed reports about your contracts
        </p>
      </div>

      {/* Coming Soon */}
      <div className="text-center py-12">
        <DocumentChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Reports Coming Soon</h3>
        <p className="mt-1 text-sm text-gray-500">
          Comprehensive reporting and export functionality will be available here.
        </p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="p-4 border border-gray-200 rounded-lg">
            <DocumentArrowDownIcon className="h-8 w-8 text-primary-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Export Reports</h4>
            <p className="text-xs text-gray-500 mt-1">PDF, Excel, and CSV exports</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <CalendarIcon className="h-8 w-8 text-warning-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Scheduled Reports</h4>
            <p className="text-xs text-gray-500 mt-1">Automated report generation</p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <DocumentChartBarIcon className="h-8 w-8 text-success-600 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-gray-900">Custom Reports</h4>
            <p className="text-xs text-gray-500 mt-1">Build custom report templates</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportsPage
