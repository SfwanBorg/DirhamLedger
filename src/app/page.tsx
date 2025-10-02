'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, TrendingDown, Shield, Download, Upload } from 'lucide-react';
import type { Transaction, Balance } from '@/types';
import { calculateBalance, getAllTransactions, verifyLedgerIntegrity } from '@/services/indexeddb';
import TransactionForm from '@/components/TransactionForm';
import TransactionsList from '@/components/TransactionsList';
import LedgerViewer from '@/components/LedgerViewer';
import ExportDataComponent from '@/components/ExportData';
import ImportDataComponent from '@/components/ImportData';
import ReportsAndAnalytics from '@/components/ReportsAndAnalytics';

export default function Dashboard() {
  const [balance, setBalance] = useState<Balance>({
    total: 0,
    monthly_income: 0,
    monthly_expenses: 0,
    current_month: ''
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showLedger, setShowLedger] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [ledgerStatus, setLedgerStatus] = useState<{
    isValid: boolean;
    totalBlocks: number;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [balanceData, transactionsData, integrity] = await Promise.all([
        calculateBalance(),
        getAllTransactions(),
        verifyLedgerIntegrity()
      ]);

      setBalance(balanceData);
      setTransactions(transactionsData);
      setLedgerStatus({
        isValid: integrity.isValid,
        totalBlocks: integrity.totalBlocks
      });
    } catch (error) {
      console.error('خطأ في تحميل البيانات:', error);
    }
  };

  const handleTransactionAdded = () => {
    loadData();
    setShowIncomeForm(false);
    setShowExpenseForm(false);
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('ar-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.م`;
  };

  if (showLedger) {
    return <LedgerViewer onBack={() => setShowLedger(false)} onDataChanged={loadData} />;
  }

  if (showReports) {
    return <ReportsAndAnalytics onBack={() => setShowReports(false)} />;
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* بطاقة الرصيد الرئيسية */}
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-0 shadow-2xl">
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-emerald-100 text-lg">الرصيد الإجمالي</p>
              <p className="text-4xl font-bold">{formatCurrency(balance.total)}</p>
            </div>
            <div className="bg-white/20 rounded-full p-4">
              <TrendingUp className="w-8 h-8" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-300" />
                <span className="text-sm text-emerald-100">الدخل الشهري</span>
              </div>
              <p className="text-xl font-semibold">{formatCurrency(balance.monthly_income)}</p>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 text-red-300" />
                <span className="text-sm text-emerald-100">النفقات الشهرية</span>
              </div>
              <p className="text-xl font-semibold">{formatCurrency(balance.monthly_expenses)}</p>
            </div>

            <div className="bg-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className={`w-5 h-5 ${ledgerStatus?.isValid ? 'text-green-300' : 'text-red-300'}`} />
                <span className="text-sm text-emerald-100">حالة السجل</span>
              </div>
              <p className="text-sm font-medium">
                {ledgerStatus?.isValid ? '✓ سليم' : '⚠ يحتاج فحص'}
                <span className="text-xs block text-emerald-200">
                  {ledgerStatus?.totalBlocks} كتلة
                </span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* بطاقات الإجراءات السريعة */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 bg-gradient-to-br from-green-500 to-emerald-600 border-0 text-white overflow-hidden relative"
          onClick={() => setShowIncomeForm(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-6 flex flex-col items-center gap-3 relative z-10">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-lg font-semibold">أضف دخل</span>
          </div>
        </Card>

        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 bg-gradient-to-br from-red-500 to-rose-600 border-0 text-white overflow-hidden relative"
          onClick={() => setShowExpenseForm(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-6 flex flex-col items-center gap-3 relative z-10">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-lg font-semibold">أضف نفقة</span>
          </div>
        </Card>

        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 bg-white border-2 border-gray-200 hover:border-gray-300 overflow-hidden relative"
          onClick={() => setShowLedger(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-6 flex flex-col items-center gap-3 relative z-10">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-700">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-lg font-semibold text-gray-900">عرض السجل</span>
          </div>
        </Card>

        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 bg-white border-2 border-blue-200 hover:border-blue-300 overflow-hidden relative"
          onClick={() => setShowExport(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-6 flex flex-col items-center gap-3 relative z-10">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">
              <Download className="w-6 h-6" />
            </div>
            <span className="text-lg font-semibold text-gray-900">تصدير البيانات</span>
          </div>
        </Card>
      </div>

      {/* بطاقات إضافية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white border-2 border-blue-200 hover:border-blue-300 overflow-hidden relative"
          onClick={() => setShowImport(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-4 flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-700">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">استيراد البيانات</h3>
              <p className="text-sm text-gray-600">استيراد ملف البيانات أو المعاملات</p>
            </div>
          </div>
        </Card>

        <Card
          className="group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white border-2 border-purple-200 hover:border-purple-300 overflow-hidden relative"
          onClick={() => setShowReports(true)}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="p-4 flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-700">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">التقارير والتحليلات</h3>
              <p className="text-sm text-gray-600">عرض الإحصائيات والمخططات المالية</p>
            </div>
          </div>
        </Card>
      </div>

      {/* قائمة المعاملات الأخيرة */}
      <Card className="bg-white/90 backdrop-blur-sm">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">آخر المعاملات</h2>
          <TransactionsList
            transactions={transactions.slice(0, 10)}
            onDataChanged={loadData}
          />
        </div>
      </Card>

      {/* نماذج إضافة المعاملات */}
      {showIncomeForm && (
        <TransactionForm
          type="income"
          onSubmit={handleTransactionAdded}
          onCancel={() => setShowIncomeForm(false)}
        />
      )}

      {showExpenseForm && (
        <TransactionForm
          type="expense"
          onSubmit={handleTransactionAdded}
          onCancel={() => setShowExpenseForm(false)}
        />
      )}

      {/* نماذج التصدير والاستيراد */}
      {showExport && (
        <ExportDataComponent
          onClose={() => setShowExport(false)}
        />
      )}

      {showImport && (
        <ImportDataComponent
          onClose={() => setShowImport(false)}
          onDataImported={loadData}
        />
      )}
    </div>
  );
}
