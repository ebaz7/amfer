const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT_DIR = path.join(__dirname, '..');
const BACKUPS_DIR = path.join(ROOT_DIR, 'backups');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function formatDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yyyy}-${mm}-${dd}_${hh}-${min}-${ss}`;
}

function runCmd(cmd, options = {}) {
  console.log(`\n> ${cmd}`);
  try {
    execSync(cmd, { stdio: 'inherit', cwd: ROOT_DIR, ...options });
    return true;
  } catch (err) {
    console.error(`\n[ERROR] Error executing command: ${cmd}`);
    if (err.message) console.error(err.message);
    return false;
  }
}

function doBackup(reason = 'manual') {
  console.log(`\n[INFO] Creating automatic backup before action (${reason})...`);
  ensureDir(BACKUPS_DIR);
  const timestamp = formatDate();
  const backupFolder = path.join(BACKUPS_DIR, `backup_${timestamp}`);
  ensureDir(backupFolder);

  const filesToBackup = [
    'gateway_storage.json',
    '.env',
    'package.json',
    'ecosystem.config.cjs',
    'sayan_collection.json',
    'sayan_endpoints.json'
  ];

  let backedUpCount = 0;
  for (const file of filesToBackup) {
    const src = path.join(ROOT_DIR, file);
    if (fs.existsSync(src)) {
      const dest = path.join(backupFolder, file);
      fs.copyFileSync(src, dest);
      backedUpCount++;
    }
  }

  const manifest = {
    timestamp,
    reason,
    backedUpFiles: filesToBackup.filter(f => fs.existsSync(path.join(ROOT_DIR, f))),
    createdAt: new Date().toISOString()
  };

  fs.writeFileSync(
    path.join(backupFolder, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );

  console.log(`[OK] Backup created successfully at: ${backupFolder}`);
  console.log(`     (${backedUpCount} configuration files secured)\n`);
  return backupFolder;
}

function doRestore() {
  console.log('\n[INFO] Searching for available backups...');
  if (!fs.existsSync(BACKUPS_DIR)) {
    console.log('[ERROR] No backups directory found.');
    return false;
  }

  const entries = fs.readdirSync(BACKUPS_DIR).filter(e => {
    const fullPath = path.join(BACKUPS_DIR, e);
    return fs.statSync(fullPath).isDirectory() && e.startsWith('backup_');
  }).sort().reverse();

  if (entries.length === 0) {
    console.log('[ERROR] No backup folders found.');
    return false;
  }

  console.log('\nAvailable Backups:');
  entries.forEach((e, idx) => {
    console.log(`  [${idx + 1}] ${e}`);
  });

  const latest = entries[0];
  console.log(`\nRestoring latest backup: ${latest}...`);
  const targetBackupFolder = path.join(BACKUPS_DIR, latest);

  const filesToRestore = fs.readdirSync(targetBackupFolder).filter(f => f !== 'manifest.json');
  for (const file of filesToRestore) {
    const src = path.join(targetBackupFolder, file);
    const dest = path.join(ROOT_DIR, file);
    fs.copyFileSync(src, dest);
    console.log(`  [RESTORED] ${file}`);
  }

  console.log('\n[OK] Restore completed successfully!\n');
  return true;
}

function doInstall() {
  console.log('\n[INFO] Starting full installation & setup...');
  console.log('Step 1: Installing dependencies...');
  runCmd('npm install');

  console.log('\nStep 2: Building application...');
  runCmd('npm run build');

  console.log('\nStep 3: Registering and starting PM2 service on Port 5000...');
  runCmd('npx pm2 delete sayan-api || echo Process not existing, continuing');
  const portCmd = process.platform === 'win32'
    ? 'set PORT=5000 && npx pm2 start dist/server.cjs --name sayan-api --update-env'
    : 'PORT=5000 npx pm2 start dist/server.cjs --name sayan-api --update-env';
  
  if (runCmd(portCmd)) {
    runCmd('npx pm2 save');
    console.log('\n[OK] Installation & Startup complete! Service is running on http://localhost:5000');
  } else {
    console.log('\n[WARNING] PM2 start failed. Starting fallback node process...');
    runCmd('node dist/server.cjs');
  }
}

function doUpdate(repoUrl) {
  console.log('\n[INFO] Updating Sayan Gateway...');
  
  // MANDATORY AUTOMATIC BACKUP BEFORE UPDATE
  doBackup('auto_update_github');

  if (repoUrl && repoUrl.trim().length > 0) {
    console.log(`Checking remote repository: ${repoUrl}`);
    runCmd(`git remote set-url origin ${repoUrl} || git remote add origin ${repoUrl}`);
  }

  console.log('Pulling latest code from GitHub...');
  const pulled = runCmd('git pull origin main || git pull origin master || git pull');
  if (!pulled) {
    console.log('[WARNING] Git pull had warnings/conflicts. Attempting build anyway...');
  }

  console.log('Rebuilding application...');
  runCmd('npm install');
  runCmd('npm run build');

  console.log('Restarting PM2 process...');
  runCmd('npx pm2 restart sayan-api || npx pm2 start dist/server.cjs --name sayan-api');

  console.log('\n[OK] Update completed successfully!');
}

function doUninstall() {
  console.log('\n[INFO] Uninstalling Sayan Gateway...');

  // MANDATORY AUTOMATIC BACKUP BEFORE UNINSTALL
  doBackup('auto_uninstall_safety');

  console.log('Stopping and deleting PM2 service...');
  runCmd('npx pm2 stop sayan-api');
  runCmd('npx pm2 delete sayan-api');
  runCmd('npx pm2 save');

  console.log('\n[OK] PM2 service stopped and removed.');
  console.log('Your configurations have been safely backed up in the "backups/" directory.');
}

function doRestartPingFix() {
  console.log('\n[INFO] Restarting Service & Optimizing Database Latency...');
  
  if (process.platform === 'win32') {
    console.log('Flushing Windows DNS Cache...');
    runCmd('ipconfig /flushdns');
  }

  console.log('Restarting PM2 sayan-api service...');
  runCmd('npx pm2 restart sayan-api || npx pm2 start dist/server.cjs --name sayan-api');

  console.log('\n[OK] Service restarted and memory refreshed!');
}

function doAutoStart() {
  console.log('\n[INFO] Setting up Windows Auto-Start after reboot...');
  
  if (process.platform === 'win32') {
    const startupFolder = path.join(
      process.env.APPDATA || 'C:\\',
      'Microsoft',
      'Windows',
      'Start Menu',
      'Programs',
      'Startup'
    );

    const shortcutBatPath = path.join(startupFolder, 'sayan-gateway-autostart.bat');
    const batContent = `@echo off
