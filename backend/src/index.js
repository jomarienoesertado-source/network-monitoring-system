const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Attach io to app for use in routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'Capitol NetMon API is running!',
    version: '1.0.0'
  });
});

// Routes
// Routes
// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/devices', require('./routes/devices'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/buildings', require('./routes/buildings'));
app.use('/api/diagram', require('./routes/diagram'));
const { router: adminRouter, state: adminState } = require('./routes/admin');
app.use('/api/admin', adminRouter);

// Socket.IO connection
const { spawn } = require('child_process');
const jwt = require('jsonwebtoken');
const path = require('path');

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  // Each connection gets its own session state
  let activeProcess = null;

  socket.on('admin_run_command', (data) => {
    const { command, token } = data;

    // 1. Verify Authentication
    try {
      jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      socket.emit('admin_output', '\r\nSession expired. Please refresh and login again.\r\n');
      return;
    }

    if (!command) return;

    // 2. Handle 'cd' command locally
    const trimmedCmd = command.trim();
    if (trimmedCmd.toLowerCase().startsWith('cd ')) {
      const newDir = trimmedCmd.substring(3).trim();
      const absolutePath = path.resolve(adminState.currentCwd, newDir);
      const fs = require('fs');
      
      if (fs.existsSync(absolutePath) && fs.lstatSync(absolutePath).isDirectory()) {
        adminState.currentCwd = absolutePath;
        socket.emit('admin_cwd_updated', adminState.currentCwd);
        socket.emit('admin_command_done');
      } else {
        socket.emit('admin_output', `The system cannot find the path specified: ${newDir}\r\n`);
        socket.emit('admin_command_done');
      }
      return;
    }

    // 3. Execute general commands using spawn
    activeProcess = spawn(command, { 
      shell: true, 
      cwd: adminState.currentCwd,
      env: process.env 
    });

    activeProcess.stdout.on('data', (chunk) => {
      socket.emit('admin_output', chunk.toString());
    });

    activeProcess.stderr.on('data', (chunk) => {
      socket.emit('admin_output', chunk.toString());
    });

    activeProcess.on('error', (err) => {
      socket.emit('admin_output', `Error: ${err.message}\r\n`);
    });

    activeProcess.on('close', (code) => {
      activeProcess = null;
      socket.emit('admin_command_done', code);
    });
  });

  socket.on('admin_kill_command', () => {
    if (activeProcess) {
      // Use taskkill on Windows to ensure child processes are also cleaned up
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', activeProcess.pid, '/f', '/t']);
      } else {
        activeProcess.kill('SIGINT');
      }
      socket.emit('admin_output', '^C\r\n');
      activeProcess = null;
    }
  });

  socket.on('disconnect', () => {
    if (activeProcess) {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', activeProcess.pid, '/f', '/t']);
      } else {
        activeProcess.kill();
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

// Start server
// Import ping service
const { startPingService } = require('./services/pingService');

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

  // Start pinging devices after server is ready
  startPingService(io);
});