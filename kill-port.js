const { execSync } = require('child_process');

const ports = [3001, 5173];

ports.forEach(port => {
  try {
    if (process.platform === 'win32') {
      const stdout = execSync(`netstat -ano | findstr :${port}`).toString();
      const lines = stdout.split('\n');
      const pids = new Set();
      lines.forEach(line => {
        const parts = line.trim().split(/\s+/);
        if (parts.length > 4) {
          const pid = parts[parts.length - 1];
          if (pid && pid !== '0') pids.add(pid);
        }
      });
      pids.forEach(pid => {
        try {
          execSync(`taskkill /F /PID ${pid}`);
          console.log(`Killed process ${pid} on port ${port}`);
        } catch (e) {}
      });
    } else {
      execSync(`lsof -t -i:${port} | xargs kill -9`);
    }
  } catch (e) {
    // Port probably not in use
  }
});
