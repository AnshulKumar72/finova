import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'

export type CashFlowPoint = { label: string; income: number; expense: number }
export type CategoryPoint = { name: string; value: number; color: string }

export function CashFlowChart({
  data,
  formatRupees,
}: {
  data: CashFlowPoint[]
  formatRupees: (rupees: number) => string
}) {
  return <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data} margin={{ top: 10, right: 7, left: -20, bottom: 0 }}>
      <defs><linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={.27} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="var(--chart-grid)" />
      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }} tickFormatter={(value) => `₹${value / 1000}k`} />
      <Tooltip formatter={(value) => formatRupees(Number(value))} contentStyle={{ borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)' }} />
      <Area type="monotone" dataKey="income" name="Income" stroke="#6366f1" strokeWidth={2.5} fill="url(#incomeGradient)" />
      <Area type="monotone" dataKey="expense" name="Expenses" stroke="#f43f5e" strokeWidth={2} fill="transparent" />
    </AreaChart>
  </ResponsiveContainer>
}

export function CategoryPieChart({
  data,
  totalLabel,
  formatAmount,
}: {
  data: CategoryPoint[]
  totalLabel: string
  formatAmount: (paise: number) => string
}) {
  return <>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={3} stroke="none">
          {data.map((item) => <Cell key={item.name} fill={item.color} />)}
        </Pie>
        <Tooltip formatter={(value) => formatAmount(Number(value))} />
      </PieChart>
    </ResponsiveContainer>
    <div className="pie-center"><strong>{totalLabel}</strong><span>Total spent</span></div>
  </>
}
