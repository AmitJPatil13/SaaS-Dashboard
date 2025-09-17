import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { 
  UserCircleIcon, 
  BellIcon, 
  ShieldCheckIcon, 
  Cog6ToothIcon 
} from '@heroicons/react/24/outline'
import Badge from '../../components/ui/Badge'

const SettingsPage: React.FC = () => {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account settings and preferences
        </p>
      </div>

      {/* User Profile */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Profile Information</h3>
        </div>
        <div className="card-body">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <UserCircleIcon className="h-16 w-16 text-gray-400" />
            </div>
            <div>
              <h4 className="text-lg font-medium text-gray-900">{user?.username}</h4>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <div className="mt-2">
                <Badge variant={user?.is_active ? 'success' : 'danger'}>
                  {user?.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </div>
          <div className="mt-6 text-sm text-gray-500">
            <p><strong>Account created:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
            <p><strong>User ID:</strong> {user?.user_id}</p>
          </div>
        </div>
      </div>

      {/* Coming Soon Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <BellIcon className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
            </div>
          </div>
          <div className="card-body text-center py-8">
            <BellIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">Notification preferences coming soon</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <ShieldCheckIcon className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Security</h3>
            </div>
          </div>
          <div className="card-body text-center py-8">
            <ShieldCheckIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">Security settings coming soon</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <Cog6ToothIcon className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Preferences</h3>
            </div>
          </div>
          <div className="card-body text-center py-8">
            <Cog6ToothIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">User preferences coming soon</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">API Access</h3>
          </div>
          <div className="card-body text-center py-8">
            <div className="mx-auto h-8 w-8 bg-gray-100 rounded mb-2 flex items-center justify-center">
              <span className="text-gray-400 text-xs">API</span>
            </div>
            <p className="text-sm text-gray-500">API key management coming soon</p>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">System Information</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-medium text-gray-900">Application Version</p>
              <p className="text-gray-500">v1.0.0</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Last Updated</p>
              <p className="text-gray-500">December 2024</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">Environment</p>
              <p className="text-gray-500">Development</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
