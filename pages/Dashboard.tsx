import React, { useContext, useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DataContext } from '../context/DataContext';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import Icon from '../components/Icon';
import { useLocalization } from '../context/LocalizationContext';
import { formatCurrency } from '../utils/formatting';
import { calculateCustomerDue } from '../utils/calculations';
import { Page, Sale } from '../types';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import { useAuth } from '../context/AuthContext';

const KpiCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <Card className="flex items-start gap-4">
        <div className="bg-primary/10 text-primary p-3 rounded-lg">
            <Icon className="w-6 h-6">{icon}</Icon>
        </div>
        <div>
            <p className="text-sm font-medium text-text-secondary">{title}</p>
            <p className="text-2xl font-bold text-text-primary mt-1">{value}</p>
        </div>
    </Card>
);

const ActionableListItem: React.FC<{ icon: React.ReactNode, title: string, value: string | number, onClick: () => void, colorClass: string }> = ({ icon, title, value, onClick, colorClass }) => (
    <button onClick={onClick} className="flex items-center gap-3 p-2 rounded-lg hover:bg-subtle w-full text-left">
        <div className={`p-2 rounded-lg ${colorClass}`}>
            <Icon className="w-5 h-5">{icon}</Icon>
        </div>
        <div>
            <p className="font-semibold">{title}</p>
            <p className="text-sm text-text-secondary">{value}</p>
        </div>
        <Icon className="w-4 h-4 text-text-secondary ml-auto"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" /></svg></Icon>
    </button>
);


