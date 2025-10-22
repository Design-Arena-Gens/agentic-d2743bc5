import { useState, useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Video, Upload, Calendar, Sparkles, Users, BarChart3, Plus } from 'lucide-react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface User {
  id: string
  email: string
  name: string
  created_at: string
}

interface SocialAccount {
  id: string
  user_id: string
  platform: string
  account_name: string
  chrome_profile_id: string
  is_active: boolean
  created_at: string
}

interface VideoItem {
  id: string
  user_id: string
  title: string
  description?: string
  file_path?: string
  status: string
  ai_generated: boolean
  created_at: string
}

interface AITemplate {
  id: string
  user_id: string
  name: string
  prompt: string
  style: string
  duration: number
  music_preference?: string
  created_at: string
}

interface Schedule {
  id: string
  user_id: string
  account_id: string
  video_id?: string
  scheduled_time: string
  status: string
  auto_generate: boolean
  created_at: string
}

interface DashboardStats {
  total_videos: number
  total_accounts: number
  pending_uploads: number
  completed_uploads: number
  ai_generated_videos: number
  active_accounts: number
}

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [templates, setTemplates] = useState<AITemplate[]>([])
  const [schedules, setSchedules] = useState<Schedule[]>([])

  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserName, setNewUserName] = useState('')

  useEffect(() => {
    const savedUserId = localStorage.getItem('userId')
    if (savedUserId) {
      fetchUser(savedUserId)
    }
  }, [])

  useEffect(() => {
    if (currentUser) {
      fetchDashboardData()
    }
  }, [currentUser])

  const fetchUser = async (userId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/users/${userId}`)
      if (response.ok) {
        const user = await response.json()
        setCurrentUser(user)
        localStorage.setItem('userId', user.id)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  const createUser = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newUserEmail, name: newUserName })
      })
      if (response.ok) {
        const user = await response.json()
        setCurrentUser(user)
        localStorage.setItem('userId', user.id)
        setNewUserEmail('')
        setNewUserName('')
      }
    } catch (error) {
      console.error('Error creating user:', error)
    }
  }

  const fetchDashboardData = async () => {
    if (!currentUser) return

    try {
      const [statsRes, videosRes, accountsRes, templatesRes, schedulesRes] = await Promise.all([
        fetch(`${API_URL}/api/dashboard/stats/${currentUser.id}`),
        fetch(`${API_URL}/api/videos/user/${currentUser.id}`),
        fetch(`${API_URL}/api/social-accounts/user/${currentUser.id}`),
        fetch(`${API_URL}/api/ai-templates/user/${currentUser.id}`),
        fetch(`${API_URL}/api/schedules/user/${currentUser.id}`)
      ])

      if (statsRes.ok) setStats(await statsRes.json())
      if (videosRes.ok) setVideos(await videosRes.json())
      if (accountsRes.ok) setAccounts(await accountsRes.json())
      if (templatesRes.ok) setTemplates(await templatesRes.json())
      if (schedulesRes.ok) setSchedules(await schedulesRes.json())
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  const createSocialAccount = async (platform: string, accountName: string, chromeProfileId: string) => {
    if (!currentUser) return

    try {
      const response = await fetch(`${API_URL}/api/social-accounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.id,
          platform,
          account_name: accountName,
          chrome_profile_id: chromeProfileId,
          is_active: true
        })
      })
      if (response.ok) {
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Error creating social account:', error)
    }
  }

  const createVideo = async (title: string, description: string) => {
    if (!currentUser) return

    try {
      const response = await fetch(`${API_URL}/api/videos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.id,
          title,
          description,
          status: 'ready',
          ai_generated: false
        })
      })
      if (response.ok) {
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Error creating video:', error)
    }
  }

  const createAITemplate = async (name: string, prompt: string, style: string, duration: number) => {
    if (!currentUser) return

    try {
      const response = await fetch(`${API_URL}/api/ai-templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser.id,
          name,
          prompt,
          style,
          duration
        })
      })
      if (response.ok) {
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Error creating AI template:', error)
    }
  }

  const generateVideoFromTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/ai-templates/${templateId}/generate`, {
        method: 'POST'
      })
      if (response.ok) {
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Error generating video:', error)
    }
  }

  const scheduleVideoUpload = async (videoId: string, accountIds: string[]) => {
    try {
      const response = await fetch(`${API_URL}/api/videos/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_id: videoId,
          account_ids: accountIds
        })
      })
      if (response.ok) {
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Error scheduling video upload:', error)
    }
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome to Social Media Automation</CardTitle>
            <CardDescription>Create an account to get started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
              />
            </div>
            <Button onClick={createUser} className="w-full">
              Create Account
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Social Media Automation Platform</h1>
          <p className="text-gray-600">Welcome back, {currentUser.name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_videos || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Connected Accounts</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.active_accounts || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Uploads</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pending_uploads || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Uploads</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.completed_uploads || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Generated</CardTitle>
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.ai_generated_videos || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scheduled Posts</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{schedules.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="videos" className="space-y-4">
          <TabsList>
            <TabsTrigger value="videos">Videos</TabsTrigger>
            <TabsTrigger value="accounts">Social Accounts</TabsTrigger>
            <TabsTrigger value="ai">AI Templates</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Upload New Video</CardTitle>
                <CardDescription>Add a video to distribute across your social media accounts</CardDescription>
              </CardHeader>
              <CardContent>
                <VideoUploadForm onSubmit={createVideo} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {videos.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No videos yet. Upload your first video above!</p>
                  ) : (
                    videos.map((video) => (
                      <VideoCard
                        key={video.id}
                        video={video}
                        accounts={accounts}
                        onSchedule={scheduleVideoUpload}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="accounts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Social Account</CardTitle>
                <CardDescription>Connect your social media accounts for automated posting</CardDescription>
              </CardHeader>
              <CardContent>
                <SocialAccountForm onSubmit={createSocialAccount} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Connected Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accounts.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No accounts connected yet. Add one above!</p>
                  ) : (
                    accounts.map((account) => (
                      <AccountCard key={account.id} account={account} />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Create AI Template</CardTitle>
                <CardDescription>Set up templates for automatic video generation</CardDescription>
              </CardHeader>
              <CardContent>
                <AITemplateForm onSubmit={createAITemplate} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your AI Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {templates.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No templates yet. Create one above!</p>
                  ) : (
                    templates.map((template) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onGenerate={generateVideoFromTemplate}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Scheduled Posts</CardTitle>
                <CardDescription>View and manage your scheduled uploads</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedules.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No scheduled posts yet.</p>
                  ) : (
                    schedules.map((schedule) => (
                      <ScheduleCard key={schedule.id} schedule={schedule} accounts={accounts} videos={videos} />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function VideoUploadForm({ onSubmit }: { onSubmit: (title: string, description: string) => void }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = () => {
    if (title) {
      onSubmit(title, description)
      setTitle('')
      setDescription('')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="video-title">Video Title</Label>
        <Input
          id="video-title"
          placeholder="Enter video title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="video-description">Description</Label>
        <Textarea
          id="video-description"
          placeholder="Enter video description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <Button onClick={handleSubmit}>
        <Plus className="mr-2 h-4 w-4" />
        Add Video
      </Button>
    </div>
  )
}

function VideoCard({ video, accounts, onSchedule }: { video: VideoItem; accounts: SocialAccount[]; onSchedule: (videoId: string, accountIds: string[]) => void }) {
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([])

  const handleSchedule = () => {
    if (selectedAccounts.length > 0) {
      onSchedule(video.id, selectedAccounts)
      setSelectedAccounts([])
    }
  }

  const toggleAccount = (accountId: string) => {
    setSelectedAccounts(prev =>
      prev.includes(accountId)
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    )
  }

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold">{video.title}</h3>
          {video.description && <p className="text-sm text-gray-600">{video.description}</p>}
        </div>
        <div className="flex gap-2">
          <Badge variant={video.status === 'ready' ? 'default' : 'secondary'}>{video.status}</Badge>
          {video.ai_generated && <Badge variant="outline"><Sparkles className="h-3 w-3 mr-1" />AI</Badge>}
        </div>
      </div>
      
      {accounts.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm">Schedule to accounts:</Label>
          <div className="flex flex-wrap gap-2">
            {accounts.map(account => (
              <Button
                key={account.id}
                variant={selectedAccounts.includes(account.id) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleAccount(account.id)}
              >
                {account.platform} - {account.account_name}
              </Button>
            ))}
          </div>
          {selectedAccounts.length > 0 && (
            <Button onClick={handleSchedule} size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Schedule Upload
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function SocialAccountForm({ onSubmit }: { onSubmit: (platform: string, accountName: string, chromeProfileId: string) => void }) {
  const [platform, setPlatform] = useState('')
  const [accountName, setAccountName] = useState('')
  const [chromeProfileId, setChromeProfileId] = useState('')

  const handleSubmit = () => {
    if (platform && accountName && chromeProfileId) {
      onSubmit(platform, accountName, chromeProfileId)
      setPlatform('')
      setAccountName('')
      setChromeProfileId('')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="platform">Platform</Label>
        <Select value={platform} onValueChange={setPlatform}>
          <SelectTrigger id="platform">
            <SelectValue placeholder="Select platform" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tiktok">TikTok</SelectItem>
            <SelectItem value="facebook">Facebook</SelectItem>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="youtube">YouTube</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="account-name">Account Name</Label>
        <Input
          id="account-name"
          placeholder="Enter account name"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="chrome-profile">Chrome Profile ID</Label>
        <Input
          id="chrome-profile"
          placeholder="Enter Chrome profile ID"
          value={chromeProfileId}
          onChange={(e) => setChromeProfileId(e.target.value)}
        />
      </div>
      <Button onClick={handleSubmit}>
        <Plus className="mr-2 h-4 w-4" />
        Add Account
      </Button>
    </div>
  )
}

function AccountCard({ account }: { account: SocialAccount }) {
  const platformColors: Record<string, string> = {
    tiktok: 'bg-pink-100 text-pink-800',
    facebook: 'bg-blue-100 text-blue-800',
    instagram: 'bg-purple-100 text-purple-800',
    youtube: 'bg-red-100 text-red-800'
  }

  return (
    <div className="border rounded-lg p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Badge className={platformColors[account.platform] || 'bg-gray-100 text-gray-800'}>
          {account.platform.toUpperCase()}
        </Badge>
        <div>
          <p className="font-semibold">{account.account_name}</p>
          <p className="text-sm text-gray-600">Profile: {account.chrome_profile_id}</p>
        </div>
      </div>
      <Badge variant={account.is_active ? 'default' : 'secondary'}>
        {account.is_active ? 'Active' : 'Inactive'}
      </Badge>
    </div>
  )
}

function AITemplateForm({ onSubmit }: { onSubmit: (name: string, prompt: string, style: string, duration: number) => void }) {
  const [name, setName] = useState('')
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('')
  const [duration, setDuration] = useState('30')

  const handleSubmit = () => {
    if (name && prompt && style) {
      onSubmit(name, prompt, style, parseInt(duration))
      setName('')
      setPrompt('')
      setStyle('')
      setDuration('30')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="template-name">Template Name</Label>
        <Input
          id="template-name"
          placeholder="Enter template name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="prompt">AI Prompt</Label>
        <Textarea
          id="prompt"
          placeholder="Describe what kind of video to generate"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="style">Style</Label>
        <Select value={style} onValueChange={setStyle}>
          <SelectTrigger id="style">
            <SelectValue placeholder="Select style" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cinematic">Cinematic</SelectItem>
            <SelectItem value="animated">Animated</SelectItem>
            <SelectItem value="realistic">Realistic</SelectItem>
            <SelectItem value="cartoon">Cartoon</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="duration">Duration (seconds)</Label>
        <Input
          id="duration"
          type="number"
          placeholder="30"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
      </div>
      <Button onClick={handleSubmit}>
        <Plus className="mr-2 h-4 w-4" />
        Create Template
      </Button>
    </div>
  )
}

function TemplateCard({ template, onGenerate }: { template: AITemplate; onGenerate: (templateId: string) => void }) {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-600" />
            {template.name}
          </h3>
          <p className="text-sm text-gray-600 mt-1">{template.prompt}</p>
        </div>
        <Badge variant="outline">{template.style}</Badge>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">{template.duration}s duration</span>
        <Button size="sm" onClick={() => onGenerate(template.id)}>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Video
        </Button>
      </div>
    </div>
  )
}

function ScheduleCard({ schedule, accounts, videos }: { schedule: Schedule; accounts: SocialAccount[]; videos: VideoItem[] }) {
  const account = accounts.find(a => a.id === schedule.account_id)
  const video = videos.find(v => v.id === schedule.video_id)

  return (
    <div className="border rounded-lg p-4 flex items-center justify-between">
      <div>
        <p className="font-semibold">{video?.title || 'Unknown Video'}</p>
        <p className="text-sm text-gray-600">
          To: {account?.platform} - {account?.account_name}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {new Date(schedule.scheduled_time).toLocaleString()}
        </p>
      </div>
      <Badge variant={schedule.status === 'completed' ? 'default' : schedule.status === 'pending' ? 'secondary' : 'destructive'}>
        {schedule.status}
      </Badge>
    </div>
  )
}

export default App
