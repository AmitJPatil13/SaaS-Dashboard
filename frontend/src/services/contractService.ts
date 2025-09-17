import { apiRequest, uploadFile } from './api'
import {
  Contract,
  ContractListResponse,
  ContractFilters,
  UploadResponse,
  ContractChunksResponse,
  ContractUpdate,
} from '../types/contracts'

export const getContracts = async (
  page: number = 1,
  perPage: number = 10,
  filters: ContractFilters = {}
): Promise<ContractListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    per_page: perPage.toString(),
    ...Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== undefined && value !== '')
    ),
  })

  return apiRequest.get<ContractListResponse>(`/contracts?${params}`)
}

export const getContract = async (docId: string): Promise<Contract> => {
  return apiRequest.get<Contract>(`/contracts/${docId}`)
}

export const uploadContract = async (
  file: File,
  metadata: {
    contract_name?: string
    parties?: string
    expiry_date?: string
  } = {},
  onUploadProgress?: (progressEvent: any) => void
): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  if (metadata.contract_name) {
    formData.append('contract_name', metadata.contract_name)
  }
  if (metadata.parties) {
    formData.append('parties', metadata.parties)
  }
  if (metadata.expiry_date) {
    formData.append('expiry_date', metadata.expiry_date)
  }

  return uploadFile('/contracts/upload', formData, onUploadProgress)
}

export const updateContract = async (
  docId: string,
  updateData: ContractUpdate
): Promise<Contract> => {
  return apiRequest.put<Contract>(`/contracts/${docId}`, updateData)
}

export const deleteContract = async (docId: string): Promise<{ message: string }> => {
  return apiRequest.delete(`/contracts/${docId}`)
}

export const getContractChunks = async (docId: string): Promise<ContractChunksResponse> => {
  return apiRequest.get<ContractChunksResponse>(`/contracts/${docId}/chunks`)
}

// Helper functions for contract data
export const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'badge-success'
    case 'renewal due':
      return 'badge-warning'
    case 'expired':
      return 'badge-danger'
    default:
      return 'badge-gray'
  }
}

export const getRiskColor = (riskScore: string): string => {
  switch (riskScore.toLowerCase()) {
    case 'low':
      return 'badge-success'
    case 'medium':
      return 'badge-warning'
    case 'high':
      return 'badge-danger'
    default:
      return 'badge-gray'
  }
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const isContractExpiringSoon = (expiryDate: string | null, daysThreshold: number = 30): boolean => {
  if (!expiryDate) return false

  const expiry = new Date(expiryDate)
  const today = new Date()
  const diffTime = expiry.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  return diffDays <= daysThreshold && diffDays > 0
}

export const isContractExpired = (expiryDate: string | null): boolean => {
  if (!expiryDate) return false

  const expiry = new Date(expiryDate)
  const today = new Date()

  return expiry < today
}
