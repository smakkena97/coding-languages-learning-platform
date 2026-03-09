import crypto from 'crypto';
import { env } from '../config/env.js';

const key = crypto.createHash('sha256').update(env.githubTokenEncryptionKey).digest();

export const encryptToken = (plain: string) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    tokenRef: crypto.randomUUID(),
    encryptedToken: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: tag.toString('base64')
  };
};

export const decryptToken = (encryptedToken: string, iv: string, authTag: string) => {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedToken, 'base64')),
    decipher.final()
  ]).toString('utf8');
};
