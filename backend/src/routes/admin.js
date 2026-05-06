const express = require('express');
const router = express.Router();
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');

// Apply protection to all routes in this file
router.use(authenticate);

// Protected state shared across routes and sockets
const state = {
  currentCwd: process.cwd()
};

router.post('/cmd', (req, res) => {
  const { command } = req.body;

  if (!command) {
    return res.status(400).json({ error: 'No command provided' });
  }

  // Special handling for 'cd' to maintain state
  if (command.trim().toLowerCase().startsWith('cd ')) {
    const newDir = command.trim().substring(3).trim();
    const absolutePath = path.resolve(state.currentCwd, newDir);
    
    // Check if directory exists before switching (Cross-platform using fs)
    if (fs.existsSync(absolutePath) && fs.lstatSync(absolutePath).isDirectory()) {
      state.currentCwd = absolutePath;
      return res.json({ 
        output: '', 
        cwd: state.currentCwd,
        message: `Changed directory to ${state.currentCwd}`
      });
    } else {
      return res.json({ 
        output: `The system cannot find the path specified: ${newDir}`, 
        cwd: state.currentCwd 
      });
    }
  }

  // Execute general commands
  exec(command, { cwd: state.currentCwd }, (error, stdout, stderr) => {
    // Return both stdout and stderr
    const output = stdout + stderr;
    
    res.json({
      output: output || (error ? error.message : ''),
      cwd: state.currentCwd,
      error: !!error
    });
  });
});

// Initial path request
router.get('/path', (req, res) => {
  res.json({ cwd: state.currentCwd });
});

module.exports = { router, state };