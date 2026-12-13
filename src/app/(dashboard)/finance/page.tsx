'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CreditCard, FileText, DollarSign, LayoutDashboard } from 'lucide-react'

const FeeCategoryTable = dynamic(() => import('@/components/finance/FeeCategoryTable').then(m => m.FeeCategoryTable), { ssr: false })
const InvoiceTable = dynamic(() => import('@/components/finance/InvoiceTable').then(m => m.InvoiceTable), { ssr: false })
const PaymentTable = dynamic(() => import('@/components/finance/PaymentTable').then(m => m.PaymentTable), { ssr: false })

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finance</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage finances, invoices, and payments
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard">
            <LayoutDashboard className="w-4 h-4 mr-2" /> Overview
          </TabsTrigger>
          <TabsTrigger value="categories">
            <DollarSign className="w-4 h-4 mr-2" /> Fee Categories
          </TabsTrigger>
          <TabsTrigger value="invoices">
            <FileText className="w-4 h-4 mr-2" /> Invoices
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="w-4 h-4 mr-2" /> Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <FinanceDashboard />
        </TabsContent>

        <TabsContent value="categories">
          <FeeCategoryTable />
        </TabsContent>

        <TabsContent value="invoices">
          <InvoiceTable />
        </TabsContent>

        <TabsContent value="payments">
          <PaymentTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

async function FinanceDashboard() {
  // This will be rendered as a server component
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}/api/finance/dashboard-stats`, { cache: 'no-store' })
  if (!res.ok) return <div className="card p-4">Failed to load dashboard stats</div>
  const data = await res.json()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(data.totalRevenue || 0)}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Outstanding</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            {formatCurrency(data.outstandingAmount || 0)}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Pending Payments</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{data.pendingCount || 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Overdue Invoices</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{data.overdueCount || 0}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Invoices</h2>
          </div>
          <div className="card-body p-0">
            {data.recentInvoices?.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No invoices yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Student</th>
                      <th>Amount Due</th>
                      <th>Status</th>
                      <th>Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentInvoices?.map((invoice: any) => (
                      <tr key={invoice.id}>
                        <td className="font-mono text-sm">{invoice.invoiceNumber}</td>
                        <td>
                          {invoice.student?.user
                            ? `${invoice.student.user.firstName} ${invoice.student.user.lastName}`
                            : '—'}
                        </td>
                        <td className="font-medium">{formatCurrency(invoice.amountDue)}</td>
                        <td>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              invoice.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : invoice.status === 'FAILED'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                : invoice.status === 'PARTIAL'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                : invoice.status === 'REFUNDED'
                                ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                            }`}
                          >
                            {invoice.status}
                          </span>
                        </td>
                        <td className="text-sm text-gray-500">
                          {new Date(invoice.dueDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Payments</h2>
          </div>
          <div className="card-body p-0">
            {data.recentPayments?.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No payments yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Payment #</th>
                      <th>Invoice</th>
                      <th>Student</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentPayments?.map((payment: any) => (
                      <tr key={payment.id}>
                        <td className="font-mono text-sm">{payment.paymentNumber}</td>
                        <td className="text-sm">{payment.invoice?.invoiceNumber}</td>
                        <td>
                          {payment.invoice?.student?.user
                            ? `${payment.invoice.student.user.firstName} ${payment.invoice.student.user.lastName}`
                            : '—'}
                        </td>
                        <td className="font-medium text-green-600 dark:text-green-400">
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="text-sm text-gray-500">{payment.paymentMethod}</td>
                        <td className="text-sm text-gray-500">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}