'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Save, Trash2, AlertTriangle } from 'lucide-react';
import type { Transaction } from '@/types';
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from '@/types';
import { addOperation } from '@/services/indexeddb';

interface EditTransactionProps {
  transaction: Transaction;
  onSave: () => void;
  onCancel: () => void;
}

export default function EditTransaction({ transaction, onSave, onCancel }: EditTransactionProps) {
  const [formData, setFormData] = useState({
    amount: transaction.amount.toString(),
    description: transaction.description,
    category: transaction.category || '',
    source: transaction.source || '',
    paymentMethod: (transaction.paymentMethod || 'cash') as 'cash' | 'card',
    date: transaction.date
  });
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const categories = transaction.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_SOURCES;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount || !formData.description) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);

    try {
      // إنشاء عملية تحرير في البلوك تشين
      const editOperation = {
        type: 'edit' as const,
        original_id: transaction.id,
        changes: {
          amount: parseFloat(formData.amount),
          description: formData.description,
          date: formData.date,
          ...(transaction.type === 'expense' && {
            category: formData.category || 'أخرى',
            paymentMethod: formData.paymentMethod
          }),
          ...(transaction.type === 'income' && {
            source: formData.source || 'أخرى'
          })
        },
        reason: 'تحديث بيانات المعاملة'
      };

      await addOperation(editOperation);
      onSave();
    } catch (error) {
      console.error('خطأ في تحديث المعاملة:', error);
      alert('حدث خطأ في تحديث المعاملة');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);

    try {
      // إنشاء عملية حذف في البلوك تشين
      const deleteOperation = {
        type: 'delete' as const,
        original_id: transaction.id,
        reason: 'حذف المعاملة بناءً على طلب المستخدم'
      };

      await addOperation(deleteOperation);
      onSave();
    } catch (error) {
      console.error('خطأ في حذف المعاملة:', error);
      alert('حدث خطأ في حذف المعاملة');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (categoryName: string) => {
    setFormData(prev => ({
      ...prev,
      [transaction.type === 'expense' ? 'category' : 'source']: categoryName
    }));
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('ar-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.م`;
  };

  if (showDeleteConfirm) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md bg-white">
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">تأكيد الحذف</h2>
              <p className="text-gray-600">
                هل أنت متأكد من حذف هذه المعاملة؟
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="text-center">
                <p className="font-semibold text-gray-900">{transaction.description}</p>
                <p className={`text-lg font-bold ${
                  transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </p>
                <p className="text-sm text-gray-500">{transaction.date}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {loading ? 'جارٍ الحذف...' : 'نعم، احذف'}
              </Button>
              <Button
                onClick={() => setShowDeleteConfirm(false)}
                variant="outline"
                disabled={loading}
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              تحرير {transaction.type === 'income' ? 'الدخل' : 'النفقة'}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* التاريخ والمبلغ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date" className="text-right block mb-2">التاريخ</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="text-right"
                  required
                />
              </div>

              <div>
                <Label htmlFor="amount" className="text-right block mb-2">
                  المبلغ (د.م) *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  className="text-right"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            {/* الفئات/المصادر */}
            <div>
              <Label className="text-right block mb-3">
                {transaction.type === 'expense' ? 'الفئة' : 'المصدر'}
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {categories.map((item) => {
                  const isSelected = transaction.type === 'expense'
                    ? formData.category === item.name
                    : formData.source === item.name;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handleCategorySelect(item.name)}
                      className={`p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2 text-sm ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <span className="font-medium">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* وسيلة الدفع (للنفقات فقط) */}
            {transaction.type === 'expense' && (
              <div>
                <Label className="text-right block mb-3">وسيلة الدفع</Label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'cash' }))}
                    className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                      formData.paymentMethod === 'cash'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    💵 نقداً
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'card' }))}
                    className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                      formData.paymentMethod === 'card'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    💳 بطاقة
                  </button>
                </div>
              </div>
            )}

            {/* الوصف */}
            <div>
              <Label htmlFor="description" className="text-right block mb-2">
                الوصف *
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="text-right"
                required
              />
            </div>

            {/* أزرار الإجراءات */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Save className="w-4 h-4 ml-2" />
                {loading ? 'جارٍ الحفظ...' : 'حفظ التحديثات'}
              </Button>

              <Button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 className="w-4 h-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="flex-1"
              >
                إلغاء
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
