import React from 'react'
import { useForm } from 'react-hook-form'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { ContractFilters } from '../../types/contracts'
import Button from '../ui/Button'

interface ContractsFiltersProps {
  filters: ContractFilters
  onFiltersChange: (filters: ContractFilters) => void
  onClear: () => void
}

const ContractsFilters: React.FC<ContractsFiltersProps> = ({
  filters,
  onFiltersChange,
  onClear,
}) => {
  const { register, handleSubmit, reset, watch } = useForm<ContractFilters>({
    defaultValues: filters,
  })

  const watchedValues = watch()

  const onSubmit = (data: ContractFilters) => {
    // Remove empty values
    const cleanFilters = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== '' && value !== undefined)
    )
    onFiltersChange(cleanFilters)
  }

  const handleClear = () => {
    reset({})
    onClear()
  }

  const hasActiveFilters = Object.values(watchedValues).some(value => value !== '' && value !== undefined)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="form-group">
          <label htmlFor="search" className="form-label">
            Search
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              {...register('search')}
              type="text"
              id="search"
              className="form-input pl-10"
              placeholder="Contract name, parties..."
            />
          </div>
        </div>

        {/* Status */}
        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Status
          </label>
          <select
            {...register('status')}
            id="status"
            className="form-input"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Renewal Due">Renewal Due</option>
            <option value="Expired">Expired</option>
          </select>
        </div>

        {/* Risk Score */}
        <div className="form-group">
          <label htmlFor="risk_score" className="form-label">
            Risk Score
          </label>
          <select
            {...register('risk_score')}
            id="risk_score"
            className="form-input"
          >
            <option value="">All Risk Levels</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* Date Range */}
        <div className="form-group">
          <label htmlFor="start_date" className="form-label">
            Upload Date From
          </label>
          <input
            {...register('start_date')}
            type="date"
            id="start_date"
            className="form-input"
          />
        </div>
      </div>

      {/* Second row for end date and actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="form-group">
          <label htmlFor="end_date" className="form-label">
            Upload Date To
          </label>
          <input
            {...register('end_date')}
            type="date"
            id="end_date"
            className="form-input"
          />
        </div>

        {/* Actions */}
        <div className="flex items-end space-x-2 lg:col-span-3">
          <Button
            type="submit"
            variant="primary"
            icon={<MagnifyingGlassIcon className="w-4 h-4" />}
          >
            Apply Filters
          </Button>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              icon={<XMarkIcon className="w-4 h-4" />}
              onClick={handleClear}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Active filters display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
          <span className="text-sm text-gray-500">Active filters:</span>
          {watchedValues.search && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              Search: "{watchedValues.search}"
            </span>
          )}
          {watchedValues.status && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              Status: {watchedValues.status}
            </span>
          )}
          {watchedValues.risk_score && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              Risk: {watchedValues.risk_score}
            </span>
          )}
          {watchedValues.start_date && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              From: {watchedValues.start_date}
            </span>
          )}
          {watchedValues.end_date && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
              To: {watchedValues.end_date}
            </span>
          )}
        </div>
      )}
    </form>
  )
}

export default ContractsFilters
