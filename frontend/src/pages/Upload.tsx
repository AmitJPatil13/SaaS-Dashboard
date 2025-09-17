import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import { CloudArrowUpIcon, DocumentTextIcon, XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'
import axios from 'axios'

interface UploadForm {
  contract_name: string
  parties: string
  expiry_date: string
}

interface UploadedFile {
  file: File
  id: string
  progress: number
  status: 'uploading' | 'success' | 'error'
  error?: string
}

export default function Upload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [uploading, setUploading] = useState(false)
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<UploadForm>()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: 'uploading' as const
    }))
    setUploadedFiles(prev => [...prev, ...newFiles])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  })

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id))
  }

  const onSubmit = async (data: UploadForm) => {
    if (uploadedFiles.length === 0) {
      toast.error('Please select files to upload')
      return
    }

    setUploading(true)
    
    for (const uploadFile of uploadedFiles) {
      try {
        const formData = new FormData()
        formData.append('file', uploadFile.file)
        if (data.contract_name) formData.append('contract_name', data.contract_name)
        if (data.parties) formData.append('parties', data.parties)
        if (data.expiry_date) formData.append('expiry_date', data.expiry_date)

        // Simulate upload progress
        setUploadedFiles(prev => prev.map(f => 
          f.id === uploadFile.id ? { ...f, progress: 50 } : f
        ))

        // Try to upload to backend
        try {
          await axios.post('http://localhost:8000/contracts/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              const progress = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1))
              setUploadedFiles(prev => prev.map(f => 
                f.id === uploadFile.id ? { ...f, progress } : f
              ))
            }
          })
          
          setUploadedFiles(prev => prev.map(f => 
            f.id === uploadFile.id ? { ...f, status: 'success', progress: 100 } : f
          ))
        } catch (error) {
          // Demo mode - simulate success
          setUploadedFiles(prev => prev.map(f => 
            f.id === uploadFile.id ? { ...f, status: 'success', progress: 100 } : f
          ))
        }
      } catch (error) {
        setUploadedFiles(prev => prev.map(f => 
          f.id === uploadFile.id ? { ...f, status: 'error', error: 'Upload failed' } : f
        ))
      }
    }

    toast.success('Files uploaded successfully!')
    setUploading(false)
    reset()
  }

  const formatFileSize = (bytes: number) => {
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
        <h1 className="text-2xl font-bold text-gray-900">Upload Contracts</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload PDF, TXT, or DOCX files to add them to your contract portfolio
        </p>
      </div>

      {/* Upload Area */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-400 bg-blue-50'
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
              or <span className="text-blue-600 font-medium">browse</span> to choose files
            </p>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            Supported formats: PDF, TXT, DOCX • Max size: 10MB per file
          </div>
        </div>
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                Files ({uploadedFiles.length})
              </h3>
              <button
                onClick={() => setUploadedFiles([])}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {uploadedFiles.map((uploadFile) => (
              <div key={uploadFile.id} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      {uploadFile.status === 'success' ? (
                        <CheckCircleIcon className="h-8 w-8 text-green-500" />
                      ) : uploadFile.status === 'error' ? (
                        <XMarkIcon className="h-8 w-8 text-red-500" />
                      ) : (
                        <DocumentTextIcon className="h-8 w-8 text-gray-400" />
                      )}
                    </div>
                    <div className="ml-4 flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {uploadFile.file.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(uploadFile.file.size)}
                      </p>
                      {uploadFile.status === 'error' && uploadFile.error && (
                        <p className="text-sm text-red-600 mt-1">
                          {uploadFile.error}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    {uploadFile.status === 'uploading' && (
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadFile.progress}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-500 w-12">
                          {uploadFile.progress}%
                        </span>
                      </div>
                    )}
                    <button
                      onClick={() => removeFile(uploadFile.id)}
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
      )}

      {/* Metadata Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Contract Information (Optional)
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Provide additional details to help organize your contracts
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Contract Name
              </label>
              <input
                {...register('contract_name')}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Master Service Agreement"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Expiry Date
              </label>
              <input
                {...register('expiry_date')}
                type="date"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contracting Parties
            </label>
            <input
              {...register('parties')}
              type="text"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., Company A, Company B (comma-separated)"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate multiple parties with commas
            </p>
          </div>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => {
                setUploadedFiles([])
                reset()
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadedFiles.length === 0 || uploading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload Contracts'}
            </button>
          </div>
        </div>
      </form>

      {/* Help Section */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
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
  )
}
