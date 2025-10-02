/**
 * دوال التشفير والهاش لدفتر الدرهم
 * Crypto utilities for DirhamLedger blockchain functionality
 */

/**
 * حساب SHA-256 hash للبيانات
 * Compute SHA-256 hash for given data
 */
export async function computeSHA256(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);

  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * حساب hash للكتلة في دفتر الحسابات
 * Compute hash for ledger block
 * Formula: hash = SHA256(prev_hash + JSON.stringify(data) + timestamp)
 */
export async function computeBlockHash(
  prevHash: string,
  data: Record<string, unknown> | object,
  timestamp: string
): Promise<string> {
  const message = prevHash + JSON.stringify(data) + timestamp;
  return await computeSHA256(message);
}

/**
 * إنشاء معرف فريد للمعاملة
 * Generate unique transaction ID
 */
export function generateTransactionId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `txn-${timestamp}-${random}`;
}

/**
 * إنشاء معرف فريد للكتلة
 * Generate unique block ID
 */
export function generateBlockId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `block-${timestamp}-${random}`;
}

/**
 * التحقق من صحة hash
 * Verify hash integrity
 */
export async function verifyBlockHash(
  hash: string,
  prevHash: string,
  data: Record<string, unknown> | object,
  timestamp: string
): Promise<boolean> {
  const computedHash = await computeBlockHash(prevHash, data, timestamp);
  return hash === computedHash;
}

/**
 * إنشاء Genesis Block الأولي
 * Create genesis block
 */
export async function createGenesisBlock(): Promise<{
  id: string;
  timestamp: string;
  data: { type: 'genesis'; message: string };
  prev_hash: string;
  hash: string;
  block_number: number;
}> {
  const id = generateBlockId();
  const timestamp = new Date().toISOString();
  const data = {
    type: 'genesis' as const,
    message: 'تم إنشاء دفتر الدرهم - DirhamLedger Genesis Block'
  };
  const prevHash = '0'.repeat(64); // Genesis block has no previous hash
  const hash = await computeBlockHash(prevHash, data, timestamp);

  return {
    id,
    timestamp,
    data,
    prev_hash: prevHash,
    hash,
    block_number: 0
  };
}

/**
 * تشفير البيانات للتصدير (اختياري)
 * Encrypt data for export (optional)
 */
export async function encryptData(data: string, password: string): Promise<string> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  // إنشاء salt عشوائي
  const salt = crypto.getRandomValues(new Uint8Array(16));

  // إنتاج مفتاح من كلمة المرور
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  // إنشاء IV عشوائي
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // تشفير البيانات
  const encryptedData = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(data)
  );

  // دمج salt + iv + encrypted data
  const combined = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(encryptedData), salt.length + iv.length);

  // تحويل إلى base64
  return btoa(String.fromCharCode(...combined));
}

/**
 * فك تشفير البيانات المستوردة
 * Decrypt imported data
 */
export async function decryptData(encryptedData: string, password: string): Promise<string> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  // تحويل من base64
  const combined = new Uint8Array(
    atob(encryptedData)
      .split('')
      .map(char => char.charCodeAt(0))
  );

  // استخراج المكونات
  const salt = combined.slice(0, 16);
  const iv = combined.slice(16, 28);
  const encrypted = combined.slice(28);

  // إنتاج المفتاح
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  // فك التشفير
  const decryptedData = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encrypted
  );

  return decoder.decode(decryptedData);
}
