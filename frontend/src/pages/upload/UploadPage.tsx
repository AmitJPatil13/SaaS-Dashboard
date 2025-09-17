import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CloudArrowUpIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { uploadContract } from '../../services/contractService'
import Button from '../../components/ui/Button'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

interface UploadFormData {
  contract_name: string
  parties: string
  expiry_date: string
}

interface UploadedFile extends File {
  id: string
  progress: number
  status: 'uploading' | 'success' | 'error'
  error?: string
}

const UploadPage: React.FC = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UploadFormData>()

  const uploadMutation = useMutation({
    mutationFn: (data: { file: File; metadata: any; onProgress: (progress: any) => void }) =>
      uploadContract(data.file, data.metadata, data.onProgress),
    onSuccess: (response, variables) => {
      // Update file status to success
      setUploadedFiles(prev =>
        prev.map(f =>
          f.name === variables.file.name
            ? { ...f, status: 'success' as const, progress: 100 }
            : f
        )
      )
      
      // Invalidate contracts query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['contracts'] })
      
      toast.success('Contract uploaded successfully!')
      
      // Navigate to contract detail page after a short delay
      setTimeout(() => {
        navigate(`/contracts/${response.doc_id}`)
      }, 1500)
    },
    onError: (error: any, variables) => {
      const errorMessage = error.response?.data?.detail || 'Upload failed'
      
      // Update file status to error
      setUploadedFiles(prev =>
        prev.map(f =>
          f.name === variables.file.name
            ? { ...f, status: 'error' as const, error: errorMessage }
            : f
        )
      )
      
      toast.error(errorMessage)
    },
  })

  const onDrop = (acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const uploadFile: UploadedFile = {
        ...file,
        id: Math.random().toString(36).substr(2, 9),
        progress: 0,
        status: 'uploading',
      }
      
      setUploadedFiles(prev => [...prev, uploadFile])
    })
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  })

  const onSubmit = (data: UploadFormData) => {
    const pendingFiles = uploadedFiles.filter(f => f.status === 'uploading')
    
    if (pendingFiles.length === 0) {
      toast.error('Please select files to upload')
      return
    }

    pendingFiles.forEach(file => {
      const metadata = {
        contract_name: data.contract_name || undefined,
        parties: data.parties || undefined,
        expiry_date: data.expiry_date || undefined,
      }

      const onProgress = (progressEvent: any) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        setUploadedFiles(prev =>
          prev.map(f =>
            f.name === file.name ? { ...f, progress } : f
          )
        )
      }

      uploadMutation.mutate({ file, metadata, onProgress })
    })
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId))
  }

  const clearAll = () => {
    setUploadedFiles([])
    reset()
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
          Upload Contracts
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload PDF, TXT, or DOCX files to add them to your contract portfolio
        </p>
      </div>

      {/* Upload Area */}
      <div className="card">
        <div className="card-body">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <input {...getInputProps()} />
            <CloudArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
            <div className="mt-4">
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                or <span className="text-primary-600 font-medium">browse</span> to choose files
              </p>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              Supported formats: PDF, TXT, DOCX • Max size: 10MB per file
            </div>
          </div>
        </div>
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Files ({uploadedFiles.length})
              </h3>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear All
              </Button>
            </div>
          </div>
          <div className="card-body p-0">
            <div className="divide-y divide-gray-200">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        {file.status === 'success' ? (
                          <CheckCircleIcon className="h-8 w-8 text-success-500" />
                        ) : file.status === 'error' ? (
                          <ExclamationTriangleIcon className="h-8 w-8 text-danger-500" />
                        ) : (
                          <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <div className="ml-4 flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {file.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatFileSize(file.size)}
                        </p>
                        {file.status === 'error' && file.error && (
                          <p className="text-sm text-danger-600 mt-1">
                            {file.error}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {file.status === 'uploading' && (
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-500 w-12">
                            {file.progress}%
                          </span>
                        </div>
                      )}
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-gray-400 hover:text-gray-500"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Metadata Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">
            Contract Information (Optional)
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Provide additional details to help organize your contracts
          </p>
        </div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Contract Name */}
            <div className="form-group">
              <label htmlFor="contract_name" className="form-label">
                Contract Name
              </label>
              <input
                {...register('contract_name')}
                type="text"
                id="contract_name"
                className="form-input"
                placeholder="e.g., Master Service Agreement"
              />
            </div>

            {/* Expiry Date */}
            <div className="form-group">
              <label htmlFor="expiry_date" className="form-label">
                Expiry Date
              </label>
              <input
                {...register('expiry_date')}
                type="date"
                id="expiry_date"
                className="form-input"
              />
            </div>
          </div>

          {/* Parties */}
          <div className="form-group">
            <label htmlFor="parties" className="form-label">
              Contracting Parties
            </label>
            <input
              {...register('parties')}
              type="text"
              id="parties"
              className="form-input"
              placeholder="e.g., Company A, Company B (comma-separated)"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate multiple parties with commas
            </p>
          </div>
        </div>
        <div className="card-footer">
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/contracts')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={uploadMutation.isPending}
              disabled={uploadedFiles.length === 0}
            >
              Upload Contracts
            </Button>
          </div>
        </div>
      </form>

      {/* Help Section */}
      <div className="card">
        <div className="card-body">
          <h3 className="text-sm font-medium text-gray-900 mb-3">
            Upload Guidelines
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Supported Formats</h4>
              <ul className="space-y-1">
                <li>• PDF documents (.pdf)</li>
                <li>• Text files (.txt)</li>
                <li>• Word documents (.docx)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Best Practices</h4>
              <ul className="space-y-1">
                <li>• Use clear, descriptive file names</li>
                <li>• Ensure text is readable (not scanned images)</li>
                <li>• Include contract metadata when possible</li>
                <li>• Keep files under 10MB for faster processing</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UploadPage
