import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentTextIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CloudArrowUpIcon,
} from '@heroicons/react/24/outline'
import { getContracts } from '../../services/contractService'
import { ContractFilters } from '../../types/contracts'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import ContractsTable from '../../components/contracts/ContractsTable'
import ContractsFilters from '../../components/contracts/ContractsFilters'

const ContractsPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [perPage] = useState(10)
  const [filters, setFilters] = useState<ContractFilters>({})
  const [showFilters, setShowFilters] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: ['contracts', page, perPage, filters],
    queryFn: () => getContracts(page, perPage, filters),
    keepPreviousData: true,
  })

  const contracts = data?.documents || []
  const totalContracts = data?.total || 0
  const totalPages = data?.total_pages || 0

  const handleFiltersChange = (newFilters: ContractFilters) => {
    setFilters(newFilters)
    setPage(1) // Reset to first page when filters change
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 mb-4">
          <DocumentTextIcon className="mx-auto h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Contracts</h3>
        <p className="text-gray-500">Please try again later.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            Contracts
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and analyze your contract portfolio
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0 space-x-3">
          <Button
            variant="outline"
            icon={<FunnelIcon className="w-4 h-4" />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters
          </Button>
          <Link to="/upload">
            <Button
              variant="primary"
              icon={<CloudArrowUpIcon className="w-4 h-4" />}
            >
              Upload Contract
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card">
          <div className="card-body">
            <ContractsFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClear={() => {
                setFilters({})
                setPage(1)
              }}
            />
          </div>
        </div>
      )}

      {/* Stats Bar */}
      <div className="bg-white rounded-lg border border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="text-sm">
              <span className="font-medium text-gray-900">{totalContracts}</span>
              <span className="text-gray-500 ml-1">
                {totalContracts === 1 ? 'contract' : 'contracts'}
              </span>
            </div>
            {Object.keys(filters).some(key => filters[key as keyof ContractFilters]) && (
              <div className="text-sm text-gray-500">
                Filtered results
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500">
            Page {page} of {totalPages}
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="large" />
        </div>
      ) : contracts.length === 0 ? (
        <div className="text-center py-12">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {Object.keys(filters).some(key => filters[key as keyof ContractFilters]) 
              ? 'No contracts match your filters' 
              : 'No contracts found'
            }
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {Object.keys(filters).some(key => filters[key as keyof ContractFilters])
              ? 'Try adjusting your search criteria.'
              : 'Get started by uploading your first contract.'
            }
          </p>
          <div className="mt-6">
            {Object.keys(filters).some(key => filters[key as keyof ContractFilters]) ? (
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({})
                  setPage(1)
                }}
              >
                Clear Filters
              </Button>
            ) : (
              <Link to="/upload">
                <Button variant="primary">Upload Contract</Button>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <ContractsTable
          contracts={contracts}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  )
}

export default ContractsPage
