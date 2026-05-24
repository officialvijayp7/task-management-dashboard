const { sql, getPool } = require('../config/db');

// GET all tasks (admin sees all, user sees own)
const getAllTasks = async (req, res) => {
  try {
    const pool = await getPool();
    const { search, priority, status } = req.query;

    let query = `SELECT * FROM Tasks WHERE 1=1`;
    const inputs = [];

    // Role-based filter
    if (req.user.role !== 'admin') {
      query += ` AND AssignedTo = @username`;
      inputs.push({ name: 'username', type: sql.NVarChar, value: req.user.username });
    }

    // Search filter
    if (search) {
      query += ` AND (Title LIKE @search OR Description LIKE @search)`;
      inputs.push({ name: 'search', type: sql.NVarChar, value: `%${search}%` });
    }

    // Priority filter
    if (priority && priority !== 'All') {
      query += ` AND Priority = @priority`;
      inputs.push({ name: 'priority', type: sql.NVarChar, value: priority });
    }

    // Status filter
    if (status && status !== 'All') {
      query += ` AND Status = @status`;
      inputs.push({ name: 'status', type: sql.NVarChar, value: status });
    }

    query += ` ORDER BY CreatedAt DESC`;

    const request = pool.request();
    inputs.forEach(i => request.input(i.name, i.type, i.value));

    const result = await request.query(query);
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error('getAllTasks error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch tasks.', error: err.message });
  }
};

// GET task by ID
const getTaskById = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM Tasks WHERE Id = @id');

    if (!result.recordset.length)
      return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = result.recordset[0];

    // Non-admin can only view own tasks
    if (req.user.role !== 'admin' && task.AssignedTo !== req.user.username)
      return res.status(403).json({ success: false, message: 'Access denied.' });

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch task.', error: err.message });
  }
};

// POST create task
const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, status } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({ success: false, message: 'Title and due date are required.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('title', sql.NVarChar, title)
      .input('description', sql.NVarChar, description || '')
      .input('priority', sql.NVarChar, priority || 'Medium')
      .input('dueDate', sql.Date, dueDate)
      .input('status', sql.NVarChar, status || 'Todo')
      .input('assignedTo', sql.NVarChar, req.user.username)
      .input('role', sql.NVarChar, req.user.role)
      .query(`
        INSERT INTO Tasks (Title, Description, Priority, DueDate, Status, AssignedTo, Role)
        OUTPUT INSERTED.*
        VALUES (@title, @description, @priority, @dueDate, @status, @assignedTo, @role)
      `);

    res.status(201).json({ success: true, message: 'Task created successfully.', data: result.recordset[0] });
  } catch (err) {
    console.error('createTask error:', err);
    res.status(500).json({ success: false, message: 'Failed to create task.', error: err.message });
  }
};

// PUT update task
const updateTask = async (req, res) => {
  try {
    const pool = await getPool();
    const existing = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM Tasks WHERE Id = @id');

    if (!existing.recordset.length)
      return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = existing.recordset[0];
    if (req.user.role !== 'admin' && task.AssignedTo !== req.user.username)
      return res.status(403).json({ success: false, message: 'Access denied.' });

    const { title, description, priority, dueDate, status } = req.body;

    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('title', sql.NVarChar, title || task.Title)
      .input('description', sql.NVarChar, description ?? task.Description)
      .input('priority', sql.NVarChar, priority || task.Priority)
      .input('dueDate', sql.Date, dueDate || task.DueDate)
      .input('status', sql.NVarChar, status || task.Status)
      .input('updatedAt', sql.DateTime, new Date())
      .query(`
        UPDATE Tasks
        SET Title=@title, Description=@description, Priority=@priority,
            DueDate=@dueDate, Status=@status, UpdatedAt=@updatedAt
        OUTPUT INSERTED.*
        WHERE Id=@id
      `);

    res.json({ success: true, message: 'Task updated successfully.', data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update task.', error: err.message });
  }
};

// DELETE task
const deleteTask = async (req, res) => {
  try {
    const pool = await getPool();
    const existing = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('SELECT * FROM Tasks WHERE Id = @id');

    if (!existing.recordset.length)
      return res.status(404).json({ success: false, message: 'Task not found.' });

    const task = existing.recordset[0];
    if (req.user.role !== 'admin' && task.AssignedTo !== req.user.username)
      return res.status(403).json({ success: false, message: 'Access denied.' });

    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('DELETE FROM Tasks WHERE Id = @id');

    res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete task.', error: err.message });
  }
};

// GET task stats (for dashboard)
const getStats = async (req, res) => {
  try {
    const pool = await getPool();
    let whereClause = req.user.role === 'admin' ? '' : `WHERE AssignedTo = '${req.user.username}'`;

    const result = await pool.request().query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN Status = 'Todo' THEN 1 ELSE 0 END) as todo,
        SUM(CASE WHEN Status = 'InProgress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN Priority = 'High' THEN 1 ELSE 0 END) as highPriority
      FROM Tasks ${whereClause}
    `);

    res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats.', error: err.message });
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask, getStats };
