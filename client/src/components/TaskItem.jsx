import toast from 'react-hot-toast';

function TaskItem({ task, onTaskUpdated, onTaskDeleted }) {
  const handleToggle = async () => {
    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: 'PUT',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update task');
      }

      toast.success(data.completed ? 'Task marked as completed' : 'Task marked as pending');
      onTaskUpdated(data);
    } catch (error) {
      toast.error(error.message || 'Error updating task');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete task');
      }

      toast.success('Task deleted successfully');
      onTaskDeleted(task._id);
    } catch (error) {
      toast.error(error.message || 'Error deleting task');
    }
  };

  return (
    <div className="task-item">
      <div className="task-header">
        <div 
          className={`task-checkbox ${task.completed ? 'completed' : ''}`}
          onClick={handleToggle}
          title={task.completed ? 'Mark as pending' : 'Mark as completed'}
        >
          {task.completed && (
            <svg viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 5L4.5 8.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        
        <div className="task-content">
          <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className={`task-description ${task.completed ? 'completed' : ''}`}>
              {task.description}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', borderTop: '1px solid #f3f4f6', paddingTop: '0.75rem' }}>
        <span className={`task-badge ${task.completed ? 'completed' : 'pending'}`}>
          {task.completed ? 'Completed' : 'Pending'}
        </span>

        <div className="task-actions">
          <button 
            onClick={handleToggle}
            className={`btn btn-sm ${task.completed ? 'btn-secondary' : 'btn-primary'}`}
          >
            {task.completed ? 'Mark Pending' : 'Complete'}
          </button>
          
          <button 
            onClick={handleDelete}
            className="btn btn-sm btn-danger"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskItem;
