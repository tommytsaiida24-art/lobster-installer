#!/usr/bin/env node
/**
 * 🦞 Lobster Installer - Backend Server (MVP)
 * 
 * 簡易龍蝦安裝程式 - 後端伺服器
 * 提供 REST API 執行 WSL 和 OpenClaw 命令
 */

import express from 'express';
import { spawn, execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PORT = 18790;
const ROOT = join(__dirname, '..', 'frontend');

const app = express();
app.use(express.json());
app.use(express.static(ROOT));

// Store running processes
let openclawProcess = null;
let installProcess = null;

// ============ Helper Functions ============

function runCommand(command, cwd = null) {
  return new Promise((resolve, reject) => {
    try {
      const result = execSync(command, {
        encoding: 'utf-8',
        cwd,
        timeout: 30000,
        shell: true,
        stdio: ['pipe', 'pipe', 'pipe']
      });
      resolve({ success: true, stdout: result, stderr: '' });
    } catch (error) {
      resolve({
        success: false,
        stdout: error.stdout || '',
        stderr: error.stderr || error.message
      });
    }
  });
}

function runCommandStream(command, onData, onError) {
  const isWindows = process.platform === 'win32';
  const shell = isWindows ? 'powershell.exe' : '/bin/bash';
  const args = isWindows ? ['-Command', command] : ['-c', command];

  const child = spawn(shell, args, {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  child.stdout.on('data', (data) => onData(data.toString()));
  child.stderr.on('data', (data) => onError(data.toString()));

  return child;
}

function parseStatusOutput(output) {
  const lines = output.trim().split('\n');
  const status = {
    wsl: false,
    node: false,
    nodeVersion: null,
    openclaw: false,
    openclawVersion: null,
    openclawRunning: false,
    defaultModel: null,
    telegramConnected: false
  };

  for (const line of lines) {
    const l = line.toLowerCase();
    
    if (l.includes('wsl detected') || l.includes('wsl')) status.wsl = true;
    if (l.includes('node')) {
      status.node = true;
      const v = line.match(/v(\d+\.\d+\.\d+)/);
      if (v) status.nodeVersion = v[1];
    }
    if (l.includes('openclaw')) {
      status.openclaw = true;
      const v = line.match(/(\d+\.\d+\.\d+)/);
      if (v) status.openclawVersion = v[1];
    }
    if (l.includes('running') || l.includes('gateway')) status.openclawRunning = true;
  }

  return status;
}

// ============ API Routes ============

// Get current status
app.get('/api/status', async (req, res) => {
  const status = {
    wsl: { installed: false, version: null },
    node: { installed: false, version: null },
    openclaw: { installed: false, version: null },
    openclawRunning: false,
    defaultModel: null,
    telegram: { connected: false }
  };

  // Check WSL
  const wslCheck = await runCommand('wsl --status 2>/dev/null || wsl -e bash -c "echo WSL_OK" 2>/dev/null || echo "NO_WSL"');
  if (wslCheck.stdout.includes('WSL_OK') || wslCheck.success) {
    status.wsl.installed = true;
    const verMatch = wslCheck.stdout.match(/(\d+\.\d+\.\d+)/);
    if (verMatch) status.wsl.version = verMatch[1];
  }

  // Check Node.js in WSL
  const nodeCheck = await runCommand('wsl -e node --version 2>/dev/null || node --version 2>/dev/null || echo "NO_NODE"');
  if (!nodeCheck.stdout.includes('NO_NODE')) {
    status.node.installed = true;
    const v = nodeCheck.stdout.trim().match(/v(\d+\.\d+\.\d+)/);
    if (v) status.node.version = v[1];
  }

  // Check OpenClaw
  const openclawCheck = await runCommand('wsl -e openclaw --version 2>/dev/null || openclaw --version 2>/dev/null || echo "NO_OPENCLAW"');
  if (!openclawCheck.stdout.includes('NO_OPENCLAW')) {
    status.openclaw.installed = true;
    const v = openclawCheck.stdout.match(/(\d+\.\d+\.\d+)/);
    if (v) status.openclaw.version = v[1];
  }

  // Check if OpenClaw is running (gateway port check)
  const gatewayCheck = await runCommand('wsl -e bash -c "curl -s http://localhost:18789/health 2>/dev/null" || curl -s http://localhost:18789/health 2>/dev/null || echo "NO_GATEWAY"');
  status.openclawRunning = !gatewayCheck.stdout.includes('NO_GATEWAY') && gatewayCheck.stdout.length > 0;

  // Get model status if openclaw is running
  if (status.openclawRunning) {
    const modelCheck = await runCommand('wsl -e openclaw models status 2>/dev/null || openclaw models status 2>/dev/null');
    const modelMatch = modelCheck.stdout.match(/Default\s*:\s*(.+)/);
    if (modelMatch) status.defaultModel = modelMatch[1].trim();
  }

  res.json(status);
});

// Run WSL install
app.post('/api/wsl/install', (req, res) => {
  res.json({ success: true, message: '請手動在系統管理員 PowerShell 中執行: wsl --install，然後重啟電腦' });
});

// Install OpenClaw
app.post('/api/openclaw/install', (req, res) => {
  const logs = [];

  const child = runCommandStream(
    'curl -fsSL https://openclaw.ai/install.sh | bash',
    (data) => {
      logs.push({ type: 'stdout', data });
      io.emit('install-log', { type: 'stdout', data });
    },
    (data) => {
      logs.push({ type: 'stderr', data });
      io.emit('install-log', { type: 'stderr', data });
    }
  );

  child.on('close', (code) => {
    res.json({
      success: code === 0,
      exitCode: code,
      logs: logs.join('')
    });
  });

  child.on('error', (err) => {
    res.status(500).json({ success: false, error: err.message });
  });
});

// Start OpenClaw
app.post('/api/openclaw/start', (req, res) => {
  if (openclawProcess) {
    return res.json({ success: false, message: 'OpenClaw 已经在运行' });
  }

  try {
    const child = spawn('wsl', ['-e', 'openclaw', 'gateway', 'start'], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    openclawProcess = child;

    child.stdout.on('data', (data) => {
      console.log('[OpenClaw]', data.toString().trim());
    });

    child.stderr.on('data', (data) => {
      console.error('[OpenClaw Error]', data.toString().trim());
    });

    child.on('close', (code) => {
      openclawProcess = null;
      console.log('[OpenClaw] Process exited with code', code);
    });

    // Give it a moment to start
    setTimeout(() => {
      res.json({ success: true, message: 'OpenClaw 启动中...' });
    }, 1000);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Stop OpenClaw
app.post('/api/openclaw/stop', (req, res) => {
  if (!openclawProcess) {
    return res.json({ success: false, message: 'OpenClaw 没有在运行' });
  }

  openclawProcess.kill();
  openclawProcess = null;
  res.json({ success: true, message: 'OpenClaw 已停止' });
});

// Run any WSL command
app.post('/api/wsl/command', (req, res) => {
  const { command } = req.body;
  if (!command) {
    return res.status(400).json({ success: false, error: 'No command provided' });
  }

  runCommand(`wsl -e ${command}`)
    .then((result) => res.json(result))
    .catch((err) => res.status(500).json({ success: false, error: err.message }));
});

// Simple WebSocket for real-time logs
import { createServer } from 'http';
import { Server } from 'socket.io';

const httpServer = createServer(app);
const io = new Server(httpServer);

io.on('connection', (socket) => {
  console.log('[Socket] Client connected');
});

// Start server
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║   🦞 Lobster Installer MVP                        ║
║   http://localhost:${PORT}                          ║
║   http://0.0.0.0:${PORT}                            ║
║                                                   ║
║   關閉伺服器: Ctrl+C                              ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

export { app, io };
