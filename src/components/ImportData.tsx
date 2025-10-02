'use client';

import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileUp, X, AlertTriangle, Check, Info } from 'lucide-react';
import { importData } from '@/services/indexeddb';
import type { ExportData } from '@/types';
import { importSampleData } from '@/services/indexeddb';

interface ImportDataProps {
  onClose: () => void;
  onDataImported: () => void;
}

export default function ImportDataComponent({ onClose, onDataImported }: ImportDataProps) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [importPreview, setImportPreview] = useState<ExportData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateImportData = (data: unknown): data is ExportData => {
    if (!data || typeof data !== 'object') {
      return false;
    }

    const dataObj = data as Record<string, unknown>;
    if (!dataObj.version || !dataObj.export_date || !Array.isArray(dataObj.ledger)) {
      return false;
    }

    if (!dataObj.metadata || typeof dataObj.metadata !== 'object') {
      return false;
    }

    return true;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.json')) {
      setError('يرجى اختيار ملف JSON صحيح');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setImportPreview(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (!validateImportData(data)) {
          setError('ملف البيانات غير صحيح أو تالف');
          return;
        }

        setImportPreview(data);
      } catch (err) {
        setError('خطأ في قراءة الملف. تأكد من أنه ملف JSON صحيح');
      }
    };

    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    if (!importPreview) return;

    setLoading(true);
    try {
      await importData(importPreview);
      setSuccess(true);

      setTimeout(() => {
        onDataImported();
        onClose();
      }, 2000);
    } catch (error) {
      console.error('خطأ في استيراد البيانات:', error);
      setError('حدث خطأ في استيراد البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleImportSampleData = async () => {
    setLoading(true);
    try {
      // Load sample data from the sample-data.json file
      const response = await fetch('/sample-data/sample-data.json');
      const sampleData = await response.json();

      await importSampleData(sampleData);
      setSuccess(true);

      setTimeout(() => {
        onDataImported();
        onClose();
      }, 2000);
    } catch (error) {
      console.error('خطأ في استيراد البيانات التجريبية:', error);
      setError('حدث خطأ في استيراد البيانات التجريبية');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-MA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('ar-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.م`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Upload className="w-6 h-6 text-emerald-600" />
              استيراد البيانات
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
              disabled={loading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {!success && (
            <div className="space-y-6">
              {/* تحذير */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span className="font-medium text-amber-900">تحذير مهم</span>
                </div>
                <p className="text-sm text-amber-700">
                  سيتم حذف جميع البيانات الحالية واستبدالها بالبيانات المستوردة.
                  تأكد من إنشاء نسخة احتياطية أولاً.
                </p>
              </div>

              {/* اختيار الملف */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اختر ملف البيانات (JSON)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                      className="mb-3"
                      disabled={loading}
                    >
                      <FileUp className="w-4 h-4 mr-2" />
                      اختيار ملف
                    </Button>
                    <p className="text-sm text-gray-500">
                      أو اسحب وأفلت ملف JSON هنا
                    </p>
                  </div>
                </div>

                {file && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <FileUp className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">{file.name}</span>
                      <span className="text-sm text-gray-500">
                        ({(file.size / 1024).toFixed(1)} كيلوبايت)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* معاينة البيانات */}
              {importPreview && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    معاينة البيانات
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4 bg-blue-50 border-blue-200">
                      <h4 className="font-medium text-blue-900 mb-2">معلومات التصدير</h4>
                      <div className="space-y-1 text-sm text-blue-700">
                        <p>الإصدار: {importPreview.version}</p>
                        <p>تاريخ التصدير: {formatDate(importPreview.export_date)}</p>
                      </div>
                    </Card>

                    <Card className="p-4 bg-green-50 border-green-200">
                      <h4 className="font-medium text-green-900 mb-2">إحصائيات البيانات</h4>
                      <div className="space-y-1 text-sm text-green-700">
                        <p>عدد الكتل: {importPreview.metadata.total_blocks}</p>
                        <p>الرصيد: {formatCurrency(importPreview.metadata.current_balance)}</p>
                      </div>
                    </Card>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">نطاق البيانات</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                      <div>
                        <span className="font-medium">أول معاملة:</span>
                        <br />
                        {formatDate(importPreview.metadata.first_block_date)}
                      </div>
                      <div>
                        <span className="font-medium">آخر معاملة:</span>
                        <br />
                        {formatDate(importPreview.metadata.last_block_date)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* رسائل الخطأ */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-900">خطأ</span>
                  </div>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              )}

              {/* أزرار الإجراءات */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={handleImport}
                  disabled={!importPreview || loading}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      جارٍ الاستيراد...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      استيراد البيانات
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleImportSampleData}
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      جارٍ التحميل...
                    </>
                  ) : (
                    <>
                      <Info className="w-4 h-4 mr-2" />
                      البيانات التجريبية
                    </>
                  )}
                </Button>

                <Button
                  onClick={onClose}
                  variant="outline"
                  disabled={loading}
                  className="flex-1"
                >
                  إلغاء
                </Button>
              </div>
            </div>
          )}

          {/* رسالة النجاح */}
          {success && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                تم الاستيراد بنجاح! ✅
              </h3>
              <p className="text-gray-600">
                سيتم إعادة تحميل البيانات الآن...
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
