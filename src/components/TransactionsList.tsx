'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown, Calendar, Tag, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Transaction } from '@/types';
import { EXPENSE_CATEGORIES } from '@/types';
import EditTransaction from './EditTransaction';

interface TransactionsListProps {
  transactions: Transaction[];
  onDataChanged: () => void;
}

export default function TransactionsList({ transactions, onDataChanged }: TransactionsListProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('ar-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.م`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-MA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCategoryIcon = (category?: string) => {
    if (!category) return '📦';
    const categoryData = EXPENSE_CATEGORIES.find(cat => cat.name === category);
    return categoryData?.icon || '📦';
  };

  const handleEditSave = () => {
    setEditingTransaction(null);
    onDataChanged();
  };

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد معاملات</h3>
        <p className="text-gray-600">ابدأ بإضافة أول معاملة مالية</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              transaction.type === 'income'
                ? 'bg-green-100 text-green-600'
                : 'bg-red-100 text-red-600'
            }`}>
              {transaction.type === 'income' ? (
                <TrendingUp className="w-6 h-6" />
              ) : (
                <span className="text-xl">{getCategoryIcon(transaction.category)}</span>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900">{transaction.description}</h4>
                {transaction.category && (
                  <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700">
                    {transaction.category}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(transaction.date)}
                </span>

                {transaction.source && (
                  <span className="flex items-center gap-1">
                    <Tag className="w-4 h-4" />
                    {transaction.source}
                  </span>
                )}

                {transaction.paymentMethod && (
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {transaction.paymentMethod === 'cash' ? '💵 نقداً' : '💳 بطاقة'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="text-left flex items-center gap-3">
            <Button
              onClick={() => setEditingTransaction(transaction)}
              variant="outline"
              size="sm"
              className="text-gray-500 hover:text-gray-700"
            >
              <Edit3 className="w-4 h-4" />
            </Button>

            <div className={`text-xl font-bold ${
              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
            }`}>
              {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
            </div>
          </div>
        </div>
      ))}

      {/* نموذج التحرير */}
      {editingTransaction && (
        <EditTransaction
          transaction={editingTransaction}
          onSave={handleEditSave}
          onCancel={() => setEditingTransaction(null)}
        />
      )}
    </div>
  );
}
