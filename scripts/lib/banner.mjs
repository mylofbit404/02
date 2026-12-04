import os from 'node:os';

const noColor = () => process.env.NO_COLOR !== undefined || !process.stdout.isTTY;

const ESC = String.fromCharCode(27);

const CODES = {
  reset: `${ESC}0m`,
  bold: `${ESC}1m`,
  green: `${ESC}32m`,
  red: `${ESC}31m`,
  yellow: `${ESC}33m`,
  cyan: `${ESC}36m`
};

function paint(name, text) {
  if (noColor()) return text;
  return `${CODES[name] || ''}${text}${CODES.reset}`;
}

const SEP = '='.repeat(64);

function clearScreen() {
  if (!process.stdout.isTTY) return;
  process.stdout.write(`${ESC}2J${ESC}3J${ESC}H`);
}

export function banner(name, features = []) {
  clearScreen();
  const osName = `${os.type()} ${os.release()}`.trim();
  const runtime = `Node.js ${process.version}`;
  const lines = [
    SEP,
    paint('bold', name),
    `OS: ${osName}`,
    `Runtime: ${runtime}`,
    'Features:'
  ];
  for (const f of features) lines.push(`  - ${f}`);
  lines.push(SEP);
  process.stdout.write(`${lines.join('\n')}\n`);
}

export function info(msg) { process.stdout.write(`${paint('cyan', '[INFO]')} ${msg}\n`); }
export function ok(msg) { process.stdout.write(`${paint('green', '[OK]')} ${msg}\n`); }
export function warn(msg) { process.stdout.write(`${paint('yellow', '[WARN]')} ${msg}\n`); }
export function error(msg) { process.stdout.write(`${paint('red', '[ERROR]')} ${msg}\n`); }

export function summary({ outcome, elapsedMs, counts = {} }) {
  const lines = ['', SEP, paint('bold', 'Summary'), `Total elapsed: ${elapsedMs} ms`, `Outcome: ${outcome}`];
  for (const [k, v] of Object.entries(counts)) lines.push(`${k}: ${v}`);
  lines.push(SEP);
  process.stdout.write(`${lines.join('\n')}\n`);
}

export const noColorEnabled = noColor;
