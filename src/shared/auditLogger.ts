import pino from 'pino';
import fs from 'fs';
import path from 'path';
import { env } from './env';

const auditDir = path.resolve(env.AUDIT_LOG_DIR);
if (!fs.existsSync(auditDir)) fs.mkdirSync(auditDir, { recursive: true });

function formatDate(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const dateStamp = formatDate(new Date());
const filePath = path.join(auditDir, `api-audit-${dateStamp}.log`);

const targets: Array<{ target: string; options?: Record<string, unknown>; level?: string }> = [
  { target: 'pino/file', options: { destination: filePath, mkdir: true } },
];

if (env.NODE_ENV === 'development') {
  targets.push({ target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' } });
}

const transport = pino.transport({ targets });
export const auditLogger = pino({ level: env.LOG_LEVEL }, transport);


