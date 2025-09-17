import { useState } from 'react'
import { UserCircleIcon, BellIcon, ShieldCheckIcon, Cog6ToothIcon, KeyIcon } from '@heroicons/react/24/outline'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

interface ProfileForm {
  username: string
  email: string
  company: string
  timezone: string
}

interface NotificationSettings {
  emailNotifications: boolean
  contractExpiry: boolean
  riskAlerts: boolean
  weeklyReports: boolean
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'api'>('profile')
  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    contractExpiry: true,
    riskAlerts: true,
    weeklyReports: false
  })

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: {
      username: 'demo',
      email: 'demo@example.com',
      company: 'Demo Company',
      timezone: 'UTC'
    }
  })

  const onProfileSubmit = (data: ProfileForm) => {
    toast.success('Profile updated successfully!')
    console.log('Profile data:', data)
  }

  const handleNotificationChange = (key: keyof NotificationSettings) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
    toast.success('Notification settings updated!')
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: UserCircleIcon },
    { id: 'notifications', name: 'Notifications', icon: BellIcon },
    { id: 'security', name: 'Security', icon: ShieldCheckIcon },
    { id: 'api', name: 'API Access', icon: KeyIcon },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-5 w-5 mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Profile Information</h3>
              
              <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-6">
                <div className="flex items-center space-x-6">
                  <div className="flex-shrink-0">
                    <UserCircleIcon className="h-20 w-20 text-gray-400" />
                  </div>
                  <div>
                    <button
                      type="button"
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Change Photo
                    </button>
                    <p className="mt-1 text-xs text-gray-500">
                      JPG, GIF or PNG. 1MB max.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Username</label>
                    <input
                      {...register('username', { required: 'Username is required' })}
                      type="text"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    {errors.username && (
                      <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      {...register('email', { 
                        required: 'Email is required',
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      type="email"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Company</label>
                    <input
                      {...register('company')}
                      type="text"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Timezone</label>
                    <select
                      {...register('timezone')}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Notification Preferences</h3>
              
              <div className="space-y-6">
                {[
                  {
                    key: 'emailNotifications' as keyof NotificationSettings,
                    title: 'Email Notifications',
                    description: 'Receive email notifications for important updates'
                  },
                  {
                    key: 'contractExpiry' as keyof NotificationSettings,
                    title: 'Contract Expiry Alerts',
                    description: 'Get notified when contracts are about to expire'
                  },
                  {
                    key: 'riskAlerts' as keyof NotificationSettings,
                    title: 'Risk Alerts',
                    description: 'Receive alerts for high-risk contract issues'
                  },
                  {
                    key: 'weeklyReports' as keyof NotificationSettings,
                    title: 'Weekly Reports',
                    description: 'Get weekly portfolio summary reports'
                  }
                ].map((setting) => (
                  <div key={setting.key} className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{setting.title}</h4>
                      <p className="text-sm text-gray-500">{setting.description}</p>
                    </div>
                    <button
                      onClick={() => handleNotificationChange(setting.key)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                        notifications[setting.key] ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          notifications[setting.key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Password & Security</h3>
                
                <div className="space-y-4">
                  <div>
                    <button className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">Change Password</h4>
                          <p className="text-sm text-gray-500">Update your account password</p>
                        </div>
                        <div className="text-sm text-blue-600">Change</div>
                      </div>
                    </button>
                  </div>

                  <div>
                    <button className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">Two-Factor Authentication</h4>
                          <p className="text-sm text-gray-500">Add an extra layer of security</p>
                        </div>
                        <div className="text-sm text-gray-500">Not enabled</div>
                      </div>
                    </button>
                  </div>

                  <div>
                    <button className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">Active Sessions</h4>
                          <p className="text-sm text-gray-500">Manage your active login sessions</p>
                        </div>
                        <div className="text-sm text-blue-600">View</div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="bg-white rounded-lg shadow border border-gray-200">
            <div className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6">API Access</h3>
              
              <div className="space-y-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <KeyIcon className="h-5 w-5 text-yellow-400" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        API Key Management
                      </h3>
                      <div className="mt-2 text-sm text-yellow-700">
                        <p>API access will be available in a future update. You'll be able to:</p>
                        <ul className="mt-2 list-disc list-inside">
                          <li>Generate API keys for programmatic access</li>
                          <li>Manage API rate limits and permissions</li>
                          <li>View API usage statistics</li>
                          <li>Access webhook configurations</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="text-center p-6 border border-gray-200 rounded-lg">
                    <Cog6ToothIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">REST API</h4>
                    <p className="text-xs text-gray-500 mt-1">Full CRUD operations</p>
                  </div>
                  <div className="text-center p-6 border border-gray-200 rounded-lg">
                    <BellIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <h4 className="text-sm font-medium text-gray-900">Webhooks</h4>
                    <p className="text-xs text-gray-500 mt-1">Real-time notifications</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
