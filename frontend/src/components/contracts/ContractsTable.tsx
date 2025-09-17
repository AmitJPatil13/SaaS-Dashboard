import React from 'react'
import { Link } from 'react-router-dom'
import {
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentTextIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline'
import { Contract } from '../../types/contracts'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { formatDate, formatFileSize, isContractExpiringSoon, isContractExpired } from '../../services/contractService'
import clsx from 'clsx'

interface ContractsTableProps {
  contracts: Contract[]
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

const ContractsTable: React.FC<ContractsTableProps> = ({
  contracts,
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'success'
      case 'renewal due':
        return 'warning'
      case 'expired':
        return 'danger'
      default:
        return 'gray'
    }
  }

  const getRiskBadgeVariant = (riskScore: string) => {
    switch (riskScore.toLowerCase()) {
      case 'low':
        return 'success'
      case 'medium':
        return 'warning'
      case 'high':
        return 'danger'
      default:
        return 'gray'
    }
  }

  const getRowClassName = (contract: Contract) => {
    if (contract.expiry_date && isContractExpired(contract.expiry_date)) {
      return 'bg-red-50 border-l-4 border-red-400'
    }
    if (contract.expiry_date && isContractExpiringSoon(contract.expiry_date)) {
      return 'bg-yellow-50 border-l-4 border-yellow-400'
    }
    return ''
  }

  return (
    <div className="card">
      {/* Table */}
      <div className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">Contract</th>
                <th className="table-header-cell">Parties</th>
                <th className="table-header-cell">Status</th>
                <th className="table-header-cell">Risk Score</th>
                <th className="table-header-cell">Expiry Date</th>
                <th className="table-header-cell">Uploaded</th>
                <th className="table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {contracts.map((contract) => (
                <tr
                  key={contract.doc_id}
                  className={clsx('table-row', getRowClassName(contract))}
                >
                  {/* Contract Name */}
                  <td className="table-cell">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <div className="h-8 w-8 rounded-lg bg-primary-100 flex items-center justify-center">
                          <DocumentTextIcon className="h-4 w-4 text-primary-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {contract.contract_name || contract.filename}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatFileSize(contract.file_size || 0)} • {contract.chunk_count} chunks
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Parties */}
                  <td className="table-cell">
                    {contract.parties && contract.parties.length > 0 ? (
                      <div className="text-sm text-gray-900">
                        {contract.parties.slice(0, 2).map((party, index) => (
                          <div key={index} className="truncate">
                            {party}
                          </div>
                        ))}
                        {contract.parties.length > 2 && (
                          <div className="text-xs text-gray-500">
                            +{contract.parties.length - 2} more
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="table-cell">
                    <Badge variant={getStatusBadgeVariant(contract.status)}>
                      {contract.status}
                    </Badge>
                  </td>

                  {/* Risk Score */}
                  <td className="table-cell">
                    <Badge variant={getRiskBadgeVariant(contract.risk_score)}>
                      {contract.risk_score}
                    </Badge>
                  </td>

                  {/* Expiry Date */}
                  <td className="table-cell">
                    {contract.expiry_date ? (
                      <div className="text-sm">
                        <div className="text-gray-900">
                          {formatDate(contract.expiry_date)}
                        </div>
                        {isContractExpired(contract.expiry_date) && (
                          <div className="text-xs text-red-600 font-medium">
                            Expired
                          </div>
                        )}
                        {!isContractExpired(contract.expiry_date) && 
                         isContractExpiringSoon(contract.expiry_date) && (
                          <div className="text-xs text-yellow-600 font-medium">
                            Expires soon
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>

                  {/* Uploaded Date */}
                  <td className="table-cell">
                    <div className="text-sm text-gray-900">
                      {formatDate(contract.uploaded_on)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {contract.processing_status === 'completed' ? (
                        <span className="text-green-600">✓ Processed</span>
                      ) : contract.processing_status === 'processing' ? (
                        <span className="text-yellow-600">⏳ Processing</span>
                      ) : contract.processing_status === 'failed' ? (
                        <span className="text-red-600">✗ Failed</span>
                      ) : (
                        <span className="text-gray-500">⏳ Pending</span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="table-cell">
                    <div className="flex items-center space-x-2">
                      <Link to={`/contracts/${contract.doc_id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<EyeIcon className="w-4 h-4" />}
                        >
                          View
                        </Button>
                      </Link>
                      <div className="relative group">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<PencilIcon className="w-4 h-4" />}
                          disabled
                        >
                          Edit
                        </Button>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          Coming soon
                        </div>
                      </div>
                      <div className="relative group">
                        <Button
                          variant="outline"
                          size="sm"
                          icon={<TrashIcon className="w-4 h-4" />}
                          disabled
                        >
                          Delete
                        </Button>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          Coming soon
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="card-footer">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                icon={<ChevronLeftIcon className="w-4 h-4" />}
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                Previous
              </Button>
              
              {/* Page numbers */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => onPageChange(pageNum)}
                      className={clsx(
                        'px-3 py-1 text-sm rounded-md transition-colors',
                        pageNum === currentPage
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                      )}
                    >
                      {pageNum}
                    </button>
                  )
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={<ChevronRightIcon className="w-4 h-4" />}
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ContractsTable