cd /d "${ROOT_DIR}"
set PORT=5000
npx pm2 resurrect || npx pm2 start dist/server.cjs --name sayan-api
`;
    try {
      fs.writeFileSync(shortcutBatPath, batContent, 'utf8');
      console.log(`[OK] Startup file created at: ${shortcutBatPath}`);
      console.log('Sayan Gateway will now start automatically whenever Windows boots up!');
    } catch (e) {
      console.error('[ERROR] Failed to write to Startup folder:', e.message);
    }
  } else {
    runCmd('npx pm2 startup');
    runCmd('npx pm2 save');
  }
}

// CLI Command Parser
const action = process.argv[2];
const param = process.argv[3];

switch (action) {
  case 'backup':
    doBackup('manual_cli');
    break;
  case 'restore':
    doRestore();
    break;
  case 'install':
    doInstall();
    break;
  case 'update':
    doUpdate(param);
    break;
  case 'uninstall':
    doUninstall();
    break;
  case 'restart':
    doRestartPingFix();
    break;
  case 'autostart':
    doAutoStart();
    break;
  default:
    console.log(`
Usage: node scripts/manager_cli.js <command> [param]

Commands:
  backup      - Back up configuration & storage
  restore     - Restore from latest backup
  install     - Install, build, and start on port 5000
  update      - Auto-backup and pull from GitHub
  uninstall   - Auto-backup and remove PM2 service
  restart     - Flush DNS and restart PM2 service
  autostart   - Register auto-start on Windows reboot
`);
}
