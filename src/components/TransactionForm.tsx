'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Save, Calculator } from 'lucide-react';
import type { Transaction } from '@/types';
import { EXPENSE_CATEGORIES, INCOME_SOURCES } from '@/types';
import { addTransaction } from '@/services/indexeddb';
import { generateTransactionId } from '@/utils/crypto';

interface TransactionFormProps {
  type: 'income' | 'expense';
  onSubmit: () => void;
  onCancel: () => void;
}

export default function TransactionForm({ type, onSubmit, onCancel }: TransactionFormProps) {
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    category: '',
    source: '',
    paymentMethod: 'cash' as 'cash' | 'card',
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_SOURCES;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount || !formData.description) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);

    try {
      const transaction: Omit<Transaction, 'id' | 'createdAt'> = {
        date: formData.date,
        type,
        amount: parseFloat(formData.amount),
        currency: 'MAD',
        description: formData.description,
        ...(type === 'expense' && {
          category: formData.category || 'أخرى',
          paymentMethod: formData.paymentMethod
        }),
        ...(type === 'income' && {
          source: formData.source || 'أخرى'
        })
      };

      await addTransaction(transaction);
      onSubmit();
    } catch (error) {
      console.error('خطأ في إضافة المعاملة:', error);
      alert('حدث خطأ في إضافة المعاملة');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = (categoryName: string) => {
    setFormData(prev => ({
      ...prev,
      [type === 'expense' ? 'category' : 'source']: categoryName
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {type === 'income' ? 'إضافة دخل جديد' : 'إضافة نفقة جديدة'}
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

          <form onSubmit={handleSubmit} className="space-y-6">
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
                <div className="relative">
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    className="text-right pr-12"
                    placeholder="0.00"
                    required
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    <Calculator className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>

            {/* الفئات/المصادر */}
            <div>
              <Label className="text-right block mb-3">
                {type === 'expense' ? 'الفئة' : 'المصدر'}
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {categories.map((item) => {
                  const isSelected = type === 'expense'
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
            {type === 'expense' && (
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
                placeholder={type === 'expense' ? 'مثال: سوق الخضار' : 'مثال: الراتب الشهري'}
                required
              />
            </div>

            {/* أزرار الإجراءات */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className={`flex-1 ${
                  type === 'income'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                } text-white`}
              >
                <Save className="w-4 h-4 ml-2" />
                {loading ? 'جارٍ الحفظ...' : 'حفظ المعاملة'}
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
