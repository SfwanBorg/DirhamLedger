/**
 * خدمة قاعدة البيانات المحلية لدفتر الدرهم
 * IndexedDB service for DirhamLedger local storage
 */

import { openDB, type IDBPDatabase } from 'idb';
import type { Transaction, LedgerBlock, LedgerData, ExportData } from '@/types';
import {
  computeBlockHash,
  generateBlockId,
  createGenesisBlock,
  verifyBlockHash,
  generateTransactionId
} from '@/utils/crypto';

const DB_NAME = 'dirham_ledger_db';
const DB_VERSION = 1;

interface DirhamLedgerDB {
  transactions: Transaction;
  ledger: LedgerBlock;
  settings: {
    key: string;
    value: unknown;
  };
}

let dbInstance: IDBPDatabase<DirhamLedgerDB> | null = null;

/**
 * فتح الاتصال بقاعدة البيانات
 * Open database connection
 */
export async function openDatabase(): Promise<IDBPDatabase<DirhamLedgerDB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<DirhamLedgerDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // إنشاء جدول المعاملات
      if (!db.objectStoreNames.contains('transactions')) {
        const transactionStore = db.createObjectStore('transactions', {
          keyPath: 'id'
        });
        transactionStore.createIndex('date', 'date');
        transactionStore.createIndex('type', 'type');
        transactionStore.createIndex('category', 'category');
      }

      // إنشاء جدول دفتر الحسابات (البلوكتشين)
      if (!db.objectStoreNames.contains('ledger')) {
        const ledgerStore = db.createObjectStore('ledger', {
          keyPath: 'id'
        });
        ledgerStore.createIndex('block_number', 'block_number');
        ledgerStore.createIndex('timestamp', 'timestamp');
      }

      // إنشاء جدول الإعدادات
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', {
          keyPath: 'key'
        });
      }
    }
  });

  // إنشاء Genesis Block إذا لم يكن موجوداً
  await initializeGenesisBlock();

  return dbInstance;
}

/**
 * تهيئة كتلة الأساس (Genesis Block)
 * Initialize genesis block
 */
async function initializeGenesisBlock(): Promise<void> {
  const db = await openDatabase();
  const existingBlocks = await db.count('ledger');

  if (existingBlocks === 0) {
    const genesisBlock = await createGenesisBlock();
    await db.add('ledger', genesisBlock);
  }
}

/**
 * إضافة معاملة جديدة
 * Add new transaction
 */
export async function addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> {
  const db = await openDatabase();

  // إنشاء معاملة كاملة
  const fullTransaction: Transaction = {
    ...transaction,
    id: generateTransactionId(),
    createdAt: new Date().toISOString()
  };

  // إنشاء كتلة جديدة في دفتر الحسابات
  const block = await createLedgerBlock(fullTransaction);

  // إضافة إلى دفتر الحسابات
  await db.add('ledger', block);

  return block.id;
}

/**
 * إضافة عملية إلى دفتر الحسابات (تحرير، حذف، إلخ)
 * Add operation to ledger (edit, delete, etc.)
 */
export async function addOperation(operation: LedgerData): Promise<string> {
  const db = await openDatabase();

  // إنشاء كتلة جديدة في دفتر الحسابات
  const block = await createLedgerBlock(operation);

  // إضافة إلى دفتر الحسابات
  await db.add('ledger', block);

  return block.id;
}

/**
 * إنشاء كتلة جديدة في دفتر الحسابات
 * Create new ledger block
 */
async function createLedgerBlock(data: LedgerData): Promise<LedgerBlock> {
  const db = await openDatabase();

  // الحصول على آخر كتلة
  const lastBlock = await getLastBlock();

  const id = generateBlockId();
  const timestamp = new Date().toISOString();
  const prevHash = lastBlock ? lastBlock.hash : '0'.repeat(64);
  const blockNumber = lastBlock ? lastBlock.block_number + 1 : 1;

  const hash = await computeBlockHash(prevHash, data, timestamp);

  return {
    id,
    timestamp,
    data,
    prev_hash: prevHash,
    hash,
    block_number: blockNumber
  };
}

/**
 * الحصول على آخر كتلة
 * Get last block
 */
async function getLastBlock(): Promise<LedgerBlock | null> {
  const db = await openDatabase();
  const tx = db.transaction('ledger', 'readonly');
  const index = tx.store.index('block_number');

  const cursor = await index.openCursor(null, 'prev');
  return cursor ? cursor.value : null;
}

/**
 * الحصول على جميع المعاملات
 * Get all transactions
 */
export async function getAllTransactions(): Promise<Transaction[]> {
  const blocks = await getAllLedgerBlocks();
  const transactions: Transaction[] = [];

  for (const block of blocks) {
    if (block.data && 'type' in block.data && (block.data.type === 'income' || block.data.type === 'expense')) {
      transactions.push(block.data as Transaction);
    }
  }

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * الحصول على جميع كتل دفتر الحسابات
 * Get all ledger blocks
 */
export async function getAllLedgerBlocks(): Promise<LedgerBlock[]> {
  const db = await openDatabase();
  const tx = db.transaction('ledger', 'readonly');
  const index = tx.store.index('block_number');

  const blocks: LedgerBlock[] = [];
  let cursor = await index.openCursor();

  while (cursor) {
    blocks.push(cursor.value);
    cursor = await cursor.continue();
  }

  return blocks;
}

/**
 * التحقق من سلامة دفتر الحسابات
 * Verify ledger integrity
 */
export async function verifyLedgerIntegrity(): Promise<{
  isValid: boolean;
  errors: string[];
  totalBlocks: number;
}> {
  const blocks = await getAllLedgerBlocks();
  const errors: string[] = [];

  if (blocks.length === 0) {
    return { isValid: false, errors: ['لا توجد كتل في دفتر الحسابات'], totalBlocks: 0 };
  }

  // التحقق من كتلة الأساس
  const genesisBlock = blocks[0];
  if (genesisBlock.block_number !== 0) {
    errors.push('كتلة الأساس غير صحيحة');
  }

  // التحقق من تسلسل الكتل
  for (let i = 1; i < blocks.length; i++) {
    const currentBlock = blocks[i];
    const previousBlock = blocks[i - 1];

    // التحقق من ترقيم الكتل
    if (currentBlock.block_number !== previousBlock.block_number + 1) {
      errors.push(`خطأ في ترقيم الكتلة ${currentBlock.id}`);
    }

    // التحقق من prev_hash
    if (currentBlock.prev_hash !== previousBlock.hash) {
      errors.push(`خطأ في prev_hash للكتلة ${currentBlock.id}`);
    }

    // التحقق من صحة الـ hash
    const isValidHash = await verifyBlockHash(
      currentBlock.hash,
      currentBlock.prev_hash,
      currentBlock.data,
      currentBlock.timestamp
    );

    if (!isValidHash) {
      errors.push(`خطأ في hash للكتلة ${currentBlock.id}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    totalBlocks: blocks.length
  };
}

/**
 * حساب الرصيد الحالي
 * Calculate current balance
 */
export async function calculateBalance(): Promise<{
  total: number;
  monthly_income: number;
  monthly_expenses: number;
  current_month: string;
}> {
  const transactions = await getAllTransactions();
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;

  let total = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  for (const transaction of transactions) {
    const transactionMonth = transaction.date.substring(0, 7);

    if (transaction.type === 'income') {
      total += transaction.amount;
      if (transactionMonth === currentMonth) {
        monthlyIncome += transaction.amount;
      }
    } else {
      total -= transaction.amount;
      if (transactionMonth === currentMonth) {
        monthlyExpenses += transaction.amount;
      }
    }
  }

  return {
    total: Number(total.toFixed(2)),
    monthly_income: Number(monthlyIncome.toFixed(2)),
    monthly_expenses: Number(monthlyExpenses.toFixed(2)),
    current_month: currentMonth
  };
}

/**
 * تصدير البيانات
 * Export data
 */
export async function exportData(): Promise<ExportData> {
  const blocks = await getAllLedgerBlocks();
  const balance = await calculateBalance();

  return {
    version: '1.0.0',
    export_date: new Date().toISOString(),
    ledger: blocks,
    metadata: {
      total_blocks: blocks.length,
      first_block_date: blocks[0]?.timestamp || '',
      last_block_date: blocks[blocks.length - 1]?.timestamp || '',
      current_balance: balance.total
    }
  };
}

/**
 * استيراد البيانات
 * Import data
 */
export async function importData(exportData: ExportData): Promise<void> {
  const db = await openDatabase();

  // مسح البيانات الحالية
  const tx = db.transaction(['ledger'], 'readwrite');
  await tx.objectStore('ledger').clear();
  await tx.done;

  // إضافة البيانات المستوردة
  const importTx = db.transaction(['ledger'], 'readwrite');
  for (const block of exportData.ledger) {
    await importTx.objectStore('ledger').add(block);
  }
  await importTx.done;
}

/**
 * استيراد البيانات التجريبية وتحويلها إلى دفتر الحسابات
 * Import sample data and convert to ledger blocks
 */
export async function importSampleData(sampleData: { transactions: Transaction[] }): Promise<void> {
  const db = await openDatabase();

  // مسح البيانات الحالية
  const tx = db.transaction(['ledger'], 'readwrite');
  await tx.objectStore('ledger').clear();
  await tx.done;

  // إعادة إنشاء Genesis Block
  await initializeGenesisBlock();

  // إضافة المعاملات واحدة تلو الأخرى
  for (const transaction of sampleData.transactions) {
    await addTransaction(transaction);
  }
}

/**
 * مسح جميع البيانات
 * Clear all data
 */
export async function clearAllData(): Promise<void> {
  const db = await openDatabase();

  const tx = db.transaction(['transactions', 'ledger', 'settings'], 'readwrite');
  await tx.objectStore('transactions').clear();
  await tx.objectStore('ledger').clear();
  await tx.objectStore('settings').clear();
  await tx.done;

  // إعادة إنشاء Genesis Block
  await initializeGenesisBlock();
}
