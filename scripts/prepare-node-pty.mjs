import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// node-pty 1.1.0 ships its macOS prebuilt spawn-helper as 0644, including
// in the official npm tarball. It must be executable for posix_spawnp.
// Limit the workaround to that release and the current architecture.
if (process.platform === 'darwin') {
  const require = createRequire(import.meta.url);
  const packagePath = require.resolve('node-pty/package.json');
  const packageInfo = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const helperPath = path.join(
    path.dirname(packagePath),
    'prebuilds',
    `darwin-${process.arch}`,
    'spawn-helper',
  );

  // Source builds can legitimately have no prebuilt helper.
  if (packageInfo.version === '1.1.0' && fs.existsSync(helperPath)) {
    const helper = fs.lstatSync(helperPath);
    if (!helper.isFile()) {
      throw new Error('node-pty spawn-helper must be a regular file');
    }
    if ((helper.mode & 0o100) === 0) {
      // Preserve all existing bits; add only the current user's execute bit.
      fs.chmodSync(helperPath, helper.mode | 0o100);
      console.log('Prepared node-pty macOS spawn-helper for execution.');
    }
  }
}
