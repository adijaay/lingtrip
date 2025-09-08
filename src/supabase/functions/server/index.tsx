import { createClient } from 'npm:@supabase/supabase-js'
import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Enable CORS for all routes
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// Enable logging
app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Initialize database tables
async function initializeTables() {
  try {
    // Create users table using KV store
    const existingUsers = await kv.get('users_initialized')
    if (!existingUsers) {
      await kv.set('users', {
        JAY: { id: 'JAY', name: 'JAY', avatar: '👨‍💼', theme: 'grey' },
        LING: { id: 'LING', name: 'LING', avatar: '👩‍💼', theme: 'pink' }
      })
      await kv.set('users_initialized', true)
      console.log('Users initialized')
    }

    // Initialize empty data structures if they don't exist
    const items = await kv.get('items')
    if (!items) {
      await kv.set('items', [])
      console.log('Items table initialized')
    }

    const activities = await kv.get('activities')
    if (!activities) {
      await kv.set('activities', [])
      console.log('Activities table initialized')
    }

    console.log('Database initialization complete')
  } catch (error) {
    console.error('Database initialization error:', error)
  }
}

// Initialize on startup
initializeTables()

// Routes

// Get all items
app.get('/make-server-52dd49cb/items', async (c) => {
  try {
    const items = await kv.get('items') || []
    return c.json(items)
  } catch (error) {
    console.error('Error fetching items:', error)
    return c.json({ error: 'Failed to fetch items' }, 500)
  }
})

// Create new item
app.post('/make-server-52dd49cb/items', async (c) => {
  try {
    const newItem = await c.req.json()
    const items = await kv.get('items') || []
    
    const item = {
      id: crypto.randomUUID(),
      name: newItem.name,
      type: newItem.type,
      priority: items.length + 1,
      votes: {},
      lastModified: new Date().toISOString(),
      modifiedBy: newItem.createdBy,
      createdBy: newItem.createdBy
    }
    
    items.push(item)
    await kv.set('items', items)
    
    // Log activity
    const activities = await kv.get('activities') || []
    activities.push({
      id: crypto.randomUUID(),
      type: 'create',
      actor: newItem.createdBy,
      itemName: item.name,
      details: `Added new ${item.type}: ${item.name}`,
      timestamp: new Date().toISOString(),
      status: 'accepted'
    })
    await kv.set('activities', activities)
    
    return c.json(item)
  } catch (error) {
    console.error('Error creating item:', error)
    return c.json({ error: 'Failed to create item' }, 500)
  }
})

// Update item (for reordering)
app.put('/make-server-52dd49cb/items/:id', async (c) => {
  try {
    const itemId = c.req.param('id')
    const updates = await c.req.json()
    
    const items = await kv.get('items') || []
    const itemIndex = items.findIndex(item => item.id === itemId)
    
    if (itemIndex === -1) {
      return c.json({ error: 'Item not found' }, 404)
    }
    
    const oldItem = { ...items[itemIndex] }
    items[itemIndex] = {
      ...items[itemIndex],
      ...updates,
      lastModified: new Date().toISOString()
    }
    
    await kv.set('items', items)
    
    // Log activity for priority changes
    if (updates.priority !== undefined && updates.priority !== oldItem.priority) {
      const activities = await kv.get('activities') || []
      activities.push({
        id: crypto.randomUUID(),
        type: 'reorder',
        actor: updates.modifiedBy,
        itemName: items[itemIndex].name,
        details: `Moved "${items[itemIndex].name}" to position ${updates.priority}`,
        timestamp: new Date().toISOString(),
        status: 'accepted'
      })
      await kv.set('activities', activities)
    }
    
    return c.json(items[itemIndex])
  } catch (error) {
    console.error('Error updating item:', error)
    return c.json({ error: 'Failed to update item' }, 500)
  }
})

// Delete item
app.delete('/make-server-52dd49cb/items/:id', async (c) => {
  try {
    const itemId = c.req.param('id')
    
    const items = await kv.get('items') || []
    const itemIndex = items.findIndex(item => item.id === itemId)
    
    if (itemIndex === -1) {
      return c.json({ error: 'Item not found' }, 404)
    }
    
    const deletedItem = items[itemIndex]
    items.splice(itemIndex, 1)
    
    // Reorder remaining items
    items.forEach((item, index) => {
      item.priority = index + 1
    })
    
    await kv.set('items', items)
    
    return c.json({ message: 'Item deleted successfully' })
  } catch (error) {
    console.error('Error deleting item:', error)
    return c.json({ error: 'Failed to delete item' }, 500)
  }
})

// Vote on item
app.post('/make-server-52dd49cb/items/:id/vote', async (c) => {
  try {
    const itemId = c.req.param('id')
    const { actor, vote } = await c.req.json()
    
    const items = await kv.get('items') || []
    const itemIndex = items.findIndex(item => item.id === itemId)
    
    if (itemIndex === -1) {
      return c.json({ error: 'Item not found' }, 404)
    }
    
    // Update vote
    items[itemIndex].votes[actor] = vote
    items[itemIndex].lastModified = new Date().toISOString()
    items[itemIndex].modifiedBy = actor
    
    await kv.set('items', items)
    
    // Log activity
    const activities = await kv.get('activities') || []
    activities.push({
      id: crypto.randomUUID(),
      type: 'vote',
      actor: actor,
      itemName: items[itemIndex].name,
      details: `Voted ${vote} for ${items[itemIndex].name}`,
      timestamp: new Date().toISOString(),
      status: 'accepted'
    })
    await kv.set('activities', activities)
    
    return c.json(items[itemIndex])
  } catch (error) {
    console.error('Error voting on item:', error)
    return c.json({ error: 'Failed to vote on item' }, 500)
  }
})



// Get activities
app.get('/make-server-52dd49cb/activities', async (c) => {
  try {
    const activities = await kv.get('activities') || []
    return c.json(activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()))
  } catch (error) {
    console.error('Error fetching activities:', error)
    return c.json({ error: 'Failed to fetch activities' }, 500)
  }
})

// Get users
app.get('/make-server-52dd49cb/users', async (c) => {
  try {
    const users = await kv.get('users') || {}
    return c.json(users)
  } catch (error) {
    console.error('Error fetching users:', error)
    return c.json({ error: 'Failed to fetch users' }, 500)
  }
})

// Health check
app.get('/make-server-52dd49cb/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Test connection
app.get('/make-server-52dd49cb/test-connection', async (c) => {
  try {
    const testData = await kv.get('test_connection')
    await kv.set('test_connection', { timestamp: new Date().toISOString(), test: 'success' })
    
    return c.json({ 
      status: 'connected', 
      message: 'Supabase connection working',
      timestamp: new Date().toISOString(),
      kvStore: 'accessible'
    })
  } catch (error) {
    console.error('Connection test error:', error)
    return c.json({ 
      status: 'error', 
      message: 'Connection test failed',
      error: error.message 
    }, 500)
  }
})

Deno.serve(app.fetch)