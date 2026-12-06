// Installs CocoaPods after `npm install` so `npm run ios` works on a fresh clone.
const { execSync } = require('node:child_process');

if (process.platform !== 'darwin' || process.env.CI) {
  process.exit(0);
}

try {
  execSync('bundle install && bundle exec pod install', { cwd: 'ios', stdio: 'inherit' });
} catch {
  console.warn('Pod install failed. Run `npm run pods` manually.');
}
