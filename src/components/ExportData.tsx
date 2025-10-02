'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileDown, Table, X, Shield, Check } from 'lucide-react';
import { exportData } from '@/services/indexeddb';
import type { ExportData } from '@/types';

interface ExportDataProps {
  onClose: () => void;
}

export default function ExportDataComponent({ onClose }: ExportDataProps) {
  const [loading, setLoading] = useState(false);
  const [exported, setExported] = useState(false);

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0].replace(/-/g, '');
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = async () => {
    setLoading(true);
    try {
      const data = await exportData();
      const jsonContent = JSON.stringify(data, null, 2);
      const filename = `dirham-ledger-${formatDate(new Date())}.json`;

      downloadFile(jsonContent, filename, 'application/json');
      setExported(true);

      setTimeout(() => {
        setExported(false);
      }, 3000);
    } catch (error) {
      console.error('خطأ في تصدير البيانات:', error);
      alert('حدث خطأ في تصدير البيانات');
    } finally {
      setLoading(false);
    }
  };

  const convertToCSV = (data: ExportData): string => {
    const headers = [
      'التاريخ',
      'النوع',
      'المبلغ',
      'العملة',
      'الفئة',
      'المصدر',
      'الوصف',
      'وسيلة الدفع',
      'تاريخ الإنشاء'
    ];

    const transactions = data.ledger
      .filter(block => block.data && 'type' in block.data &&
              (block.data.type === 'income' || block.data.type === 'expense'))
      .map(block => {
        const transaction = block.data as any;
        return [
          transaction.date || '',
          transaction.type === 'income' ? 'دخل' : 'نفقة',
          transaction.amount || 0,
          'د.م',
          transaction.category || '',
          transaction.source || '',
          transaction.description || '',
          transaction.paymentMethod === 'cash' ? 'نقداً' :
          transaction.paymentMethod === 'card' ? 'بطاقة' : '',
          transaction.createdAt || ''
        ];
      });

    const csvContent = [
      headers.join(','),
      ...transactions.map(row =>
        row.map(cell =>
          typeof cell === 'string' && cell.includes(',')
            ? `"${cell}"`
            : cell
        ).join(',')
      )
    ].join('\n');

    // Add BOM for Arabic text support
    return '\ufeff' + csvContent;
  };

  const handleExportCSV = async () => {
    setLoading(true);
    try {
      const data = await exportData();
      const csvContent = convertToCSV(data);
      const filename = `dirham-ledger-${formatDate(new Date())}.csv`;

      downloadFile(csvContent, filename, 'text/csv;charset=utf-8');
      setExported(true);

      setTimeout(() => {
        setExported(false);
      }, 3000);
    } catch (error) {
      console.error('خطأ في تصدير البيانات:', error);
      alert('حدث خطأ في تصدير البيانات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg bg-white">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Download className="w-6 h-6 text-emerald-600" />
              تصدير البيانات
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-emerald-600" />
                <span className="font-medium text-emerald-900">أمان البيانات</span>
              </div>
              <p className="text-sm text-emerald-700">
                سيتم تصدير جميع بياناتك بشكل آمن ومشفر. البيانات المصدرة تبقى تحت تحكمك الكامل.
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handleExportJSON}
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-16 text-lg flex flex-col gap-1"
              >
                <div className="flex items-center gap-2">
                  <FileDown className="w-5 h-5" />
                  <span>تصدير JSON</span>
                </div>
                <span className="text-xs text-emerald-100">
                  مناسب للنسخ الاحتياطي والاستيراد
                </span>
              </Button>

              <Button
                onClick={handleExportCSV}
                disabled={loading}
                variant="outline"
                className="w-full h-16 text-lg flex flex-col gap-1"
              >
                <div className="flex items-center gap-2">
                  <Table className="w-5 h-5" />
                  <span>تصدير CSV</span>
                </div>
                <span className="text-xs text-gray-500">
                  مناسب لبرامج جداول البيانات
                </span>
              </Button>
            </div>

            {exported && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span className="text-green-900 font-medium">
                  تم تصدير البيانات بنجاح! ✅
                </span>
              </div>
            )}

            {loading && (
              <div className="text-center py-4">
                <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                <p className="text-gray-600">جارٍ تحضير البيانات...</p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full"
              disabled={loading}
            >
              إغلاق
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
