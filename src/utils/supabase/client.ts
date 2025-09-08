import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './info'

const supabaseUrl = `https://${projectId}.supabase.co`

export const supabase = createClient(supabaseUrl, publicAnonKey)

// API base URL
const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-52dd49cb`

// Helper function for API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error(`API Error [${response.status}]:`, errorText)
    throw new Error(`API Error: ${response.status} - ${errorText}`)
  }

  return response.json()
}

// Item operations
export const itemsApi = {
  getAll: () => apiCall('/items'),
  create: (item: any) => apiCall('/items', {
    method: 'POST',
    body: JSON.stringify(item)
  }),
  update: (id: string, updates: any) => apiCall(`/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  }),
  delete: (id: string) => apiCall(`/items/${id}`, {
    method: 'DELETE'
  }),
  vote: (id: string, actor: string, vote: string) => apiCall(`/items/${id}/vote`, {
    method: 'POST',
    body: JSON.stringify({ actor, vote })
  })
}



// Activities operations
export const activitiesApi = {
  getAll: () => apiCall('/activities')
}

// Users operations
export const usersApi = {
  getAll: () => apiCall('/users')
}

// Real-time subscriptions with intelligent polling
export function subscribeToItems(callback: (items: any[]) => void) {
  let lastDataHash = '';
  
  // Poll for changes every 1.5 seconds for better responsiveness
  const interval = setInterval(async () => {
    try {
      const items = await itemsApi.getAll()
      // Create a simple hash to detect actual changes
      const currentDataHash = JSON.stringify(items.map(i => ({ id: i.id, votes: i.votes, priority: i.priority })));
      
      if (currentDataHash !== lastDataHash) {
        lastDataHash = currentDataHash;
        callback(items)
      }
    } catch (error) {
      console.error('Error fetching items in subscription:', error)
    }
  }, 1500)

  return () => clearInterval(interval)
}



export function subscribeToActivities(callback: (activities: any[]) => void) {
  let lastActivityCount = 0;
  
  // Poll for activities every 2 seconds (less critical)
  const interval = setInterval(async () => {
    try {
      const activities = await activitiesApi.getAll()
      
      // Only callback if new activities were added
      if (activities.length !== lastActivityCount) {
        lastActivityCount = activities.length;
        callback(activities)
      }
    } catch (error) {
      console.error('Error fetching activities in subscription:', error)
    }
  }, 2000)

  return () => clearInterval(interval)
}