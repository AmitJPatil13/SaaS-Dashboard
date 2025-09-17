import { DocumentChartBarIcon, DocumentArrowDownIcon, CalendarIcon, ClockIcon } from '@heroicons/react/24/outline'

export default function Reports() {
  const reportTypes = [
    {
      name: 'Contract Portfolio Summary',
      description: 'Comprehensive overview of all contracts, risk levels, and key metrics',
      lastGenerated: '2024-01-15',
      format: 'PDF',
      icon: DocumentChartBarIcon,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      name: 'Risk Analysis Report',
      description: 'Detailed analysis of contract risks and compliance issues',
      lastGenerated: '2024-01-12',
      format: 'Excel',
      icon: DocumentArrowDownIcon,
      color: 'bg-red-100 text-red-600'
    },
    {
      name: 'Expiry & Renewal Report',
      description: 'Contracts expiring in the next 90 days with renewal recommendations',
      lastGenerated: '2024-01-10',
      format: 'PDF',
      icon: CalendarIcon,
      color: 'bg-yellow-100 text-yellow-600'
    },
    {
      name: 'Compliance Audit Report',
      description: 'Regulatory compliance status and required actions',
      lastGenerated: '2024-01-08',
      format: 'PDF',
      icon: ClockIcon,
      color: 'bg-green-100 text-green-600'
    }
  ]

  const scheduledReports = [
    { name: 'Monthly Portfolio Summary', frequency: 'Monthly', nextRun: '2024-02-01' },
    { name: 'Weekly Risk Alert', frequency: 'Weekly', nextRun: '2024-01-22' },
    { name: 'Quarterly Compliance Review', frequency: 'Quarterly', nextRun: '2024-04-01' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate and export detailed reports about your contracts
        </p>
      </div>

      {/* Available Reports */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Available Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reportTypes.map((report, index) => (
            <div key={index} className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <div className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${report.color}`}>
                    <report.icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {report.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {report.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        Last generated: {new Date(report.lastGenerated).toLocaleDateString()}
                      </div>
                      <div className="flex space-x-2">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          {report.format}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex space-x-3">
                  <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
                    Generate Report
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                    Download Last
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scheduled Reports */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Scheduled Reports</h2>
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="divide-y divide-gray-200">
            {scheduledReports.map((report, index) => (
              <div key={index} className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      {report.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Runs {report.frequency.toLowerCase()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-900">Next run</p>
                      <p className="text-sm text-gray-500">
                        {new Date(report.nextRun).toLocaleDateString()}
                      </p>
                    </div>
                    <button className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50">
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Coming Soon Features */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Coming Soon</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <DocumentArrowDownIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <h4 className="text-sm font-medium text-gray-900">Custom Templates</h4>
              <p className="text-xs text-gray-500 mt-1">Build custom report templates</p>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <CalendarIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <h4 className="text-sm font-medium text-gray-900">Advanced Scheduling</h4>
              <p className="text-xs text-gray-500 mt-1">Flexible scheduling options</p>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <DocumentChartBarIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <h4 className="text-sm font-medium text-gray-900">Interactive Dashboards</h4>
              <p className="text-xs text-gray-500 mt-1">Dynamic reporting dashboards</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
