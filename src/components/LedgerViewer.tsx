'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, CheckCircle, AlertTriangle, Eye, Hash } from 'lucide-react';
import type { LedgerBlock } from '@/types';
import { getAllLedgerBlocks, verifyLedgerIntegrity } from '@/services/indexeddb';

interface LedgerViewerProps {
  onBack: () => void;
  onDataChanged: () => void;
}

export default function LedgerViewer({ onBack, onDataChanged }: LedgerViewerProps) {
  const [blocks, setBlocks] = useState<LedgerBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [integrity, setIntegrity] = useState<{
    isValid: boolean;
    errors: string[];
    totalBlocks: number;
  } | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<LedgerBlock | null>(null);

  useEffect(() => {
    loadLedger();
  }, []);

  const loadLedger = async () => {
    try {
      setLoading(true);
      const ledgerBlocks = await getAllLedgerBlocks();
      setBlocks(ledgerBlocks);
    } catch (error) {
      console.error('خطأ في تحميل دفتر الحسابات:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyIntegrity = async () => {
    try {
      setVerifying(true);
      const result = await verifyLedgerIntegrity();
      setIntegrity(result);
    } catch (error) {
      console.error('خطأ في التحقق من السلامة:', error);
    } finally {
      setVerifying(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('ar-MA');
  };

  const truncateHash = (hash: string, length = 12) => {
    return `${hash.substring(0, length)}...${hash.substring(hash.length - 4)}`;
  };

  const getBlockTypeIcon = (block: LedgerBlock) => {
    if (block.data && typeof block.data === 'object') {
      if ('type' in block.data) {
        switch (block.data.type) {
          case 'income':
            return '💰';
          case 'expense':
            return '💸';
          case 'edit':
            return '✏️';
          case 'delete':
            return '🗑️';
          case 'genesis':
            return '🌟';
        }
      }
    }
    return '📦';
  };

  const getBlockTypeLabel = (block: LedgerBlock) => {
    if (block.data && typeof block.data === 'object') {
      if ('type' in block.data) {
        switch (block.data.type) {
          case 'income':
            return 'دخل';
          case 'expense':
            return 'نفقة';
          case 'edit':
            return 'تعديل';
          case 'delete':
            return 'حذف';
          case 'genesis':
            return 'البداية';
        }
      }
    }
    return 'غير محدد';
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">جارٍ تحميل دفتر الحسابات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* رأس الصفحة */}
      <div className="flex items-center justify-between">
        <Button
          onClick={onBack}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          العودة للرئيسية
        </Button>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">دفتر الحسابات</h1>
          <p className="text-gray-600">{blocks.length} كتلة في السجل</p>
        </div>

        <Button
          onClick={handleVerifyIntegrity}
          disabled={verifying}
          className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
        >
          <Shield className="w-4 h-4" />
          {verifying ? 'جارٍ التحقق...' : 'تحقق من السلامة'}
        </Button>
      </div>

      {/* نتائج التحقق من السلامة */}
      {integrity && (
        <Card className={`p-4 ${integrity.isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center gap-3">
            {integrity.isValid ? (
              <CheckCircle className="w-6 h-6 text-green-600" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-red-600" />
            )}
            <div className="flex-1">
              <h3 className={`font-semibold ${integrity.isValid ? 'text-green-900' : 'text-red-900'}`}>
                {integrity.isValid ? 'دفتر الحسابات سليم ✓' : 'توجد مشاكل في دفتر الحسابات ⚠'}
              </h3>
              <p className={`text-sm ${integrity.isValid ? 'text-green-700' : 'text-red-700'}`}>
                تم فحص {integrity.totalBlocks} كتلة
              </p>
              {!integrity.isValid && integrity.errors.length > 0 && (
                <ul className="text-sm text-red-700 mt-2 list-disc list-inside">
                  {integrity.errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* عرض الكتل */}
      <div className="space-y-4">
        {blocks.map((block, index) => (
          <Card
            key={block.id}
            className={`p-4 transition-all cursor-pointer hover:shadow-md ${
              selectedBlock?.id === block.id ? 'ring-2 ring-emerald-500 bg-emerald-50' : 'bg-white'
            }`}
            onClick={() => setSelectedBlock(selectedBlock?.id === block.id ? null : block)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                  {getBlockTypeIcon(block)}
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      كتلة #{block.block_number}
                    </span>
                    <span className="text-xs px-2 py-1 bg-gray-200 rounded-full">
                      {getBlockTypeLabel(block)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{formatTimestamp(block.timestamp)}</p>
                </div>
              </div>

              <div className="text-left">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                  <Hash className="w-4 h-4" />
                  <span className="font-mono">{truncateHash(block.hash)}</span>
                </div>
                {index > 0 && (
                  <div className="text-xs text-gray-400 font-mono">
                    ← {truncateHash(block.prev_hash)}
                  </div>
                )}
              </div>
            </div>

            {/* تفاصيل الكتلة المختارة */}
            {selectedBlock?.id === block.id && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    تفاصيل الكتلة
                  </h4>

                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">معرف الكتلة:</span>
                      <span className="font-mono text-gray-600 mr-2">{block.id}</span>
                    </div>

                    <div>
                      <span className="font-medium text-gray-700">Hash الحالي:</span>
                      <span className="font-mono text-gray-600 mr-2 break-all">{block.hash}</span>
                    </div>

                    <div>
                      <span className="font-medium text-gray-700">Hash السابق:</span>
                      <span className="font-mono text-gray-600 mr-2 break-all">{block.prev_hash}</span>
                    </div>

                    <div>
                      <span className="font-medium text-gray-700">البيانات:</span>
                      <pre className="bg-white rounded p-2 mt-1 text-xs overflow-x-auto border">
                        {JSON.stringify(block.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>

      {blocks.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">دفتر الحسابات فارغ</h3>
          <p className="text-gray-600">لا توجد كتل في دفتر الحسابات بعد</p>
        </div>
      )}
    </div>
  );
}