const Dashboard: React.FC<{ setCurrentPage: (page: Page) => void }> = ({ setCurrentPage }) => {
  const { 
    sales, products, activeStore, customers, purchases, expenses, 
    saleReturns, customerPayments, suppliers, supplierPayments, purchaseReturns 
  } = useContext(DataContext);
  const { settings } = useSettings();
  const { mode, theme } = useTheme();
  const { t } = useLocalization();
  const { user } = useAuth();
  
  const [chartPrimaryColor, setChartPrimaryColor] = useState('hsl(220, 70%, 50%)');
  const [chartGridColor, setChartGridColor] = useState('rgb(226, 232, 240)');
  const [chartTextColor, setChartTextColor] = useState('rgb(100, 116, 139)');

  const PIE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];


  useEffect(() => {
    const rootStyle = getComputedStyle(document.documentElement);
    setChartPrimaryColor(rootStyle.getPropertyValue('--primary').trim());
    setChartGridColor(rootStyle.getPropertyValue('--border').trim());
    setChartTextColor(rootStyle.getPropertyValue('--text-secondary').trim());
  }, [mode, theme]);

  const dashboardData = useMemo(() => {
    if (!activeStore) return null;
    const today = new Date();
    const todayStart = new Date(today.setHours(0,0,0,0));

    const storeSales = sales.filter(s => s.storeId === activeStore.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const todaySales = storeSales.filter(s => new Date(s.date) >= todayStart);

    const revenueToday = todaySales.reduce((sum, s) => sum + s.amount, 0);
    const profitToday = todaySales.reduce((sum, s) => {
        const cogs = s.products.reduce((cost, p) => cost + p.unitCost * p.quantity, 0);
        return sum + (s.subtotal - (s.discountAmount || 0) - cogs);
    }, 0);
    
    const customerDue = customers.reduce((total, c) => total + calculateCustomerDue(c, sales, saleReturns, customerPayments), 0);

    const supplierDue = suppliers.reduce((total, s) => {
        const pTotal = purchases.filter(p => p.supplierId === s.id).reduce((sum, p) => sum + p.totalCost, 0);
        const paidTotal = supplierPayments.filter(p => p.supplierId === s.id).reduce((sum, p) => sum + p.amount, 0);
        const returnsTotal = purchaseReturns.filter(r => r.supplierId === s.id).reduce((sum, r) => sum + r.returnAmount, 0);
        return total + (s.openingBalance + pTotal - paidTotal - returnsTotal);
    }, 0);

    const totalStockValue = products.flatMap(p => p.variations)
      .reduce((totalValue, v) => {
          const variationStockValue = v.batches.reduce((batchValue, b) => {
              const stockInStore = b.stockByStore[activeStore.id] || 0;
              return batchValue + (stockInStore * b.costPrice);
          }, 0);
          return totalValue + variationStockValue;
      }, 0);

    const salesByPaymentMethod = todaySales.reduce((acc, sale) => {
        const methods = sale.paymentMethod.split(', ');
        // Distribute the total paid amount among the methods used for that sale
        const amountPerMethod = sale.totalPaid / methods.length;
        methods.forEach(method => {
            const trimmedMethod = method.trim();
            if (trimmedMethod) {
                acc[trimmedMethod] = (acc[trimmedMethod] || 0) + amountPerMethod;
            }
        });
        return acc;
    }, {} as Record<string, number>);
    const paymentMethodChartData = Object.entries(salesByPaymentMethod).map(([name, value]) => ({ name, value }));

    const recentSales = storeSales.slice(0, 5);

    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const expiringSoonCount = products.flatMap(p => p.variations).flatMap(v => v.batches)
        .filter(b => b.stockByStore[activeStore.id] > 0 && new Date(b.expiryDate) <= thirtyDaysFromNow).length;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const salesByMonth: Record<string, number> = {};
    const purchasesByMonth: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = d.toLocaleString('default', { month: 'short' });
        salesByMonth[monthKey] = 0;
        purchasesByMonth[monthKey] = 0;
    }

    sales.filter(s => new Date(s.date) >= sixMonthsAgo).forEach(s => {
        const monthKey = new Date(s.date).toLocaleString('default', { month: 'short' });
        salesByMonth[monthKey] = (salesByMonth[monthKey] || 0) + s.amount;
    });
    purchases.filter(p => new Date(p.purchaseDate) >= sixMonthsAgo).forEach(p => {
        const monthKey = new Date(p.purchaseDate).toLocaleString('default', { month: 'short' });
        purchasesByMonth[monthKey] = (purchasesByMonth[monthKey] || 0) + p.totalCost;
    });
    const monthlyComparison = Object.keys(salesByMonth).map(month => ({ month, Sales: salesByMonth[month], Purchases: purchasesByMonth[month] }));

    const topSellingToday = todaySales.flatMap(s => s.products)
        .reduce((acc, p) => {
            const key = `${p.medicineName} (${p.variationName})`;
            acc[key] = (acc[key] || 0) + p.quantity;
            return acc;
        }, {} as Record<string, number>);
    const top5 = Object.entries(topSellingToday).sort((a,b) => Number(b[1]) - Number(a[1])).slice(0, 5);

    const lowStockItems = products.flatMap(p => p.variations.map(v => {
        const stock = v.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0);
        return { name: `${p.name} (${v.name})`, stock, reorderPoint: v.reorderPoint, id: v.id };
    })).filter(item => item.stock > 0 && item.stock <= item.reorderPoint).sort((a,b) => a.stock - b.stock).slice(0, 5);
    
    return { revenueToday, profitToday, ordersToday: todaySales.length, customerDue, supplierDue, totalStockValue, paymentMethodChartData, recentSales, expiringSoonCount, monthlyComparison, top5, lowStockItems };
}, [activeStore, sales, products, customers, purchases, expenses, saleReturns, customerPayments, suppliers, supplierPayments, purchaseReturns, settings.lowStockThreshold]);

  if (!dashboardData) {
      return <div>Please select an active store in settings.</div>
  }

  return (
      <div className="space-y-6">
        <PageHeader 
          title={`${t('good_morning')}, ${user?.name.split(' ')[0]}!`}
          description={`${t('dashboard_welcome')} ${activeStore?.name}.`}
        />
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          <KpiCard title={t('todays_revenue')} value={formatCurrency(dashboardData.revenueToday, settings)} icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3.75a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5a.75.75 0 01.75-.75zM5.994 6.428a.75.75 0 01.033 1.059l-1.2 1.5a.75.75 0 11-1.2-1.006l1.2-1.5a.75.75 0 011.167-.053zM14.006 6.428a.75.75 0 011.167.053l1.2 1.5a.75.75 0 01-1.2 1.006l-1.2-1.5a.75.75 0 01.033-1.059zM10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-1.5a6.5 6.5 0 100-13 6.5 6.5 0 000 13z" clipRule="evenodd" /></svg>} />
          <KpiCard title={t('todays_profit')} value={formatCurrency(dashboardData.profitToday, settings)} icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 5.25A2.25 2.25 0 013.25 3h13.5A2.25 2.25 0 0119 5.25v9.5A2.25 2.25 0 0116.75 17H3.25A2.25 2.25 0 011 14.75v-9.5zm1.5 0v9.5c0 .414.336.75.75.75h13.5a.75.75 0 00.75-.75v-9.5a.75.75 0 00-.75-.75H3.25a.75.75 0 00-.75.75z" clipRule="evenodd" /><path d="M6.337 10.337a.75.75 0 01.106-1.06l3.25-3.25a.75.75 0 011.06 0l2.25 2.25a.75.75 0 010 1.06l-3.25 3.25a.75.75 0 01-1.06 0l-2.25-2.25a.75.75 0 01-.106-.53z" /></svg>} />
          <KpiCard title={t('customer_dues')} value={formatCurrency(dashboardData.customerDue, settings)} icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 00.41-1.412A9.957 9.957 0 0010 12c-2.31 0-4.438.784-6.131 2.095z" /></svg>} />
          <KpiCard title={t('supplier_dues')} value={formatCurrency(dashboardData.supplierDue, settings)} icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.25 4A2.25 2.25 0 001 6.25v7.5A2.25 2.25 0 003.25 16h7.5A2.25 2.25 0 0013 13.75v-7.5A2.25 2.25 0 0010.75 4h-7.5zM19 6.25a2.25 2.25 0 00-2.25-2.25H9.92a.75.75 0 000 1.5h6.83A.75.75 0 0117.5 6.25v6.83a.75.75 0 001.5 0v-6.83z" /></svg>} />
          <KpiCard title={t('total_stock_value')} value={formatCurrency(dashboardData.totalStockValue, settings)} icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.5 7.5a.5.5 0 00-1 0v5a.5.5 0 001 0v-5zM12 7.5a.5.5 0 01-.5.5h-1a.5.5 0 010-1h1a.5.5 0 01.5.5z" clipRule="evenodd" /></svg>} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-4">{t('monthly_overview')}</h2>
              <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dashboardData.monthlyComparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                      <XAxis dataKey="month" tick={{ fill: chartTextColor, fontSize: 12 }} />
                      <YAxis tick={{ fill: chartTextColor, fontSize: 12 }} tickFormatter={v => formatCurrency(v, settings)} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: `1px solid ${chartGridColor}`, borderRadius: 'var(--radius)'}} labelStyle={{ color: 'var(--text-primary)', fontWeight: '600' }} formatter={(v: number) => formatCurrency(v, settings)}/>
                      <Legend wrapperStyle={{fontSize: "12px"}}/>
                      <Bar dataKey="Sales" fill={chartPrimaryColor} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Purchases" fill="var(--warning)" radius={[4, 4, 0, 0]} />
                  </BarChart>
              </ResponsiveContainer>
            </Card>

            <div className="space-y-6">
                <Card>
                    <h2 className="text-lg font-semibold mb-2">{t('sales_by_payment_method')}</h2>
                    <ResponsiveContainer width="100%" height={150}>
                        <PieChart>
                            <Pie data={dashboardData.paymentMethodChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8">
                                {dashboardData.paymentMethodChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => formatCurrency(value, settings)} />
                            <Legend wrapperStyle={{fontSize: "12px"}}/>
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
                 <Card>
                    <h2 className="text-lg font-semibold mb-2">{t('inventory_alerts')}</h2>
                    <div className="space-y-3">
                        <ActionableListItem
                            title={t('low_stock_items')}
                            value={`${dashboardData.lowStockItems.length} products need reordering`}
                            onClick={() => setCurrentPage('reports_low_stock')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg>}
                            colorClass="bg-warning/10 text-warning"
                        />
                        <ActionableListItem
                            title={t('expiring_soon')}
                            value={`${dashboardData.expiringSoonCount} batches expiring in 30 days`}
                            onClick={() => setCurrentPage('inventory_expiry')}
                            icon={<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" /></svg>}
                            colorClass="bg-danger/10 text-danger"
                        />
                    </div>
                </Card>
            </div>
        </div>

        <Card>
            <h2 className="text-xl font-semibold mb-4">{t('recent_transactions')}</h2>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Customer</th>
                            <th>Time</th>
                            <th className="text-right">Amount</th>
                            <th className="text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dashboardData.recentSales.map((sale: Sale) => (
                            <tr key={sale.id}>
                                <td className="font-mono">{sale.invoiceId}</td>
                                <td>{sale.customerName}</td>
                                <td>{new Date(sale.date).toLocaleTimeString()}</td>
                                <td className="text-right font-medium">{formatCurrency(sale.amount, settings)}</td>
                                <td className="text-center">
                                     <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-md ${
                                        sale.paymentStatus === 'Paid' ? 'bg-accent/10 text-accent' : 
                                        sale.paymentStatus === 'Partial' ? 'bg-warning/10 text-warning' : 'bg-danger/10 text-danger'}`
                                     }>
                                        {sale.paymentStatus}
                                     </span>
                                </td>
                            </tr>
                        ))}
                        {dashboardData.recentSales.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center p-8 text-text-secondary">No sales recorded yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
      </div>
  );
};

export default Dashboard;