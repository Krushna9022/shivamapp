'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { 
  Plus, 
  Home, 
  Calendar, 
  BarChart3, 
  Sun, 
  Sunset, 
  Moon, 
  Edit2, 
  Trash2,
  Moon as MoonIcon,
  Sun as SunIcon
} from 'lucide-react'
import { useTheme } from "next-themes"
import { toast } from "sonner"

export default function App() {
  const [tasks, setTasks] = useState([])
  const [categories, setCategories] = useState([])
  const [activeTab, setActiveTab] = useState('home')
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const { theme, setTheme } = useTheme()

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'Personal',
    routineTime: 'morning',
    dueDate: ''
  })

  // Fetch tasks and categories on mount
  useEffect(() => {
    fetchTasks()
    fetchCategories()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const createTask = async () => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      })

      if (response.ok) {
        const createdTask = await response.json()
        setTasks(prev => [createdTask, ...prev])
        setIsAddDialogOpen(false)
        setNewTask({
          title: '',
          description: '',
          category: 'Personal',
          routineTime: 'morning',
          dueDate: ''
        })
        toast.success('Task created successfully!')
      } else {
        toast.error('Failed to create task')
      }
    } catch (error) {
      console.error('Error creating task:', error)
      toast.error('Failed to create task')
    }
  }

  const updateTask = async (taskId, updates) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        const updatedTask = await response.json()
        setTasks(prev => prev.map(task => task.id === taskId ? updatedTask : task))
        if (updates.completed !== undefined) {
          toast.success(updates.completed ? 'Task completed! 🎉' : 'Task marked as incomplete')
        } else {
          toast.success('Task updated successfully!')
        }
      }
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Failed to update task')
    }
  }

  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setTasks(prev => prev.filter(task => task.id !== taskId))
        toast.success('Task deleted successfully!')
      }
    } catch (error) {
      console.error('Error deleting task:', error)
      toast.error('Failed to delete task')
    }
  }

  const getCategoryIcon = (categoryName) => {
    const category = categories.find(cat => cat.name === categoryName)
    return category ? category.icon : '📝'
  }

  const getCategoryColor = (categoryName) => {
    const category = categories.find(cat => cat.name === categoryName)
    return category ? category.color : '#6B7280'
  }

  const getTasksByRoutineTime = (routineTime) => {
    return tasks.filter(task => task.routineTime === routineTime)
  }

  const getCompletionRate = () => {
    if (tasks.length === 0) return 0
    const completedTasks = tasks.filter(task => task.completed).length
    return Math.round((completedTasks / tasks.length) * 100)
  }

  const getRoutineTimeIcon = (time) => {
    switch (time) {
      case 'morning': return <Sun className="w-5 h-5 text-yellow-500" />
      case 'afternoon': return <Sunset className="w-5 h-5 text-orange-500" />
      case 'evening': return <Moon className="w-5 h-5 text-purple-500" />
      default: return <Sun className="w-5 h-5" />
    }
  }

  const openEditDialog = (task) => {
    setEditingTask(task)
    setNewTask({
      title: task.title,
      description: task.description,
      category: task.category,
      routineTime: task.routineTime,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
    })
    setIsEditDialogOpen(true)
  }

  const saveEditTask = async () => {
    if (!editingTask) return
    
    await updateTask(editingTask.id, newTask)
    setIsEditDialogOpen(false)
    setEditingTask(null)
    setNewTask({
      title: '',
      description: '',
      category: 'Personal',
      routineTime: 'morning',
      dueDate: ''
    })
  }

  const TaskCard = ({ task }) => (
    <Card className="mb-3 hover:shadow-md transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={task.completed}
            onCheckedChange={(checked) => updateTask(task.id, { completed: checked })}
            className="mt-1"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{getCategoryIcon(task.category)}</span>
              <h3 className={`font-semibold ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
                {task.title}
              </h3>
            </div>
            {task.description && (
              <p className={`text-sm text-muted-foreground mb-2 ${task.completed ? 'line-through' : ''}`}>
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge 
                variant="secondary" 
                style={{ backgroundColor: getCategoryColor(task.category) + '15', color: getCategoryColor(task.category) }}
              >
                {task.category}
              </Badge>
              {task.dueDate && (
                <Badge variant="outline" className="text-xs">
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openEditDialog(task)}
              className="h-8 w-8 p-0"
            >
              <Edit2 className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => deleteTask(task.id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const TaskDialog = ({ isOpen, onClose, onSave, title }) => (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {title === 'Add Task' ? 'Create a new task for your daily routine.' : 'Update your task details.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={newTask.title}
              onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter task title..."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={newTask.description}
              onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter task description..."
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select 
                value={newTask.category} 
                onValueChange={(value) => setNewTask(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.icon} {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Routine Time</Label>
              <Select 
                value={newTask.routineTime} 
                onValueChange={(value) => setNewTask(prev => ({ ...prev, routineTime: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">🌅 Morning</SelectItem>
                  <SelectItem value="afternoon">☀️ Afternoon</SelectItem>
                  <SelectItem value="evening">🌙 Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dueDate">Due Date (Optional)</Label>
            <Input
              id="dueDate"
              type="date"
              value={newTask.dueDate}
              onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={!newTask.title.trim()}>
            {title === 'Add Task' ? 'Create Task' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your tasks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">DR</span>
            </div>
            <div>
              <h1 className="font-bold text-xl">Daily Routine</h1>
              <p className="text-xs text-muted-foreground -mt-1">Task Manager</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9 p-0"
          >
            <SunIcon className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <MoonIcon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container pb-20 pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsContent value="home" className="mt-0 space-y-6">
            {/* Progress Overview */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Today's Progress</CardTitle>
                  <Badge variant="secondary" className="text-sm">
                    {tasks.filter(t => t.completed).length} / {tasks.length} tasks
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Progress value={getCompletionRate()} className="w-full" />
                  <p className="text-sm text-muted-foreground text-center">
                    {getCompletionRate()}% completed
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Daily Routine Sections */}
            {['morning', 'afternoon', 'evening'].map(routineTime => {
              const routineTasks = getTasksByRoutineTime(routineTime)
              return (
                <Card key={routineTime}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      {getRoutineTimeIcon(routineTime)}
                      <CardTitle className="text-lg capitalize">{routineTime} Routine</CardTitle>
                      <Badge variant="outline" className="ml-auto">
                        {routineTasks.length} tasks
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {routineTasks.length > 0 ? (
                      routineTasks.map(task => (
                        <TaskCard key={task.id} task={task} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <div className="text-4xl mb-2">{routineTime === 'morning' ? '🌅' : routineTime === 'afternoon' ? '☀️' : '🌙'}</div>
                        <p>No tasks for {routineTime}</p>
                        <p className="text-sm">Tap the + button to add your first task</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </TabsContent>

          <TabsContent value="calendar" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle>Calendar View</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Calendar view coming soon!</p>
                  <p className="text-sm">Track your tasks across days and weeks</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="mt-0">
            <div className="space-y-6">
              {/* Stats Overview */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{tasks.length}</div>
                      <p className="text-sm text-muted-foreground">Total Tasks</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{tasks.filter(t => t.completed).length}</div>
                      <p className="text-sm text-muted-foreground">Completed</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">{getCompletionRate()}%</div>
                      <p className="text-sm text-muted-foreground">Completion Rate</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Category Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Tasks by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {categories.map(category => {
                      const categoryTasks = tasks.filter(t => t.category === category.name)
                      const completedCategoryTasks = categoryTasks.filter(t => t.completed)
                      const categoryRate = categoryTasks.length > 0 ? Math.round((completedCategoryTasks.length / categoryTasks.length) * 100) : 0

                      return (
                        <div key={category.id} className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{category.icon}</span>
                            <div>
                              <p className="font-medium">{category.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {completedCategoryTasks.length} / {categoryTasks.length} tasks
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold" style={{ color: category.color }}>
                              {categoryRate}%
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Floating Add Button */}
      <Button
        onClick={() => setIsAddDialogOpen(true)}
        className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg"
        size="lg"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container">
          <div className="flex items-center justify-around py-2">
            <Button
              variant={activeTab === 'home' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('home')}
              className="flex-col gap-1 h-auto py-2 px-4"
            >
              <Home className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </Button>
            <Button
              variant={activeTab === 'calendar' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('calendar')}
              className="flex-col gap-1 h-auto py-2 px-4"
            >
              <Calendar className="w-5 h-5" />
              <span className="text-xs">Calendar</span>
            </Button>
            <Button
              variant={activeTab === 'stats' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('stats')}
              className="flex-col gap-1 h-auto py-2 px-4"
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-xs">Stats</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Add Task Dialog */}
      <TaskDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSave={createTask}
        title="Add Task"
      />

      {/* Edit Task Dialog */}
      <TaskDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={saveEditTask}
        title="Edit Task"
      />
    </div>
  )
}