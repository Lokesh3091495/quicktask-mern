import { useState, useEffect } from 'react';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import toast from 'react-hot-toast';

function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'completed'
  const [isLoading, setIsLoading] = useState(true);

  const fetchTasks = async (currentFilter = filter) => {
    setIsLoading(true);
    try {
      let url = '/api/tasks';
      if (currentFilter === 'pending') {
        url += '?completed=false';
      } else if (currentFilter === 'completed') {
        url += '?completed=true';
      }

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch tasks');
      }

      setTasks(data);
    } catch (error) {
      toast.error(error.message || 'Error loading tasks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(filter);
  }, [filter]);

  const handleTaskCreated = (newTask) => {
    if (filter === 'all' || (filter === 'pending' && !newTask.completed) || (filter === 'completed' && newTask.completed)) {
      setTasks([newTask, ...tasks]);
    }
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks(tasks.map(task => {
      if (task._id === updatedTask._id) {
        return updatedTask;
      }
      return task;
    }).filter(task => {
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      return true;
    }));
  };

  const handleTaskDeleted = (taskId) => {
    setTasks(tasks.filter(task => task._id !== taskId));
  };

  return (
    <div className="task-manager">
      <header className="header">
        <div className="header-content">
          <h1>
            <span className="header-icon">✓</span> QuickTask
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Simple & efficient task management
          </p>
        </div>
      </header>

      <main className="main-content">
        <TaskForm onTaskCreated={handleTaskCreated} />

        <div className="filter-bar">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Tasks
          </button>
          <button 
            className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button 
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <p>Loading tasks...</p>
          </div>
        ) : (
          <TaskList 
            tasks={tasks} 
            onTaskUpdated={handleTaskUpdated} 
            onTaskDeleted={handleTaskDeleted} 
          />
        )}
      </main>
    </div>
  );
}

export default TaskManager;
