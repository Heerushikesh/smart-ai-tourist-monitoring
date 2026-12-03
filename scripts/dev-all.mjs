import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

const backend = spawn('node', ['server/index.js'], {
  stdio: 'inherit',
  shell: isWin,
});

const frontend = spawn('npm', ['run', 'dev'], {
  stdio: 'inherit',
  shell: isWin,
});

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

backend.on('exit', (code) => {
  if (code !== 0) {
    console.error(`[dev:all] Backend exited with code ${code}`);
  }
});

frontend.on('exit', (code) => {
  if (code !== 0) {
    console.error(`[dev:all] Frontend exited with code ${code}`);
  }
});
