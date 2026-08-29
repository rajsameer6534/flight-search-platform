const { spawn } = require('child_process');
const path = require('path');

const backendDir = path.join(__dirname, 'backend');
const frontendDir = path.join(__dirname, 'frontend');

console.log('===========================================================');
console.log('✈️  Starting SkyMatrix Full-Stack Flight Platform...');
console.log('===========================================================');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Spawn Backend
console.log('🚀 Launching Backend API on http://localhost:5000 ...');
const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: true,
});

// Spawn Frontend
console.log('🌐 Launching Frontend UI on http://localhost:3000 ...');
const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: frontendDir,
  stdio: 'inherit',
  shell: true,
});

function shutdown() {
  console.log('\n🛑 Stopping SkyMatrix services...');
  backend.kill();
  frontend.kill();
  process.exit();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
