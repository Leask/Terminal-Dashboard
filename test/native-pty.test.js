import test from 'node:test';
import assert from 'node:assert/strict';
import pty from 'node-pty';

// Exercise the installed native module and helper, which the server's mocked
// tests cannot verify. Never start the dashboard or contact monitored hosts.
test('native PTY runs a harmless local command', {
  skip: process.platform === 'win32',
  timeout: 5000,
}, async (t) => {
  const terminal = pty.spawn('/bin/echo', ['NATIVE_PTY_OK'], {
    name: 'xterm-256color',
    cols: 80,
    rows: 24,
    cwd: process.cwd(),
    env: process.env,
  });
  let output = '';
  let exited = false;
  const dataListener = terminal.onData((data) => { output += data; });
  let exitListener;
  t.after(() => {
    dataListener.dispose();
    exitListener?.dispose();
    if (!exited) {
      terminal.kill();
    }
  });

  const result = await new Promise((resolve) => {
    exitListener = terminal.onExit((event) => {
      exited = true;
      resolve(event);
    });
  });
  assert.equal(result.exitCode, 0);
  assert.equal(output.trim(), 'NATIVE_PTY_OK');
});
