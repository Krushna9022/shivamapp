import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  return db
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Tasks CRUD endpoints
    
    // GET /api/tasks - Get all tasks
    if (route === '/tasks' && method === 'GET') {
      const tasks = await db.collection('tasks')
        .find({})
        .sort({ createdAt: -1 })
        .toArray()

      const cleanedTasks = tasks.map(({ _id, ...rest }) => rest)
      return handleCORS(NextResponse.json(cleanedTasks))
    }

    // POST /api/tasks - Create a new task
    if (route === '/tasks' && method === 'POST') {
      const body = await request.json()
      
      if (!body.title) {
        return handleCORS(NextResponse.json(
          { error: "title is required" }, 
          { status: 400 }
        ))
      }

      const task = {
        id: uuidv4(),
        title: body.title,
        description: body.description || '',
        category: body.category || 'Personal',
        routineTime: body.routineTime || 'morning', // morning, afternoon, evening
        dueDate: body.dueDate || null,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('tasks').insertOne(task)
      const { _id, ...cleanTask } = task
      return handleCORS(NextResponse.json(cleanTask))
    }

    // PUT /api/tasks/{id} - Update a task
    if (route.startsWith('/tasks/') && method === 'PUT') {
      const taskId = path[1]
      const body = await request.json()

      const updateData = {
        ...body,
        updatedAt: new Date()
      }
      delete updateData.id // Don't allow ID updates

      const result = await db.collection('tasks').updateOne(
        { id: taskId },
        { $set: updateData }
      )

      if (result.matchedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: "Task not found" }, 
          { status: 404 }
        ))
      }

      const updatedTask = await db.collection('tasks').findOne({ id: taskId })
      const { _id, ...cleanTask } = updatedTask
      return handleCORS(NextResponse.json(cleanTask))
    }

    // DELETE /api/tasks/{id} - Delete a task
    if (route.startsWith('/tasks/') && method === 'DELETE') {
      const taskId = path[1]

      const result = await db.collection('tasks').deleteOne({ id: taskId })

      if (result.deletedCount === 0) {
        return handleCORS(NextResponse.json(
          { error: "Task not found" }, 
          { status: 404 }
        ))
      }

      return handleCORS(NextResponse.json({ message: "Task deleted successfully" }))
    }

    // Categories endpoint - GET /api/categories
    if (route === '/categories' && method === 'GET') {
      const defaultCategories = [
        { id: 'work', name: 'Work', color: '#3B82F6', icon: '💼' },
        { id: 'personal', name: 'Personal', color: '#10B981', icon: '🏠' },
        { id: 'health', name: 'Health', color: '#EF4444', icon: '❤️' },
        { id: 'learning', name: 'Learning', color: '#8B5CF6', icon: '📚' },
        { id: 'finance', name: 'Finance', color: '#F59E0B', icon: '💰' },
        { id: 'social', name: 'Social', color: '#EC4899', icon: '👥' }
      ]
      return handleCORS(NextResponse.json(defaultCategories))
    }

    // Root endpoint
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ message: "Daily Task & Routine App API" }))
    }

    // Route not found
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` }, 
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    ))
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute