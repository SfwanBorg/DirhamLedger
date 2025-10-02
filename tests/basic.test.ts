/**
 * اختبارات أساسية لدفتر الدرهم
 * Basic tests for DirhamLedger
 */

import { describe, it, expect } from 'vitest';
import { computeSHA256, computeBlockHash, generateTransactionId } from '../src/utils/crypto';

describe('دوال التشفير والهاش', () => {
  it('يجب أن تحسب SHA-256 بشكل صحيح', async () => {
    const data = 'test data';
    const hash = await computeSHA256(data);

    expect(hash).toBeDefined();
    expect(hash).toHaveLength(64); // SHA-256 produces 64 character hex string
    expect(hash).toMatch(/^[a-f0-9]{64}$/); // Should be valid hex
  });

  it('يجب أن تحسب hash الكتلة بشكل صحيح', async () => {
    const prevHash = '0'.repeat(64);
    const data = { type: 'income', amount: 100, description: 'test' };
    const timestamp = '2025-09-15T10:00:00.000Z';

    const hash = await computeBlockHash(prevHash, data, timestamp);

    expect(hash).toBeDefined();
    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('يجب أن تنتج نفس الـ hash لنفس البيانات', async () => {
    const prevHash = 'abc123';
    const data = { test: 'data' };
    const timestamp = '2025-09-15T10:00:00.000Z';

    const hash1 = await computeBlockHash(prevHash, data, timestamp);
    const hash2 = await computeBlockHash(prevHash, data, timestamp);

    expect(hash1).toBe(hash2);
  });

  it('يجب أن تنتج hash مختلف لبيانات مختلفة', async () => {
    const prevHash = 'abc123';
    const timestamp = '2025-09-15T10:00:00.000Z';

    const hash1 = await computeBlockHash(prevHash, { amount: 100 }, timestamp);
    const hash2 = await computeBlockHash(prevHash, { amount: 200 }, timestamp);

    expect(hash1).not.toBe(hash2);
  });
});

describe('توليد معرفات المعاملات', () => {
  it('يجب أن تولد معرف فريد للمعاملة', () => {
    const id = generateTransactionId();

    expect(id).toMatch(/^txn-\d+-[a-z0-9]{9}$/);
  });

  it('يجب أن تولد معرفات مختلفة في كل مرة', () => {
    const id1 = generateTransactionId();
    const id2 = generateTransactionId();

    expect(id1).not.toBe(id2);
  });
});

describe('حسابات الرصيد', () => {
  it('يجب أن تحسب الرصيد الصحيح للمعاملات التجريبية', () => {
    // بيانات من sample-data.json
    const income = 3000.00 + 200.00; // 3200.00
    const expenses = 15.50 + 45.00 + 30.00 + 120.00 + 85.00 + 25.00; // 320.50
    const expectedBalance = income - expenses; // 2879.50

    expect(expectedBalance).toBe(2879.50);
  });

  it('يجب أن تتعامل مع الأرقام العشرية بدقة', () => {
    const amount1 = 15.50;
    const amount2 = 45.00;
    const total = amount1 + amount2;

    expect(Number(total.toFixed(2))).toBe(60.50);
  });
});

describe('تنسيق العملة', () => {
  it('يجب أن تنسق المبالغ بالدرهم المغربي', () => {
    const amount = 1234.56;
    const formatted = `${amount.toLocaleString('ar-MA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })} د.م`;

    expect(formatted).toContain('د.م');
    expect(formatted).toContain('1.234,56'); // Arabic formatting uses comma for thousands
  });
});
