import React, { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/issues';

export default function App() {
  // Application State
  const [issues, setIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  
  // Modals & Form State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState(null);
  
  // Form values (New Issue)
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  
  // Form values (Edit Issue)
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState('medium');
  const [editStatus, setEditStatus] = useState('open');

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Add Toast helper
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch issues from API
  const fetchIssues = async () => {
    setIsLoading(true);
    try {
      // Fetch from FastAPI endpoint
      const response = await fetch(`${API_BASE_URL}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setIssues(data);
    } catch (err) {
      console.error('API connection error:', err);
      addToast('Failed to fetch issues. Is the backend server running?', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  // Create new issue
  const handleCreateIssue = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) {
      addToast('Please fill in all fields', 'error');
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          desc: newDesc,
          priority: newPriority,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail?.[0]?.msg || 'Error creating issue');
      }

      const created = await response.json();
      setIssues((prev) => [...prev, created]);
      addToast('Issue created successfully!');
      
      // Reset form
      setNewTitle('');
      setNewDesc('');
      setNewPriority('medium');
      setIsCreateOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to create issue', 'error');
    }
  };

  // Update existing issue status directly
  const handleStatusChange = async (issue, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${issue.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: issue.title,
          desc: issue.desc,
          priority: issue.priority,
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error('Error updating issue status');
      }

      const updated = await response.json();
      setIssues((prev) => prev.map((item) => (item.id === issue.id ? updated : item)));
      addToast(`Status updated to: ${newStatus.replace('_', ' ')}`);
    } catch (err) {
      addToast('Failed to update status', 'error');
    }
  };

  // Update whole issue from modal
  const handleUpdateIssue = async (e) => {
    e.preventDefault();
    if (!editTitle.trim() || !editDesc.trim()) {
      addToast('Please fill in all fields', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/${editingIssue.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          desc: editDesc,
          priority: editPriority,
          status: editStatus,
        }),
      });

      if (!response.ok) {
        throw new Error('Error updating issue');
      }

      const updated = await response.json();
      setIssues((prev) => prev.map((item) => (item.id === editingIssue.id ? updated : item)));
      addToast('Issue updated successfully!');
      setEditingIssue(null);
    } catch (err) {
      addToast('Failed to update issue', 'error');
    }
  };

  // Delete issue
  const handleDeleteIssue = async (id, e) => {
    e.stopPropagation(); // Stop from opening the edit modal if clicking card delete
    if (!window.confirm('Are you sure you want to delete this issue?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Error deleting issue');
      }

      setIssues((prev) => prev.filter((item) => item.id !== id));
      addToast('Issue deleted successfully!');
    } catch (err) {
      addToast('Failed to delete issue', 'error');
    }
  };

  // Open edit modal and populate values
  const openEditModal = (issue) => {
    setEditingIssue(issue);
    setEditTitle(issue.title);
    setEditDesc(issue.desc);
    setEditPriority(issue.priority);
    setEditStatus(issue.status);
  };

  // Filtering Logic
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.desc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || issue.priority === priorityFilter;
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    
    return matchesSearch && matchesPriority && matchesStatus;
  });

  // Calculate Statistics
  const totalCount = issues.length;
  const openCount = issues.filter((i) => i.status === 'open').length;
  const progressCount = issues.filter((i) => i.status === 'in_progress').length;
  const closedCount = issues.filter((i) => i.status === 'closed').length;

  // Render Issue Card Helper
  const renderIssueCard = (issue) => {
    return (
      <div
        key={issue.id}
        className={`issue-card status-${issue.status} priority-${issue.priority}`}
        onClick={() => openEditModal(issue)}
      >
        <div className="card-header">
          <span className={`priority-badge ${issue.priority}`}>
            {issue.priority}
          </span>
          <button
            className="action-icon-btn delete"
            onClick={(e) => handleDeleteIssue(issue.id, e)}
            title="Delete issue"
          >
            <svg style={{ width: '14px', height: '14px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
            </svg>
          </button>
        </div>
        
        <h4 className="card-title">{issue.title}</h4>
        <p className="card-desc">{issue.desc}</p>
        
        <div className="card-footer" onClick={(e) => e.stopPropagation()}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status:</span>
          <select
            className="card-status-select"
            value={issue.status}
            onChange={(e) => handleStatusChange(issue, e.target.value)}
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="brand-section">
          <div className="brand-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
          </div>
          <div className="brand-title-group">
            <h1>Apex Tracker</h1>
            <p>High Performance Issue Tracking API Client</p>
          </div>
        </div>
        
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={fetchIssues} title="Refresh data">
            <svg style={{ width: '16px', height: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
            </svg>
            Sync
          </button>
          <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
            <svg style={{ width: '16px', height: '16px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
            New Issue
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">
            <svg style={{ width: '24px', height: '24px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Issues</span>
            <span className="stat-val">{totalCount}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon open">
            <svg style={{ width: '24px', height: '24px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Open</span>
            <span className="stat-val">{openCount}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon in-progress">
            <svg style={{ width: '24px', height: '24px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">In Progress</span>
            <span className="stat-val">{progressCount}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon closed">
            <svg style={{ width: '24px', height: '24px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
            </svg>
          </div>
          <div className="stat-info">
            <span className="stat-label">Closed</span>
            <span className="stat-val">{closedCount}</span>
          </div>
        </div>
      </section>

      {/* Controls / Filter Bar */}
      <section className="controls-bar">
        <div className="filters-group">
          {/* Search bar */}
          <div className="search-wrapper">
            <span className="search-icon">
              <svg style={{ width: '18px', height: '18px', fill: 'currentColor' }} viewBox="0 0 24 24">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 5 9.5 7.01 14 9.5 14z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by title or description..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Priority filter */}
          <select
            className="select-filter"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          {/* Status filter (used for list view or filtering kanban) */}
          <select
            className="select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* View Toggle */}
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
            onClick={() => setViewMode('kanban')}
          >
            <svg style={{ width: '14px', height: '14px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M4 18h16v-2H4v2zm0-5h16v-2H4v2zm0-7v2h16V6H4z" stroke="currentColor" strokeWidth="1" />
            </svg>
            Kanban
          </button>
          <button
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <svg style={{ width: '14px', height: '14px', fill: 'currentColor' }} viewBox="0 0 24 24">
              <path d="M4 14h4v-4H4v4zm0 5h4v-4H4v4zM4 9h4V5H4v4zm5 5h12v-4H9v4zm0 5h12v-4H9v4zM9 5v4h12V5H9z" />
            </svg>
            Table List
          </button>
        </div>
      </section>

      {/* Main Board Content */}
      <main className="dashboard-content">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
            Loading issues from Apex API...
          </div>
        ) : viewMode === 'kanban' ? (
          /* Kanban View */
          <div className="kanban-board">
            {/* Open Column */}
            <div className="kanban-col">
              <div className="col-header open">
                <div className="col-title-group">
                  <h3>Open</h3>
                  <span className="col-count">
                    {filteredIssues.filter((i) => i.status === 'open').length}
                  </span>
                </div>
              </div>
              <div className="cards-container">
                {filteredIssues.filter((i) => i.status === 'open').length === 0 ? (
                  <div className="no-issues-placeholder">No open issues</div>
                ) : (
                  filteredIssues
                    .filter((i) => i.status === 'open')
                    .map((issue) => renderIssueCard(issue))
                )}
              </div>
            </div>

            {/* In Progress Column */}
            <div className="kanban-col">
              <div className="col-header in-progress">
                <div className="col-title-group">
                  <h3>In Progress</h3>
                  <span className="col-count">
                    {filteredIssues.filter((i) => i.status === 'in_progress').length}
                  </span>
                </div>
              </div>
              <div className="cards-container">
                {filteredIssues.filter((i) => i.status === 'in_progress').length === 0 ? (
                  <div className="no-issues-placeholder">No in-progress issues</div>
                ) : (
                  filteredIssues
                    .filter((i) => i.status === 'in_progress')
                    .map((issue) => renderIssueCard(issue))
                )}
              </div>
            </div>

            {/* Closed Column */}
            <div className="kanban-col">
              <div className="col-header closed">
                <div className="col-title-group">
                  <h3>Closed</h3>
                  <span className="col-count">
                    {filteredIssues.filter((i) => i.status === 'closed').length}
                  </span>
                </div>
              </div>
              <div className="cards-container">
                {filteredIssues.filter((i) => i.status === 'closed').length === 0 ? (
                  <div className="no-issues-placeholder">No closed issues</div>
                ) : (
                  filteredIssues
                    .filter((i) => i.status === 'closed')
                    .map((issue) => renderIssueCard(issue))
                )}
              </div>
            </div>
          </div>
        ) : (
          /* List Table View */
          <div className="list-view-container">
            {filteredIssues.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No issues match the selected filters.
              </div>
            ) : (
              <table className="list-table">
                <thead>
                  <tr>
                    <th>Title & Description</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} onClick={() => openEditModal(issue)} style={{ cursor: 'pointer' }}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                          {issue.title}
                        </div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {issue.desc}
                        </div>
                      </td>
                      <td>
                        <span className={`priority-badge ${issue.priority}`}>
                          {issue.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${issue.status}`}>
                          {issue.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <div className="card-actions" style={{ justifyContent: 'flex-end' }}>
                          <select
                            className="card-status-select"
                            value={issue.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStatusChange(issue, e.target.value)}
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="closed">Closed</option>
                          </select>
                          <button
                            className="action-icon-btn delete"
                            onClick={(e) => handleDeleteIssue(issue.id, e)}
                            title="Delete issue"
                          >
                            <svg style={{ width: '14px', height: '14px', fill: 'currentColor' }} viewBox="0 0 24 24">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>



      {/* Create Issue Modal */}
      {isCreateOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Create Issue</h2>
              <button className="modal-close" onClick={() => setIsCreateOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleCreateIssue}>
              <div className="form-group">
                <label className="form-label">Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Broken navigation link"
                  className="form-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  required
                  placeholder="Provide details about the bug or feature request..."
                  className="form-textarea"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <div className="priority-radio-group">
                  <label className={`priority-radio-card low ${newPriority === 'low' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="priority"
                      value="low"
                      checked={newPriority === 'low'}
                      onChange={() => setNewPriority('low')}
                    />
                    <span className="radio-label">Low</span>
                  </label>
                  <label className={`priority-radio-card medium ${newPriority === 'medium' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="priority"
                      value="medium"
                      checked={newPriority === 'medium'}
                      onChange={() => setNewPriority('medium')}
                    />
                    <span className="radio-label">Medium</span>
                  </label>
                  <label className={`priority-radio-card high ${newPriority === 'high' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="priority"
                      value="high"
                      checked={newPriority === 'high'}
                      onChange={() => setNewPriority('high')}
                    />
                    <span className="radio-label">High</span>
                  </label>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit/Update Issue Modal */}
      {editingIssue && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Edit Issue</h2>
              <button className="modal-close" onClick={() => setEditingIssue(null)}>&times;</button>
            </div>
            
            <form onSubmit={handleUpdateIssue}>
              <div className="form-group">
                <label className="form-label">Issue Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Broken navigation link"
                  className="form-input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  required
                  placeholder="Provide details about the bug..."
                  className="form-textarea"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <div className="priority-radio-group">
                  <label className={`priority-radio-card low ${editPriority === 'low' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="edit-priority"
                      value="low"
                      checked={editPriority === 'low'}
                      onChange={() => setEditPriority('low')}
                    />
                    <span className="radio-label">Low</span>
                  </label>
                  <label className={`priority-radio-card medium ${editPriority === 'medium' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="edit-priority"
                      value="medium"
                      checked={editPriority === 'medium'}
                      onChange={() => setEditPriority('medium')}
                    />
                    <span className="radio-label">Medium</span>
                  </label>
                  <label className={`priority-radio-card high ${editPriority === 'high' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="edit-priority"
                      value="high"
                      checked={editPriority === 'high'}
                      onChange={() => setEditPriority('high')}
                    />
                    <span className="radio-label">High</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-input"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingIssue(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span className="toast-message">{toast.message}</span>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>&times;</button>
          </div>
        ))}
      </div>
    </div>
  );
}
