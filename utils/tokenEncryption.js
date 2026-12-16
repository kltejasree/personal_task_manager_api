import crypto from 'node:crypto';
import config from '../config/index.js';

const algorithm = config.goauth.algorithm;

function getEncryptionKey() {
  const key = Buffer.from(config.goauth.encryptionSecret, 'base64');

  if (key.length !== 32) {
    throw new Error('Google token encryption key must be 32 bytes');
  }

  return key;
}

export function encryptToken(token) {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(algorithm, getEncryptionKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(token, 'utf8'),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted.toString('base64'),
  ].join(':');
}

export function decryptToken(encryptedToken) {
  const [ivEncoded, tagEncoded, dataEncoded] = encryptedToken.split(':');

  if (!ivEncoded || !tagEncoded || !dataEncoded) {
    throw new Error('Invalid encrypted token format');
  }

  const decipher = crypto.createDecipheriv(
      algorithm,
      getEncryptionKey(),
      Buffer.from(ivEncoded, 'base64'),
  );

  decipher.setAuthTag(Buffer.from(tagEncoded, 'base64'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataEncoded, 'base64')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}
