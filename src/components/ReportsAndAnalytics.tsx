'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, TrendingUp, TrendingDown, PieChart, Calendar, Target, AlertTriangle } from 'lucide-react';
import { getAllTransactions, calculateBalance } from '@/services/indexeddb';
import type { Transaction, CategorySpending, Balance } from '@/types';
import { EXPENSE_CATEGORIES } from '@/types';

interface ReportsAndAnalyticsProps {
  onBack: () => void;
}

export default function ReportsAndAnalytics({ onBack }: ReportsAndAnalyticsProps) {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState({
    total: 0,
    monthly_income: 0,
    monthly_expenses: 0,
    current_month: ''
  });
  const [categorySpending, setCategorySpending] = useState<CategorySpending[]>([]);
  const [analytics, setAnalytics] = useState({
    totalTransactions: 0,
    dailyAverageExpense: 0,
    topSpendingCategory: '',
    savingsRate: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [transactionsData, balanceData] = await Promise.all([
        getAllTransactions(),
        calculateBalance()
      ]);

      setTransactions(transactionsData);
      setBalance(balanceData);

      // تحليل البيانات
      const analytics = analyzeTransactions(transactionsData, balanceData);
      setAnalytics(analytics);

      // حساب الإنفاق حسب الفئات
      const categoryData = calculateCategorySpending(transactionsData);
      setCategorySpending(categoryData);

    } catch (error) {
      console.error('خطأ في تحميل البيانات:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeTransactions = (transactions: Transaction[], balance: Balance) => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;

    // حساب متوسط الإنفاق اليومي للشهر الحالي
    const currentMonthExpenses = transactions.filter(t =>
      t.type === 'expense' &&
      t.date.substring(0, 7) === currentMonth
    );

    const dayOfMonth = now.getDate();
    const dailyAverageExpense = currentMonthExpenses.length > 0
      ? balance.monthly_expenses / dayOfMonth
      : 0;

    // العثور على الفئة الأكثر إنفاقاً
    const expenseByCategory = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const category = t.category || 'أخرى';
        acc[category] = (acc[category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const topSpendingCategory = Object.entries(expenseByCategory)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'لا توجد نفقات';

    // حساب معدل الادخار
    const savingsRate = balance.monthly_income > 0
      ? ((balance.monthly_income - balance.monthly_expenses) / balance.monthly_income) * 100
      : 0;

    return {
      totalTransactions: transactions.length,
      dailyAverageExpense: Number(dailyAverageExpense.toFixed(2)),
      topSpendingCategory,
      savingsRate: Number(savingsRate.toFixed(1))
    };
  };

  const calculateCategorySpending = (transactions: Transaction[]): CategorySpending[] => {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

    if (totalExpenses === 0) return [];

    const categoryTotals = expenseTransactions.reduce((acc, t) => {
      const category = t.category || 'أخرى';
      acc[category] = (acc[category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([category, amount]) => {
        const categoryInfo = EXPENSE_CATEGORIES.find(c => c.name === category) ||
                           { name: category, icon: '📦', color: '#6b7280' };

        return {
          category,
          amount,
          percentage: (amount / totalExpenses) * 100,
          icon: categoryInfo.icon
        };
      })
      .sort((a, b) => b.amount - a.amount);
  };

  const formatCurrency = (amount: number) => {
    return `${amount.toLocaleString('ar-MA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} د.م`;
  };

  // مكون محاكاة الأزمة
  const CrisisSimulation = () => {
    const [scenario, setScenario] = useState({ incomeReduction: 30, expenseIncrease: 20 });
    const [showResults, setShowResults] = useState(false);

    const simulateScenario = () => {
      setShowResults(true);
    };

    const projectedIncome = balance.monthly_income * (1 - scenario.incomeReduction / 100);
    const projectedExpenses = balance.monthly_expenses * (1 + scenario.expenseIncrease / 100);
    const projectedBalance = projectedIncome - projectedExpenses;

    return (
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          محاكاة السيناريوهات المالية
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              تقليل الدخل (%)
            </label>
            <input
              type="range"
              min="0"
              max="50"
              value={scenario.incomeReduction}
              onChange={(e) => setScenario(prev => ({ ...prev, incomeReduction: parseInt(e.target.value) }))}
              className="w-full"
            />
            <span className="text-sm text-gray-600">{scenario.incomeReduction}%</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              زيادة النفقات (%)
            </label>
            <input
              type="range"
              min="0"
              max="50"
              value={scenario.expenseIncrease}
              onChange={(e) => setScenario(prev => ({ ...prev, expenseIncrease: parseInt(e.target.value) }))}
              className="w-full"
            />
            <span className="text-sm text-gray-600">{scenario.expenseIncrease}%</span>
          </div>
        </div>

        <Button
          onClick={simulateScenario}
          className="bg-orange-600 hover:bg-orange-700 text-white mb-4"
        >
          تشغيل المحاكاة
        </Button>

        {showResults && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h4 className="font-medium text-orange-900 mb-3">نتائج المحاكاة (3 أشهر):</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-orange-700">الدخل المتوقع:</p>
                <p className="font-bold text-orange-900">{formatCurrency(projectedIncome)}</p>
              </div>
              <div>
                <p className="text-orange-700">النفقات المتوقعة:</p>
                <p className="font-bold text-orange-900">{formatCurrency(projectedExpenses)}</p>
              </div>
              <div>
                <p className="text-orange-700">الرصيد الشهري:</p>
                <p className={`font-bold ${projectedBalance >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                  {formatCurrency(projectedBalance)}
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-orange-200">
              <p className="text-orange-700">الرصيد بعد 3 أشهر:</p>
              <p className={`text-lg font-bold ${(balance.total + projectedBalance * 3) >= 0 ? 'text-green-900' : 'text-red-900'}`}>
                {formatCurrency(balance.total + projectedBalance * 3)}
              </p>
            </div>
          </div>
        )}
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">جارٍ تحميل التقارير...</p>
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
          <h1 className="text-2xl font-bold text-gray-900">التقارير والتحليلات</h1>
          <p className="text-gray-600">رؤى مالية شاملة</p>
        </div>

        <div className="w-32"></div>
      </div>

      {/* الإحصائيات السريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">إجمالي المعاملات</p>
              <p className="text-2xl font-bold text-blue-900">{analytics.totalTransactions}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">متوسط الإنفاق اليومي</p>
              <p className="text-xl font-bold text-red-900">{formatCurrency(analytics.dailyAverageExpense)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-600 font-medium">الفئة الأكثر إنفاقاً</p>
              <p className="text-lg font-bold text-amber-900">{analytics.topSpendingCategory}</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">معدل الادخار</p>
              <p className="text-2xl font-bold text-green-900">{analytics.savingsRate}%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* الإنفاق حسب الفئات */}
      {categorySpending.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-emerald-600" />
            الإنفاق حسب الفئات
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {categorySpending.map((category, index) => (
              <div key={category.category} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-medium text-gray-900">{category.category}</span>
                  </div>
                  <span className="text-sm text-gray-600">{category.percentage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full"
                    style={{ width: `${category.percentage}%` }}
                  ></div>
                </div>
                <p className="text-sm font-medium text-gray-900">{formatCurrency(category.amount)}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* محاكاة الأزمة */}
      <CrisisSimulation />

      {/* رسالة إذا لم توجد بيانات */}
      {transactions.length === 0 && (
        <Card className="p-6 text-center">
          <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد بيانات للعرض</h3>
          <p className="text-gray-600">أضف بعض المعاملات لرؤية التقارير والتحليلات</p>
        </Card>
      )}
    </div>
  );
}
