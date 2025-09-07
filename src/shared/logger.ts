import pino from 'pino';
import fs from 'fs';
import path from 'path';
import { env } from './env';

const logDir = path.resolve(env.LOG_DIR);
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

function formatDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const dateStamp = formatDate(new Date());
const debugPath = path.join(logDir, `api-app-debug-${dateStamp}.log`);
const infoPath = path.join(logDir, `api-app-info-${dateStamp}.log`);
const warnPath = path.join(logDir, `api-app-warn-${dateStamp}.log`);
const errorPath = path.join(logDir, `api-app-error-${dateStamp}.log`);

const targets: Array<{ target: string; options?: Record<string, unknown>; level?: string }> = [
  { target: 'pino/file', options: { destination: debugPath, mkdir: true }, level: 'debug' },
  { target: 'pino/file', options: { destination: infoPath, mkdir: true }, level: 'info' },
  { target: 'pino/file', options: { destination: warnPath, mkdir: true }, level: 'warn' },
  { target: 'pino/file', options: { destination: errorPath, mkdir: true }, level: 'error' },
];

if (env.NODE_ENV === 'development') {
  targets.push({ target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' }, level: env.LOG_LEVEL });
}

const transport = pino.transport({ targets });
export const logger = pino({ level: env.LOG_LEVEL }, transport);
