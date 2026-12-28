// Fails when Stickroom could reach the internet in a way nobody decided on (docs/specs/stufe-1.md,
// section 5). Until app updates exist, nothing at all is allowed.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const problems = [];

// 1. The windows may only talk to the program itself.
const { csp } = JSON.parse(readFileSync('src-tauri/tauri.conf.json', 'utf8')).app.security;
const connect = /connect-src ([^;]*)/.exec(csp ?? '')?.[1].trim();
if (connect !== 'ipc: http://ipc.localhost') problems.push(`tauri.conf.json: connect-src is "${connect}"`);
if (!/default-src 'self'/.test(csp ?? '')) problems.push("tauri.conf.json: default-src is not 'self'");

// 2. Our own code opens no connection.
const suspicious = /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|TcpStream|UdpSocket|reqwest|ureq|hyper::|plugin-(http|updater|opener|shell)|plugin_(http|updater|opener|shell)/;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
for (const file of [...walk('src'), ...walk('src-tauri/src')].filter((f) => /\.(ts|tsx|rs)$/.test(f)))
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (suspicious.test(line)) problems.push(`${file}:${i + 1}: ${line.trim()}`);
  });

// 3. No building block that is made for network access ends up in the Windows program.
const tree = execFileSync('cargo', ['tree', '--locked', '--target', 'x86_64-pc-windows-msvc', '-e', 'normal', '--prefix', 'none'], { cwd: 'src-tauri', encoding: 'utf8', maxBuffer: 1 << 26 });
const network = new Set(['reqwest', 'hyper', 'ureq', 'curl', 'isahc', 'attohttpc', 'tungstenite', 'quinn', 'h2', 'rustls', 'native-tls', 'tauri-plugin-http', 'tauri-plugin-updater', 'tauri-plugin-opener', 'tauri-plugin-shell', 'tauri-plugin-websocket']);
for (const name of new Set(tree.split('\n').map((l) => l.split(' ')[0]))) if (network.has(name)) problems.push(`Cargo: ${name} is part of the Windows program`);

if (problems.length) {
  console.error(`Unexpected network access:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('No network access found.');
