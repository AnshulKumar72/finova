// import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
// import type { ChangeEvent, FormEvent } from 'react'
// import {
//   ArrowDownLeft, ArrowDownToLine, ArrowUpRight, BarChart3, Bell, CalendarDays, Check,
//   ChevronDown, ChevronRight, CircleHelp, CreditCard, Download, FileUp, Filter, LayoutDashboard,
//   Menu, Moon, MoreHorizontal, Pencil, PiggyBank, Plus, ReceiptIndianRupee, Search,
//   Settings, Sparkles, Sun, Target, Trash2, TrendingUp, WalletCards, X,
// } from 'lucide-react'
// import './App.css'

// const CashFlowChart = lazy(() => import('./FinanceCharts').then((module) => ({ default: module.CashFlowChart })))
// const CategoryPieChart = lazy(() => import('./FinanceCharts').then((module) => ({ default: module.CategoryPieChart })))
// type TxType = 'income' | 'expense'
// type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly'
// type Transaction = {
//   id: string
//   title: string
//   type: TxType
//   category: string
//   date: string
//   amountPaise: number
//   method: string
//   notes: string
//   recurring?: Frequency
//   nextDate?: string
// }
// type Budget = { id: string; category: string; limitPaise: number }
// type Goal = { id: string; name: string; targetPaise: number; savedPaise: number; targetDate: string; monthlyPaise: number }
// type Notice = { id: string; title: string; body: string; date: string; read: boolean; level?: number }
// type Preferences = {
//   thresholds: number[]
//   emailEnabled: boolean
//   expenseEmails: boolean
//   budgetAlertEmails: boolean
//   recommendationEmails: boolean
//   dailyEmail: boolean
//   weeklyEmail: boolean
//   monthlyEmail: boolean
//   dailyTime: string
//   dailyReportTime: string
//   weeklyDay: string
//   monthlyDate: number
//   monthlyReportTime: string
//   timezone: string
//   name: string
//   email: string
// }
// type Period = '7 days' | '30 days' | '3 months' | '6 months' | '1 year'
// type AuthMode = 'login' | 'register' | 'forgot' | 'reset'

// const expenseCategories = ['Food & Dining', 'Transportation', 'Shopping', 'Education', 'Rent', 'Electricity & Bills', 'Internet & Mobile', 'Healthcare', 'Entertainment', 'Travel', 'Subscriptions', 'Personal', 'Other Expenses']
// const incomeCategories = ['Salary', 'Freelancing', 'Business', 'Internship', 'Bonus', 'Investments', 'Other Income']
// const paymentMethods = ['UPI', 'Debit card', 'Credit card', 'Cash', 'Bank transfer', 'Other']
// const palette = ['#6366f1', '#a78bfa', '#fb7185', '#f59e0b', '#10b981', '#38bdf8', '#94a3b8']
// const dataKeys = {
//   transactions: 'finova.transactions.v1',
//   budgets: 'finova.budgets.v1',
//   goals: 'finova.goals.v1',
//   notices: 'finova.notifications.v1',
//   preferences: 'finova.preferences.v1',
//   theme: 'finova.theme.v1',
// }
// const defaultPreferences: Preferences = {
//   thresholds: [50, 75, 90, 100],
//   emailEnabled: false,
//   expenseEmails: false,
//   budgetAlertEmails: false,
//   recommendationEmails: false,
//   dailyEmail: true,
//   weeklyEmail: true,
//   monthlyEmail: true,
//   dailyTime: '20:00',
//   dailyReportTime: '20:00',
//   weeklyDay: 'Sunday',
//   monthlyDate: 1,
//   monthlyReportTime: '09:00',
//   timezone: 'Asia/Kolkata',
//   name: 'Arjun Kapoor',
//   email: '',
// }

// type ApiTransaction = Omit<Transaction, 'id' | 'date' | 'nextDate'> & { _id: string; date: string; nextDate?: string }
// type ApiGoal = Omit<Goal, 'id' | 'targetDate'> & { _id: string; targetDate?: string }
// type ApiBudget = Omit<Budget, 'id'> & { _id: string; spentPaise?: number }
// type ApiNotice = Omit<Notice, 'id' | 'date'> & { _id: string; createdAt: string }

// async function apiRequest<T>(path: string, init: RequestInit = {}, canRefresh = true): Promise<T> {
//   const response = await fetch(`/api${path}`, {
//     ...init,
//     credentials: 'include',
//     headers: { 'Content-Type': 'application/json', ...init.headers },
//   })
//   if (response.status === 401 && canRefresh && path !== '/auth/login' && path !== '/auth/register' && path !== '/auth/refresh') {
//     const refreshed = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
//     if (refreshed.ok) return apiRequest<T>(path, init, false)
//   }
//   const payload = await response.json().catch(() => ({})) as { error?: string; details?: string[] } & T
//   if (!response.ok) throw new Error([payload.error, ...(payload.details ?? [])].filter(Boolean).join(' '))
//   return payload
// }

// const fromApiTransaction = (tx: ApiTransaction): Transaction => ({ ...tx, id: tx._id, date: tx.date.slice(0, 16), nextDate: tx.nextDate?.slice(0, 16) })
// const fromApiGoal = (goal: ApiGoal): Goal => ({ ...goal, id: goal._id, targetDate: goal.targetDate?.slice(0, 10) ?? '' })
// const fromApiBudget = (budget: ApiBudget): Budget => ({ id: budget._id, category: budget.category, limitPaise: budget.limitPaise })
// const fromApiNotice = (item: ApiNotice): Notice => ({ ...item, id: item._id, date: item.createdAt })
// const toApiPreferences = (prefs: Preferences) => ({
//   emailEnabled: prefs.emailEnabled,
//   expenseEmails: prefs.expenseEmails,
//   budgetAlertEmails: prefs.budgetAlertEmails,
//   recommendationEmails: prefs.recommendationEmails,
//   dailyReport: prefs.dailyEmail,
//   weeklyReport: prefs.weeklyEmail,
//   monthlyReport: prefs.monthlyEmail,
//   dailyReportTime: prefs.dailyTime,
//   weeklyReportDay: prefs.weeklyDay,
//   monthlyReportDate: prefs.monthlyDate,
//   monthlyReportTime: prefs.monthlyReportTime,
//   timezone: prefs.timezone,
//   budgetThresholds: prefs.thresholds,
// })

// const readLocal = <T,>(key: string, fallback: T): T => {
//   try {
//     const raw = localStorage.getItem(key)
//     return raw ? JSON.parse(raw) as T : fallback
//   } catch (error) {
//     console.error(`Unable to load saved finance data for "${key}".`, error)
//     return fallback
//   }
// }
// const saveLocal = (key: string, value: unknown) => {
//   try {
//     localStorage.setItem(key, JSON.stringify(value))
//   } catch (error) {
//     console.error(`Unable to save finance data for "${key}".`, error)
//   }
// }
// const money = (paise: number) => new Intl.NumberFormat('en-IN', {
//   style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
// }).format(paise / 100)
// const getBudgetStatus = (budget: Budget, items: Transaction[]) => {
//   const spent = items.filter((tx) => tx.type === 'expense' && (budget.category === 'Overall' || tx.category === budget.category)).reduce((sum, tx) => sum + tx.amountPaise, 0)
//   return { spent, percent: budget.limitPaise ? spent / budget.limitPaise * 100 : 0 }
// }
// const paiseFromRupees = (value: FormDataEntryValue | null) => {
//   const rupees = Number(value)
//   return Number.isFinite(rupees) ? Math.round(rupees * 100) : 0
// }
// const monthKey = (date: string | Date) => {
//   const d = new Date(date)
//   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
// }
// const dateInputValue = (date = new Date()) => {
//   const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
//   return local.toISOString().slice(0, 16)
// }
// const dateLabel = (iso: string) => new Intl.DateTimeFormat('en-IN', {
//   dateStyle: 'medium', timeStyle: 'short',
// }).format(new Date(iso))
// const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
// function getDemoTransactions(): Transaction[] {
//   const now = new Date()
//   const ago = (days: number, hour = 12) => {
//     const date = new Date(now)
//     date.setDate(now.getDate() - days)
//     date.setHours(hour, 0, 0, 0)
//     return date.toISOString().slice(0, 16)
//   }
//   return [
//     { id: 'demo-salary', title: 'Monthly salary', type: 'income', category: 'Salary', date: ago(2, 9), amountPaise: 8200000, method: 'Bank transfer', notes: 'Demo data' },
//     { id: 'demo-rent', title: 'House rent', type: 'expense', category: 'Rent', date: ago(3), amountPaise: 2200000, method: 'UPI', notes: 'Demo data' },
//     { id: 'demo-grocery', title: 'Grocery shopping', type: 'expense', category: 'Food & Dining', date: ago(1), amountPaise: 245000, method: 'Debit card', notes: 'Demo data' },
//     { id: 'demo-shopping', title: 'Online purchase', type: 'expense', category: 'Shopping', date: ago(4), amountPaise: 420000, method: 'Credit card', notes: 'Demo data' },
//     { id: 'demo-ride', title: 'Cab ride', type: 'expense', category: 'Transportation', date: ago(5), amountPaise: 68000, method: 'UPI', notes: 'Demo data' },
//     { id: 'demo-bills', title: 'Electricity bill', type: 'expense', category: 'Electricity & Bills', date: ago(6), amountPaise: 185000, method: 'UPI', notes: 'Demo data' },
//     { id: 'demo-food', title: 'Cafe lunch', type: 'expense', category: 'Food & Dining', date: ago(8), amountPaise: 89000, method: 'UPI', notes: 'Demo data' },
//     { id: 'demo-last-salary', title: 'Monthly salary', type: 'income', category: 'Salary', date: ago(34), amountPaise: 7800000, method: 'Bank transfer', notes: 'Demo data' },
//     { id: 'demo-last-rent', title: 'House rent', type: 'expense', category: 'Rent', date: ago(35), amountPaise: 2200000, method: 'UPI', notes: 'Demo data' },
//     { id: 'demo-last-food', title: 'Dining and groceries', type: 'expense', category: 'Food & Dining', date: ago(36), amountPaise: 198000, method: 'Debit card', notes: 'Demo data' },
//   ]
// }
// const demoBudgets: Budget[] = [
//   { id: 'demo-overall', category: 'Overall', limitPaise: 8000000 },
//   { id: 'demo-food-budget', category: 'Food & Dining', limitPaise: 900000 },
//   { id: 'demo-shop-budget', category: 'Shopping', limitPaise: 700000 },
// ]
// const demoGoals: Goal[] = [
//   { id: 'demo-emergency', name: 'Emergency fund', targetPaise: 50000000, savedPaise: 17500000, targetDate: '2027-12-31', monthlyPaise: 2500000 },
//   { id: 'demo-travel', name: 'Japan trip', targetPaise: 15000000, savedPaise: 5400000, targetDate: '2027-06-30', monthlyPaise: 1200000 },
// ]

// const parseCSV = (text: string) => {
//   const rows: string[][] = []
//   let row: string[] = []
//   let field = ''
//   let quoted = false
//   for (let i = 0; i < text.length; i++) {
//     const char = text[i]
//     if (char === '"' && quoted && text[i + 1] === '"') { field += '"'; i++ }
//     else if (char === '"') quoted = !quoted
//     else if (char === ',' && !quoted) { row.push(field); field = '' }
//     else if ((char === '\n' || char === '\r') && !quoted) {
//       if (char === '\r' && text[i + 1] === '\n') i++
//       row.push(field); rows.push(row); row = []; field = ''
//     } else field += char
//   }
//   if (field || row.length) { row.push(field); rows.push(row) }
//   return rows
// }
// const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`

// function App() {
//   const [today] = useState(() => new Date())
//   const [authenticated, setAuthenticated] = useState(false)
//   const [demoSession, setDemoSession] = useState(false)
//   const [authLoading, setAuthLoading] = useState(true)
//   const [authMode, setAuthMode] = useState<AuthMode>(new URLSearchParams(window.location.search).has('reset') ? 'reset' : 'login')
//   const [authError, setAuthError] = useState('')
//   const [authMessage, setAuthMessage] = useState('')
//   const [mailConfigured, setMailConfigured] = useState(false)
//   const [transactions, setTransactions] = useState<Transaction[]>(() => readLocal(dataKeys.transactions, getDemoTransactions()))
//   const [budgets, setBudgets] = useState<Budget[]>(() => readLocal(dataKeys.budgets, demoBudgets))
//   const [goals, setGoals] = useState<Goal[]>(() => readLocal(dataKeys.goals, demoGoals))
//   const [notices, setNotices] = useState<Notice[]>(() => readLocal(dataKeys.notices, []))
//   const [prefs, setPrefs] = useState<Preferences>(() => ({ ...defaultPreferences, ...readLocal(dataKeys.preferences, defaultPreferences) }))
//   const [dark, setDark] = useState(() => readLocal(dataKeys.theme, true))
//   const [activeNav, setActiveNav] = useState('Dashboard')
//   const [period, setPeriod] = useState<Period>('6 months')
//   const [search, setSearch] = useState('')
//   const [typeFilter, setTypeFilter] = useState('All types')
//   const [categoryFilter, setCategoryFilter] = useState('All categories')
//   const [sortOrder, setSortOrder] = useState('Newest first')
//   const [modal, setModal] = useState<'transaction' | 'budget' | 'goal' | 'contribution' | null>(null)
//   const [editTx, setEditTx] = useState<Transaction | null>(null)
//   const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
//   const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
//   const [contributionGoal, setContributionGoal] = useState<Goal | null>(null)
//   const [txType, setTxType] = useState<TxType>('expense')
//   const [drawerOpen, setDrawerOpen] = useState(false)
//   const [notice, setNotice] = useState('')
//   const [reportStart, setReportStart] = useState('')
//   const [reportEnd, setReportEnd] = useState('')

//   useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; saveLocal(dataKeys.theme, dark) }, [dark])
//   useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.transactions, transactions) }, [transactions, authenticated, demoSession])
//   useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.budgets, budgets) }, [budgets, authenticated, demoSession])
//   useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.goals, goals) }, [goals, authenticated, demoSession])
//   useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.notices, notices) }, [notices, authenticated, demoSession])
//   useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.preferences, prefs) }, [prefs, authenticated, demoSession])

//   const loadAccount = async () => {
//     const [txData, budgetData, goalData, noticeData, prefData, profileData] = await Promise.all([
//       apiRequest<{ transactions: ApiTransaction[] }>('/transactions'),
//       apiRequest<{ budgets: ApiBudget[] }>('/budgets'),
//       apiRequest<{ goals: ApiGoal[] }>('/goals'),
//       apiRequest<{ notifications: ApiNotice[] }>('/notifications'),
//       apiRequest<{ preferences: Omit<Preferences, 'thresholds' | 'dailyEmail' | 'weeklyEmail' | 'monthlyEmail' | 'dailyTime' | 'weeklyDay' | 'monthlyDate' | 'name' | 'email'> & { budgetThresholds: number[]; dailyReport: boolean; weeklyReport: boolean; monthlyReport: boolean; dailyReportTime: string; weeklyReportDay: string; monthlyReportDate: number }; mailConfigured: boolean }>('/preferences'),
//       apiRequest<{ user: { fullName: string; email: string } }>('/auth/me'),
//     ])
//     setTransactions(txData.transactions.map(fromApiTransaction))
//     setBudgets(budgetData.budgets.map(fromApiBudget))
//     setGoals(goalData.goals.map(fromApiGoal))
//     setNotices(noticeData.notifications.map(fromApiNotice))
//     setMailConfigured(prefData.mailConfigured)
//     setDemoSession(false)
//     setPrefs((current) => ({
//       ...current,
//       ...prefData.preferences,
//       thresholds: prefData.preferences.budgetThresholds,
//       dailyEmail: prefData.preferences.dailyReport,
//       weeklyEmail: prefData.preferences.weeklyReport,
//       monthlyEmail: prefData.preferences.monthlyReport,
//       dailyTime: prefData.preferences.dailyReportTime,
//       weeklyDay: prefData.preferences.weeklyReportDay,
//       monthlyDate: prefData.preferences.monthlyReportDate,
//       name: profileData.user.fullName,
//       email: profileData.user.email,
//     }))
//     setAuthenticated(true)
//   }
//   useEffect(() => {
//     let active = true
//     void apiRequest<{ authenticated: boolean }>('/auth/session', {}, false).then((session) => {
//       if (session.authenticated) return loadAccount()
//       if (active) setAuthenticated(false)
//       return undefined
//     }).catch((error: unknown) => {
//       console.error('Unable to check the Finova session.', error)
//       if (active) setAuthenticated(false)
//     }).finally(() => { if (active) setAuthLoading(false) })
//     return () => { active = false }
//   }, [])

//   const currentMonth = monthKey(today)
//   const demoMode = transactions.some((tx) => tx.notes === 'Demo data')
//   const previousMonth = monthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1))
//   const monthTransactions = useMemo(() => transactions.filter((tx) => monthKey(tx.date) === currentMonth), [transactions, currentMonth])
//   const totals = (items: Transaction[]) => items.reduce((result, tx) => {
//     result[tx.type] += tx.amountPaise
//     return result
//   }, { income: 0, expense: 0 })
//   const currentTotals = totals(monthTransactions)
//   const previousTotals = totals(transactions.filter((tx) => monthKey(tx.date) === previousMonth))
//   const totalBalance = transactions.reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amountPaise : -tx.amountPaise), 0)
//   const currentMonthStart = new Date(`${currentMonth}-01T00:00:00`)
//   const previousBalance = transactions.filter((tx) => new Date(tx.date) < currentMonthStart).reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amountPaise : -tx.amountPaise), 0)
//   const currentSavings = currentTotals.income - currentTotals.expense
//   const savingsRate = currentTotals.income ? Math.round(currentSavings / currentTotals.income * 100) : 0
//   const previousSavings = previousTotals.income - previousTotals.expense
//   const previousSavingsRate = previousTotals.income ? Math.round(previousSavings / previousTotals.income * 100) : 0
//   const overallBudget = budgets.find((budget) => budget.category === 'Overall')
//   const budgetSpent = overallBudget ? currentTotals.expense : 0
//   const budgetRemaining = overallBudget ? overallBudget.limitPaise - budgetSpent : 0
//   const previousBudgetRemaining = overallBudget ? overallBudget.limitPaise - previousTotals.expense : 0
//   const visibleTransactions = useMemo(() => {
//     let items = [...transactions]
//     if (activeNav === 'Income') items = items.filter((tx) => tx.type === 'income')
//     if (activeNav === 'Expenses') items = items.filter((tx) => tx.type === 'expense')
//     if (typeFilter !== 'All types') items = items.filter((tx) => tx.type === typeFilter.toLowerCase())
//     if (categoryFilter !== 'All categories') items = items.filter((tx) => tx.category === categoryFilter)
//     if (reportStart) items = items.filter((tx) => new Date(tx.date) >= new Date(reportStart))
//     if (reportEnd) items = items.filter((tx) => new Date(tx.date) <= new Date(`${reportEnd}T23:59:59`))
//     items = items.filter((tx) => `${tx.title} ${tx.category} ${tx.method} ${tx.notes}`.toLowerCase().includes(search.toLowerCase()))
//     items.sort((a, b) => sortOrder === 'Amount: high to low' ? b.amountPaise - a.amountPaise : sortOrder === 'Amount: low to high' ? a.amountPaise - b.amountPaise : sortOrder === 'Oldest first' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))
//     return items
//   }, [transactions, activeNav, typeFilter, categoryFilter, reportStart, reportEnd, search, sortOrder])

//   const expensesByCategory = useMemo(() => {
//     const values = new Map<string, number>()
//     monthTransactions.filter((tx) => tx.type === 'expense').forEach((tx) => values.set(tx.category, (values.get(tx.category) ?? 0) + tx.amountPaise))
//     return [...values.entries()].sort((a, b) => b[1] - a[1]).map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }))
//   }, [monthTransactions])
//   const chartData = useMemo(() => {
//     const now = today
//     const dayMode = period === '7 days' || period === '30 days'
//     const count = period === '7 days' ? 7 : period === '30 days' ? 30 : period === '3 months' ? 3 : period === '6 months' ? 6 : 12
//     const result: { label: string; income: number; expense: number }[] = []
//     for (let i = count - 1; i >= 0; i--) {
//       let start: Date, end: Date, label: string
//       if (dayMode) {
//         start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(now.getDate() - i)
//         end = new Date(start); end.setDate(start.getDate() + 1)
//         label = period === '7 days' ? start.toLocaleDateString('en-IN', { weekday: 'short' }) : String(start.getDate())
//       } else {
//         start = new Date(now.getFullYear(), now.getMonth() - i, 1)
//         end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
//         label = start.toLocaleDateString('en-IN', { month: 'short' })
//       }
//       const entries = transactions.filter((tx) => new Date(tx.date) >= start && new Date(tx.date) < end)
//       const sum = totals(entries)
//       result.push({ label, income: sum.income / 100, expense: sum.expense / 100 })
//     }
//     return result
//   }, [transactions, period, today])

//   const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//     setAuthError(''); setAuthMessage('')
//     const form = new FormData(event.currentTarget)
//     const common = { email: String(form.get('email') ?? '').trim(), password: String(form.get('password') ?? '') }
//     try {
//       if (authMode === 'login') {
//         await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(common) }, false)
//         await loadAccount()
//       } else if (authMode === 'register') {
//         await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ ...common, fullName: String(form.get('fullName') ?? '').trim() }) }, false)
//         await loadAccount()
//       } else if (authMode === 'forgot') {
//         const result = await apiRequest<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: common.email }) }, false)
//         setAuthMessage(result.message)
//       } else {
//         const resetToken = new URLSearchParams(window.location.search).get('reset') ?? ''
//         if (common.password !== String(form.get('confirmPassword') ?? '')) throw new Error('Passwords do not match.')
//         await apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: resetToken, password: common.password }) }, false)
//         window.history.replaceState({}, '', window.location.pathname)
//         setAuthMode('login'); setAuthMessage('Password updated. Sign in with your new password.')
//       }
//     } catch (error) {
//       setAuthError(error instanceof Error ? error.message : 'Unable to complete sign-in.')
//     }
//   }
//   const signOut = async () => {
//     if (!demoSession) {
//       try { await apiRequest('/auth/logout', { method: 'POST' }, false) }
//       catch (error) { console.error('Unable to revoke the session on the server.', error) }
//     }
//     setAuthenticated(false); setDemoSession(false); setAuthMode('login'); setAuthMessage(''); setAuthError('')
//   }
//   const useDemoSession = () => {
//     setTransactions(readLocal(dataKeys.transactions, getDemoTransactions()))
//     setBudgets(readLocal(dataKeys.budgets, demoBudgets))
//     setGoals(readLocal(dataKeys.goals, demoGoals))
//     setNotices(readLocal(dataKeys.notices, []))
//     setPrefs({ ...defaultPreferences, ...readLocal(dataKeys.preferences, defaultPreferences) })
//     setDemoSession(true)
//     setAuthenticated(true)
//   }
//   const persistPreferences = async (next: Preferences) => {
//     setPrefs(next)
//     if (!authenticated || demoSession) return
//     try {
//       await Promise.all([
//         apiRequest('/profile', { method: 'PATCH', body: JSON.stringify({ fullName: next.name }) }),
//         apiRequest('/preferences', {
//           method: 'PUT',
//           body: JSON.stringify(toApiPreferences(next)),
//         }),
//       ])
//     } catch (error) {
//       pushToast(error instanceof Error ? error.message : 'Unable to save settings.')
//     }
//   }

//   const pushToast = (message: string) => {
//     setNotice(message)
//     window.setTimeout(() => setNotice(''), 2800)
//   }
//   const addNotice = (title: string, body: string, level?: number) => {
//     setNotices((items) => [{ id: makeId(), title, body, date: new Date().toISOString(), read: false, level }, ...items])
//   }
//   const navItems = [
//     { label: 'Dashboard', icon: LayoutDashboard },
//     { label: 'Transactions', icon: ReceiptIndianRupee },
//     { label: 'Income', icon: ArrowDownLeft },
//     { label: 'Expenses', icon: ArrowUpRight },
//     { label: 'Analytics', icon: BarChart3 },
//     { label: 'Budgets', icon: WalletCards },
//     { label: 'Goals', icon: Target },
//     { label: 'Assistant', icon: Sparkles },
//     { label: 'Recurring', icon: CalendarDays },
//     { label: 'Reports', icon: Download },
//     { label: 'Notifications', icon: Bell },
//     { label: 'Settings', icon: Settings },
//   ]
//   const navigate = (label: string) => { setActiveNav(label); setDrawerOpen(false) }
//   const openNewTransaction = (type: TxType) => {
//     setEditTx(null); setTxType(type); setModal('transaction')
//   }
//   const checkBudgetAlerts = (tx: Transaction) => {
//     if (tx.type !== 'expense') return
//     const thisMonth = [...transactions, tx].filter((item) => monthKey(item.date) === currentMonth && item.type === 'expense')
//     for (const budget of budgets) {
//       const spent = thisMonth.filter((item) => budget.category === 'Overall' || item.category === budget.category).reduce((sum, item) => sum + item.amountPaise, 0)
//       const percentage = budget.limitPaise > 0 ? spent / budget.limitPaise * 100 : 0
//       const threshold = [...prefs.thresholds].sort((a, b) => b - a).find((value) => percentage >= value)
//       if (threshold) {
//         const key = `${currentMonth}-${budget.id}-${threshold}`
//         if (!notices.some((item) => item.id === key)) {
//           setNotices((items) => [{ id: key, title: `${threshold}% budget threshold reached`, body: `${budget.category} is at ${Math.floor(percentage)}% of its ${money(budget.limitPaise)} budget.`, date: new Date().toISOString(), read: false, level: threshold }, ...items])
//         }
//       }
//     }
//   }
//   const saveTransaction = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//     const form = new FormData(event.currentTarget)
//     const amountPaise = paiseFromRupees(form.get('amount'))
//     const title = String(form.get('title') ?? '').trim()
//     if (!title || amountPaise <= 0) { pushToast('Enter a title and an amount greater than ₹0.'); return }
//     const type = txType
//     const recurring = form.get('recurring') === 'on' ? String(form.get('frequency')) as Frequency : undefined
//     const date = String(form.get('date') || dateInputValue())
//     const next = recurring ? new Date(date) : null
//     if (next && recurring) advanceDate(next, recurring)
//     const tx: Transaction = {
//       id: editTx?.id ?? makeId(), title, type,
//       category: String(form.get('category') ?? (type === 'income' ? incomeCategories[0] : expenseCategories[0])),
//       date, amountPaise, method: String(form.get('method') ?? 'UPI'), notes: String(form.get('notes') ?? ''),
//       recurring, nextDate: next ? dateInputValue(next) : undefined,
//     }
//     if (authenticated && !demoSession) {
//       try {
//         const apiTx = {
//           title: tx.title, type: tx.type, category: tx.category, date: new Date(tx.date).toISOString(),
//           amountPaise: tx.amountPaise, method: tx.method, notes: tx.notes,
//           ...(tx.recurring ? { recurring: tx.recurring, nextDate: tx.nextDate ? new Date(tx.nextDate).toISOString() : new Date(tx.date).toISOString() } : {}),
//         }
//         await apiRequest(editTx ? `/transactions/${encodeURIComponent(editTx.id)}` : '/transactions', {
//           method: editTx ? 'PATCH' : 'POST',
//           body: JSON.stringify(apiTx),
//         })
//         await loadAccount()
//       } catch (error) {
//         pushToast(error instanceof Error ? error.message : 'Unable to save transaction.')
//         return
//       }
//     } else {
//       setTransactions((items) => editTx ? items.map((item) => item.id === editTx.id ? tx : item) : [tx, ...items])
//     }
//     if (!editTx) {
//       if (demoSession || !authenticated) {
//         addNotice('Transaction added', `${tx.title} · ${money(tx.amountPaise)}`)
//         checkBudgetAlerts(tx)
//       }
//     } else if (demoSession || !authenticated) addNotice('Transaction updated', `${tx.title} was updated.`)
//     setModal(null); setEditTx(null); pushToast(editTx ? 'Transaction updated.' : 'Transaction saved.')
//   }
//   const deleteTransaction = async (tx: Transaction) => {
//     if (!window.confirm(`Delete "${tx.title}" (${money(tx.amountPaise)})?`)) return
//     if (authenticated && !demoSession) {
//       try {
//         await apiRequest(`/transactions/${encodeURIComponent(tx.id)}`, { method: 'DELETE' })
//         await loadAccount()
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete transaction.'); return }
//     } else setTransactions((items) => items.filter((item) => item.id !== tx.id))
//     pushToast('Transaction deleted.')
//   }
//   const saveBudget = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//     const form = new FormData(event.currentTarget)
//     const category = String(form.get('category'))
//     const limitPaise = paiseFromRupees(form.get('amount'))
//     if (limitPaise <= 0) { pushToast('Budget must be greater than ₹0.'); return }
//     const existing = budgets.find((item) => item.category === category)
//     if (editingBudget && existing && existing.id !== editingBudget.id) { pushToast(`A ${category} budget already exists.`); return }
//     if (authenticated && !demoSession) {
//       try {
//         await apiRequest(editingBudget ? `/budgets/${encodeURIComponent(editingBudget.id)}` : '/budgets', { method: editingBudget ? 'PATCH' : 'POST', body: JSON.stringify({ category, limitPaise }) })
//         await loadAccount()
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to save budget.'); return }
//     } else if (editingBudget) setBudgets((items) => items.map((item) => item.id === editingBudget.id ? { ...item, category, limitPaise } : item))
//     else if (existing) setBudgets((items) => items.map((item) => item.id === existing.id ? { ...item, limitPaise } : item))
//     else setBudgets((items) => [...items, { id: makeId(), category, limitPaise }])
//     setModal(null); setEditingBudget(null); pushToast('Budget saved.')
//   }
//   const deleteBudget = async (budget: Budget) => {
//     if (!window.confirm(`Delete ${budget.category} budget?`)) return
//     if (authenticated && !demoSession) {
//       try { await apiRequest(`/budgets/${encodeURIComponent(budget.id)}`, { method: 'DELETE' }) }
//       catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete budget.'); return }
//     }
//     setBudgets((items) => items.filter((item) => item.id !== budget.id))
//     pushToast('Budget deleted.')
//   }
//   const saveGoal = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//     const form = new FormData(event.currentTarget)
//     const targetPaise = paiseFromRupees(form.get('target'))
//     const savedPaise = paiseFromRupees(form.get('saved'))
//     const name = String(form.get('name') ?? '').trim()
//     if (!name || targetPaise <= 0) { pushToast('Enter a goal name and target above ₹0.'); return }
//     const goal: Goal = {
//       id: editingGoal?.id ?? makeId(), name, targetPaise, savedPaise,
//       targetDate: String(form.get('date') ?? ''), monthlyPaise: paiseFromRupees(form.get('monthly')),
//     }
//     if (authenticated && !demoSession) {
//       try {
//         const apiGoal = { name: goal.name, targetPaise: goal.targetPaise, savedPaise: goal.savedPaise, monthlyPaise: goal.monthlyPaise, ...(goal.targetDate ? { targetDate: new Date(`${goal.targetDate}T00:00:00`).toISOString() } : {}) }
//         const result = await apiRequest<{ goal: ApiGoal }>(editingGoal ? `/goals/${encodeURIComponent(editingGoal.id)}` : '/goals', { method: editingGoal ? 'PATCH' : 'POST', body: JSON.stringify(apiGoal) })
//         if (editingGoal) setGoals((items) => items.map((item) => item.id === goal.id ? fromApiGoal(result.goal) : item))
//         else setGoals((items) => [fromApiGoal(result.goal), ...items])
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to save goal.'); return }
//     } else setGoals((items) => editingGoal ? items.map((item) => item.id === goal.id ? goal : item) : [...items, goal])
//     setModal(null); setEditingGoal(null); pushToast(editingGoal ? 'Goal updated.' : 'Goal created.')
//   }
//   const addContribution = async (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//     if (!contributionGoal) return
//     const amount = paiseFromRupees(new FormData(event.currentTarget).get('amount'))
//     if (amount <= 0) { pushToast('Contribution must be greater than ₹0.'); return }
//     if (authenticated && !demoSession) {
//       try {
//         const result = await apiRequest<{ goal: ApiGoal }>(`/goals/${encodeURIComponent(contributionGoal.id)}/contributions`, { method: 'POST', body: JSON.stringify({ amountPaise: amount }) })
//         setGoals((items) => items.map((goal) => goal.id === contributionGoal.id ? fromApiGoal(result.goal) : goal))
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to record contribution.'); return }
//     } else {
//       setGoals((items) => items.map((goal) => goal.id === contributionGoal.id ? { ...goal, savedPaise: goal.savedPaise + amount } : goal))
//       addNotice('Goal contribution recorded', `${money(amount)} added to ${contributionGoal.name}.`)
//     }
//     setModal(null); setContributionGoal(null); pushToast('Contribution recorded.')
//   }
//   const deleteGoal = async (goal: Goal) => {
//     if (!window.confirm(`Delete the "${goal.name}" savings goal?`)) return
//     if (authenticated && !demoSession) {
//       try { await apiRequest(`/goals/${encodeURIComponent(goal.id)}`, { method: 'DELETE' }) }
//       catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete savings goal.'); return }
//     }
//     setGoals((items) => items.filter((item) => item.id !== goal.id))
//     pushToast('Savings goal deleted.')
//   }
//   const setNotificationRead = async (item: Notice, read: boolean) => {
//     if (authenticated && !demoSession) {
//       try {
//         await apiRequest(`/notifications/${encodeURIComponent(item.id)}`, { method: 'PATCH', body: JSON.stringify({ read }) })
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to update notification.'); return }
//     }
//     setNotices((items) => items.map((note) => note.id === item.id ? { ...note, read } : note))
//   }
//   const deleteNotification = async (item: Notice) => {
//     if (authenticated && !demoSession) {
//       try { await apiRequest(`/notifications/${encodeURIComponent(item.id)}`, { method: 'DELETE' }) }
//       catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete notification.'); return }
//     }
//     setNotices((items) => items.filter((note) => note.id !== item.id))
//   }
//   const markAllRead = async () => {
//     if (authenticated && !demoSession) {
//       try { await apiRequest('/notifications/read-all', { method: 'POST' }) }
//       catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to update notifications.'); return }
//     }
//     setNotices((items) => items.map((item) => ({ ...item, read: true })))
//   }
//   const sendTestEmail = async () => {
//     try { await apiRequest('/reports/test-email', { method: 'POST' }); pushToast('Test email sent.') }
//     catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to send test email.') }
//   }
//   const clearAccountData = async () => {
//     if (!window.confirm('Permanently clear all transactions, budgets, goals and notifications for this account?')) return
//     if (authenticated && !demoSession) {
//       try { await apiRequest('/account/data', { method: 'DELETE' }) }
//       catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to clear account data.'); return }
//     }
//     setTransactions([]); setBudgets([]); setGoals([]); setNotices([])
//     pushToast('Finance data cleared.')
//   }
//   const downloadFile = (name: string, content: string, type: string) => {
//     const url = URL.createObjectURL(new Blob([content], { type }))
//     const anchor = document.createElement('a')
//     anchor.href = url; anchor.download = name; anchor.click()
//     URL.revokeObjectURL(url)
//   }
//   const exportCSV = (items = visibleTransactions) => {
//     const lines = [['title', 'type', 'category', 'date', 'amount_rupees', 'payment_method', 'notes'].join(',')]
//     items.forEach((tx) => lines.push([tx.title, tx.type, tx.category, tx.date, (tx.amountPaise / 100).toFixed(2), tx.method, tx.notes].map(csvCell).join(',')))
//     downloadFile(`finova-transactions-${new Date().toISOString().slice(0, 10)}.csv`, lines.join('\r\n'), 'text/csv;charset=utf-8')
//     pushToast('CSV export downloaded.')
//   }
//   const importCSV = async (event: ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0]
//     event.target.value = ''
//     if (!file) return
//     try {
//       const rows = parseCSV(await file.text())
//       if (rows.length < 2) throw new Error('CSV has no transaction rows.')
//       const headers = rows[0].map((item) => item.trim().toLowerCase())
//       const index = (name: string) => headers.indexOf(name)
//       const titleIx = index('title'), typeIx = index('type'), categoryIx = index('category'), dateIx = index('date'), amountIx = index('amount_rupees')
//       if ([titleIx, typeIx, categoryIx, dateIx, amountIx].some((value) => value < 0)) throw new Error('CSV needs title,type,category,date,amount_rupees columns. Export a Finova CSV for a template.')
//       const imported: Transaction[] = []
//       for (const row of rows.slice(1)) {
//         if (row.every((field) => !field.trim())) continue
//         const type = row[typeIx]?.toLowerCase()
//         const amountPaise = paiseFromRupees(row[amountIx] ?? null)
//         const date = new Date(row[dateIx] ?? '')
//         if (!row[titleIx]?.trim() || (type !== 'income' && type !== 'expense') || amountPaise <= 0 || Number.isNaN(date.getTime())) continue
//         imported.push({
//           id: makeId(), title: row[titleIx].trim(), type, category: row[categoryIx] || (type === 'income' ? 'Other Income' : 'Other Expenses'),
//           date: date.toISOString().slice(0, 16), amountPaise, method: row[headers.indexOf('payment_method')] || 'Other',
//           notes: row[headers.indexOf('notes')] || '',
//         })
//       }
//       if (!imported.length) throw new Error('No valid transaction rows found.')
//       if (authenticated && !demoSession) {
//         await Promise.all(imported.map((tx) => apiRequest('/transactions', {
//           method: 'POST',
//           body: JSON.stringify({ ...tx, date: new Date(tx.date).toISOString() }),
//         })))
//         await loadAccount()
//       } else {
//         setTransactions((items) => [...imported, ...items])
//         addNotice('Transactions imported', `${imported.length} record${imported.length === 1 ? '' : 's'} imported from ${file.name}.`)
//       }
//       pushToast(`${imported.length} transaction${imported.length === 1 ? '' : 's'} imported.`)
//     } catch (error) {
//       const message = error instanceof Error ? error.message : 'Unknown CSV import error.'
//       pushToast(message)
//     }
//   }
//   const runRecurring = async () => {
//     if (authenticated && !demoSession) {
//       try {
//         const dueTemplates = transactions.filter((tx) => tx.recurring && tx.nextDate && new Date(tx.nextDate) <= new Date())
//         if (!dueTemplates.length) { pushToast('No recurring transactions are due.'); return }
//         let generated = 0
//         for (const tx of dueTemplates) {
//           const result = await apiRequest<{ generated: number }>(`/transactions/${encodeURIComponent(tx.id)}/generate-recurring`, { method: 'POST' })
//           generated += result.generated
//         }
//         await loadAccount()
//         pushToast(generated ? `${generated} recurring record${generated === 1 ? '' : 's'} generated.` : 'No recurring transactions are due.')
//       } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to generate recurring transactions.') }
//       return
//     }
//     const today = new Date()
//     const dueTransactions: Transaction[] = []
//     const updated = transactions.map((template) => {
//       if (!template.recurring || !template.nextDate) return template
//       const next = new Date(template.nextDate)
//       let limit = 0
//       while (next <= today && limit < 500) {
//         const instanceDate = dateInputValue(next)
//         if (!transactions.some((tx) => tx.id === `${template.id}@${instanceDate}`)) {
//           dueTransactions.push({ ...template, id: `${template.id}@${instanceDate}`, date: instanceDate, recurring: undefined, nextDate: undefined, notes: [template.notes, 'Generated from recurring transaction'].filter(Boolean).join(' · ') })
//         }
//         advanceDate(next, template.recurring)
//         limit++
//       }
//       return { ...template, nextDate: dateInputValue(next) }
//     })
//     if (dueTransactions.length) {
//       setTransactions([...updated, ...dueTransactions])
//       addNotice('Recurring entries generated', `${dueTransactions.length} due recurring transaction${dueTransactions.length === 1 ? '' : 's'} added.`)
//       pushToast(`${dueTransactions.length} recurring record${dueTransactions.length === 1 ? '' : 's'} generated.`)
//     } else {
//       setTransactions(updated)
//       pushToast('No recurring transactions are due.')
//     }
//   }
//   const backup = () => {
//     const backupTransactions = transactions.map((tx) => ({ ...tx, date: new Date(tx.date).toISOString(), ...(tx.nextDate ? { nextDate: new Date(tx.nextDate).toISOString() } : {}) }))
//     const backupGoals = goals.map((goal) => ({ ...goal, ...(goal.targetDate ? { targetDate: new Date(`${goal.targetDate}T00:00:00`).toISOString() } : { targetDate: undefined }) }))
//     downloadFile(`finova-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), transactions: backupTransactions, budgets, goals: backupGoals, notices, prefs, preferences: toApiPreferences(prefs), dark }, null, 2), 'application/json')
//     pushToast('Backup downloaded.')
//   }
//   const restoreBackup = async (event: ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0]
//     event.target.value = ''
//     if (!file) return
//     try {
//       const parsed = JSON.parse(await file.text()) as Partial<{ version: number; transactions: Transaction[]; budgets: Budget[]; goals: Goal[]; notices: Notice[]; prefs: Preferences; preferences: ReturnType<typeof toApiPreferences>; dark: boolean }>
//       if (parsed.version !== 1 || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets) || !Array.isArray(parsed.goals)) throw new Error('This is not a valid Finova v1 backup.')
//       if (!window.confirm('Replace current finance data with this backup?')) return
//       if (authenticated && !demoSession) {
//         await apiRequest('/backup/restore', { method: 'POST', body: JSON.stringify({ ...parsed, preferences: parsed.preferences ?? (parsed.prefs ? toApiPreferences(parsed.prefs) : undefined) }) })
//         await loadAccount()
//         pushToast('Backup restored.')
//         return
//       }
//       setTransactions(parsed.transactions); setBudgets(parsed.budgets); setGoals(parsed.goals)
//       setNotices(Array.isArray(parsed.notices) ? parsed.notices : [])
//       if (parsed.prefs) setPrefs({ ...defaultPreferences, ...parsed.prefs })
//       if (typeof parsed.dark === 'boolean') setDark(parsed.dark)
//       pushToast('Backup restored.')
//     } catch (error) {
//       pushToast(error instanceof Error ? error.message : 'Unable to restore the backup.')
//     }
//   }
//   const insightCards = useMemo(() => {
//     const currentSpend = currentTotals.expense
//     const previousSpend = previousTotals.expense
//     const top = expensesByCategory[0]
//     const cards: { label: string; title: string; detail: string; kind: string }[] = []
//     if (top) cards.push({ label: 'OBSERVED · THIS MONTH', title: `${top.name} is your top expense`, detail: `You recorded ${money(top.value)} in ${top.name} this month.`, kind: 'violet' })
//     if (previousSpend > 0) {
//       const difference = currentSpend - previousSpend
//       cards.push({ label: 'MONTH-OVER-MONTH', title: difference > 0 ? 'Spending is higher this month' : 'Spending is lower this month', detail: `${money(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} recorded than last month.`, kind: difference > 0 ? 'amber' : 'green' })
//     } else cards.push({ label: 'OBSERVED · THIS MONTH', title: `${money(currentSpend)} in recorded expenses`, detail: 'Insights use only transactions saved in this browser.', kind: 'green' })
//     if (overallBudget) {
//       const utilization = getBudgetStatus(overallBudget, monthTransactions).percent
//       cards.push({ label: 'BUDGET CHECK', title: `${Math.floor(utilization)}% of your overall budget used`, detail: `${money(Math.max(0, budgetRemaining))} remaining from your ${money(overallBudget.limitPaise)} monthly limit.`, kind: utilization >= 75 ? 'amber' : 'green' })
//     }
//     if (currentTotals.income > 0) {
//       const estimate = Math.max(0, Math.round(currentSavings * .2 / 100) * 100)
//       cards.push({ label: 'ESTIMATE · NOT A GUARANTEE', title: `Potential extra savings: ${money(estimate)}`, detail: 'Estimate assumes you reduce the largest discretionary expense by 20%; actual results depend on future spending.', kind: 'blue' })
//     }
//     return cards
//   }, [currentTotals.expense, currentTotals.income, currentSavings, previousTotals.expense, expensesByCategory, overallBudget, budgetRemaining, monthTransactions])

//   const renderTxRows = (items: Transaction[]) => items.length ? items.map((tx) => (
//     <div className="data-row" key={tx.id}>
//       <span className={`transaction-icon ${tx.type}`}>{tx.type === 'income' ? <ArrowDownLeft size={17} /> : <CreditCard size={17} />}</span>
//       <span className="row-primary"><strong>{tx.title}{tx.recurring && <small className="repeat-tag">↻ {tx.recurring}</small>}</strong><small>{tx.category} · {tx.method}</small></span>
//       <span className="row-date">{dateLabel(tx.date)}</span>
//       <strong className={`row-amount ${tx.type}`}>{tx.type === 'income' ? '+' : '−'}{money(tx.amountPaise)}</strong>
//       <span className="row-actions">
//         <button title="Edit transaction" aria-label="Edit transaction" onClick={() => { setEditTx(tx); setTxType(tx.type); setModal('transaction') }}><Pencil size={15} /></button>
//         <button title="Delete transaction" aria-label="Delete transaction" onClick={() => deleteTransaction(tx)}><Trash2 size={15} /></button>
//       </span>
//     </div>
//   )) : <div className="empty-state"><ReceiptIndianRupee size={24} /><strong>No transactions found</strong><span>Adjust your filters or add a new transaction.</span></div>

//   const renderChart = (height = 280) => (
//     <div className="area-chart" style={{ height }}>
//       <Suspense fallback={<div className="chart-loading">Loading chart…</div>}>
//         <CashFlowChart data={chartData} formatRupees={(rupees) => money(rupees * 100)} />
//       </Suspense>
//     </div>
//   )

//   const renderTransactionsView = (title = activeNav) => (
//     <section className="workspace-view">
//       <div className="section-heading">
//         <div><h2>{title === 'Transactions' ? 'All transactions' : title}</h2><p>{visibleTransactions.length} records · amounts stored as integer paise and shown in INR</p></div>
//         <div className="heading-actions">
//           <button className="secondary-button" onClick={() => exportCSV()}><Download size={16} /> Export CSV</button>
//           <button className="primary-button" onClick={() => openNewTransaction(title === 'Income' ? 'income' : 'expense')}><Plus size={16} /> Add {title === 'Income' ? 'income' : title === 'Expenses' ? 'expense' : 'transaction'}</button>
//         </div>
//       </div>
//       <div className="filter-toolbar">
//         <label className="filter-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, category, notes..." /></label>
//         <label><Filter size={15} /><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option><option>Income</option><option>Expense</option></select></label>
//         <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{[...new Set([...incomeCategories, ...expenseCategories])].map((category) => <option key={category}>{category}</option>)}</select>
//         <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option>Newest first</option><option>Oldest first</option><option>Amount: high to low</option><option>Amount: low to high</option></select>
//       </div>
//       {title === 'Reports' && <div className="date-filter"><label>From <input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label><label>To <input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label><button className="secondary-button" onClick={() => window.print()}>Print / Save PDF</button><button className="secondary-button" onClick={() => { setReportStart(''); setReportEnd('') }}>Clear dates</button></div>}
//       <div className="table-card">
//         <div className="table-head"><span>TRANSACTION</span><span>DATE</span><span>AMOUNT</span><span>ACTIONS</span></div>
//         <div className="data-list">{renderTxRows(visibleTransactions)}</div>
//       </div>
//       {activeNav === 'Transactions' && <div className="import-strip"><span><strong>Move your records</strong><small>Import a Finova CSV; invalid rows will be skipped and reported.</small></span><label className="secondary-button"><FileUp size={16} /> Import CSV<input type="file" accept=".csv,text/csv" onChange={importCSV} hidden /></label></div>}
//     </section>
//   )

//   const renderBudgetView = () => (
//     <section className="workspace-view">
//       <div className="section-heading"><div><h2>Budgets</h2><p>{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} · live totals from your expense records</p></div><button className="primary-button" onClick={() => { setEditingBudget(null); setModal('budget') }}><Plus size={16} /> Create budget</button></div>
//       <div className="budget-summary-grid">
//         <article className="panel budget-summary"><span>Overall monthly budget</span><strong>{overallBudget ? money(overallBudget.limitPaise) : 'Not set'}</strong><small>{money(currentTotals.expense)} spent this month</small></article>
//         <article className="panel budget-summary"><span>Remaining this month</span><strong className={budgetRemaining < 0 ? 'text-danger' : ''}>{overallBudget ? money(Math.max(0, budgetRemaining)) : '—'}</strong><small>{overallBudget && budgetRemaining < 0 ? `${money(-budgetRemaining)} over budget` : 'Based on recorded expenses'}</small></article>
//         <article className="panel budget-summary"><span>Alert thresholds</span><strong>{prefs.thresholds.join('% · ')}%</strong><small>Alerts appear in your notifications</small></article>
//       </div>
//       <div className="budget-list">
//         {budgets.map((budget) => {
//           const { spent, percent } = getBudgetStatus(budget, monthTransactions)
//           return <article className="panel budget-card" key={budget.id}>
//             <div className="budget-card-top"><span className="budget-category-icon"><WalletCards size={18} /></span><div className="budget-category-name"><strong>{budget.category}</strong><small>{money(spent)} of {money(budget.limitPaise)}</small></div><b className={percent >= 90 ? 'text-danger' : percent >= 75 ? 'text-warning' : ''}>{Math.floor(percent)}%</b>
//               <button className="icon-button small-icon" title="Edit budget" onClick={() => { setEditingBudget(budget); setModal('budget') }}><Pencil size={14} /></button>
//               {budget.category !== 'Overall' && <button className="icon-button small-icon" title="Delete budget" onClick={() => void deleteBudget(budget)}><Trash2 size={14} /></button>}
//             </div>
//             <div className="progress-track"><span className={percent >= 100 ? 'over' : percent >= 75 ? 'warning' : ''} style={{ width: `${Math.min(100, percent)}%` }} /></div>
//             <div className="budget-card-bottom"><span>Remaining: {money(Math.max(0, budget.limitPaise - spent))}</span>{percent >= 100 && <span className="text-danger">Budget exceeded</span>}{percent >= 75 && percent < 100 && <span className="text-warning">Approaching limit</span>}</div>
//           </article>
//         })}
//         {!budgets.length && <div className="empty-state"><WalletCards size={24} /><strong>No budgets created</strong><span>Create an overall or category budget to start tracking.</span></div>}
//       </div>
//     </section>
//   )

//   const renderGoalsView = () => (
//     <section className="workspace-view">
//       <div className="section-heading"><div><h2>Savings goals</h2><p>Track progress toward the things that matter to you.</p></div><button className="primary-button" onClick={() => { setEditingGoal(null); setModal('goal') }}><Plus size={16} /> New goal</button></div>
//       <div className="goal-grid">{goals.map((goal) => {
//         const percent = goal.targetPaise ? Math.min(100, goal.savedPaise / goal.targetPaise * 100) : 0
//         return <article className="panel goal-card" key={goal.id}>
//           <div className="goal-icon"><Target size={19} /></div><div className="goal-title-row"><div><h3>{goal.name}</h3><span>Target date: {goal.targetDate ? new Date(`${goal.targetDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set'}</span></div><button className="more-button" title="Edit goal" onClick={() => { setEditingGoal(goal); setModal('goal') }}><MoreHorizontal size={18} /></button></div>
//           <div className="goal-amounts"><strong>{money(goal.savedPaise)}</strong><span>of {money(goal.targetPaise)}</span><b>{Math.floor(percent)}%</b></div>
//           <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
//           <div className="goal-foot"><span>Monthly target: {money(goal.monthlyPaise)}</span><span className="goal-actions"><button className="view-all" onClick={() => { setContributionGoal(goal); setModal('contribution') }}><Plus size={14} /> Add funds</button><button className="icon-button small-icon" title={`Delete ${goal.name}`} onClick={() => void deleteGoal(goal)}><Trash2 size={14} /></button></span></div>
//         </article>
//       })}</div>
//       {!goals.length && <div className="empty-state"><Target size={24} /><strong>No savings goals yet</strong><span>Create a goal and record contributions as you save.</span></div>}
//     </section>
//   )

//   const renderRecurringView = () => {
//     const templates = transactions.filter((tx) => tx.recurring)
//     return <section className="workspace-view">
//       <div className="section-heading"><div><h2>Recurring transactions</h2><p>Review scheduled entries. Due records are generated safely and only once per scheduled date.</p></div><div className="heading-actions"><button className="secondary-button" onClick={runRecurring}><CalendarDays size={15} /> Generate due</button><button className="primary-button" onClick={() => openNewTransaction('expense')}><Plus size={16} /> Add recurring</button></div></div>
//       <div className="notice-disclaimer">Recurring items are stored locally. Due entries are generated when you select “Generate due”; this browser app does not run background jobs while closed.</div>
//       <div className="table-card"><div className="table-head"><span>SCHEDULE</span><span>NEXT DATE</span><span>AMOUNT</span><span>ACTIONS</span></div><div className="data-list">{templates.length ? templates.map((tx) => <div className="data-row" key={tx.id}><span className={`transaction-icon ${tx.type}`}><CalendarDays size={17} /></span><span className="row-primary"><strong>{tx.title}</strong><small>{tx.category} · {tx.recurring} · {tx.method}</small></span><span className="row-date">{tx.nextDate ? dateLabel(tx.nextDate) : 'Not scheduled'}</span><strong className={`row-amount ${tx.type}`}>{tx.type === 'income' ? '+' : '−'}{money(tx.amountPaise)}</strong><span className="row-actions"><button title="Edit schedule" onClick={() => { setEditTx(tx); setTxType(tx.type); setModal('transaction') }}><Pencil size={15} /></button><button title="Delete schedule" onClick={() => deleteTransaction(tx)}><Trash2 size={15} /></button></span></div>) : <div className="empty-state"><CalendarDays size={24} /><strong>No recurring transactions</strong><span>Add one to create a repeating income or expense template.</span></div>}</div></div>
//     </section>
//   }

//   const renderAssistant = () => (
//     <section className="workspace-view">
//       <div className="section-heading"><div><h2>Financial assistant</h2><p>Local, rule-based insights derived from the transactions saved in this browser.</p></div><span className="local-badge"><Sparkles size={14} /> No external AI</span></div>
//       <div className="assistant-banner"><div className="assistant-spark"><Sparkles size={22} /></div><div><strong>Insights grounded in your records</strong><p>Observations use recorded values only. Any forward-looking number is labelled as an estimate; suggestions never move money.</p></div></div>
//       <div className="insight-grid">{insightCards.map((card, index) => <article className={`panel insight-card ${card.kind}`} key={`${card.label}-${index}`}><span>{card.label}</span><h3>{card.title}</h3><p>{card.detail}</p></article>)}</div>
//       <article className="panel analysis-note"><h3>What these insights use</h3><p>Current month income: <strong>{money(currentTotals.income)}</strong> · Expenses: <strong>{money(currentTotals.expense)}</strong> · Net savings: <strong>{money(currentSavings)}</strong> · Records: <strong>{monthTransactions.length}</strong></p><p>Insights update when you add, edit, or delete a transaction. No personal data is sent to an AI provider.</p></article>
//     </section>
//   )

//   const renderNotifications = () => (
//     <section className="workspace-view">
//       <div className="section-heading"><div><h2>Notifications</h2><p>In-app updates generated from the activity you record.</p></div><button className="secondary-button" onClick={() => void markAllRead()}><Check size={16} /> Mark all read</button></div>
//       <div className="notification-list">{notices.length ? notices.map((item) => <article className={`panel notification-card ${item.read ? 'read' : ''}`} key={item.id}><span className={`notification-symbol ${item.level && item.level >= 90 ? 'alert' : ''}`}><Bell size={17} /></span><div><strong>{item.title}</strong><p>{item.body}</p><small>{dateLabel(item.date)}</small></div><button className="icon-button small-icon" title={item.read ? 'Mark unread' : 'Mark read'} onClick={() => void setNotificationRead(item, !item.read)}>{item.read ? <Bell size={14} /> : <Check size={14} />}</button><button className="icon-button small-icon" title="Delete notification" onClick={() => void deleteNotification(item)}><Trash2 size={14} /></button></article>) : <div className="empty-state"><Bell size={24} /><strong>You’re all caught up</strong><span>Transaction and budget alerts will show here.</span></div>}</div>
//       <div className="notice-disclaimer">{authenticated && !demoSession ? mailConfigured ? 'Email delivery is configured on the server. Manage alerts and reports in Settings.' : 'The API is running, but SMTP is not configured. Email will not send until the server administrator sets SMTP credentials.' : 'Email alerts require a signed-in account and configured SMTP delivery.'}</div>
//     </section>
//   )

//   const renderSettings = () => (
//     <section className="workspace-view">
//       <div className="section-heading"><div><h2>Settings & profile</h2><p>{authenticated && !demoSession ? 'Account settings are stored on the server. Financial values are in Indian rupees.' : 'Demo preferences are saved in this browser.'}</p></div><button className="secondary-button" onClick={() => void signOut()}>Sign out</button></div>
//       <div className="settings-grid">
//         <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); void persistPreferences({ ...prefs, name: String(f.get('name')).trim() }).then(() => pushToast('Profile saved.')) }}>
//           <h3>Profile</h3><p>Display name and account email.</p><label>Display name<input name="name" defaultValue={prefs.name} required /></label><label>Account email<input name="email" type="email" value={prefs.email} readOnly /></label><button className="primary-button" type="submit">Save profile</button>
//         </form>
//         <div className="panel settings-card"><h3>Appearance</h3><p>Choose your dashboard color theme.</p><button className="setting-toggle-row" onClick={() => setDark((value) => !value)}><span><strong>{dark ? 'Dark mode' : 'Light mode'}</strong><small>Theme saved in this browser</small></span><span className={`switch ${dark ? 'on' : ''}`}><i /></span></button></div>
//         <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); const levels = [50, 75, 90, 100].map((_, index) => Number(f.get(`threshold${index}`))).filter((value) => Number.isInteger(value) && value >= 1 && value <= 100).sort((a, b) => a - b); if (!levels.length) { pushToast('Set at least one threshold between 1 and 100.'); return }; void persistPreferences({ ...prefs, thresholds: levels }).then(() => pushToast('Budget alert thresholds saved.')) }}>
//           <h3>Budget alerts</h3><p>Alert when a budget reaches any enabled percentage (1–100).</p><div className="threshold-grid">{[50, 75, 90, 100].map((value, index) => <label key={value}><span>Threshold {index + 1} (%)</span><input name={`threshold${index}`} type="number" min="1" max="100" defaultValue={prefs.thresholds[index] ?? ''} /></label>)}</div><button className="primary-button" type="submit">Save thresholds</button>
//         </form>
//         <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); void persistPreferences({ ...prefs, emailEnabled: f.get('enabled') === 'on', expenseEmails: f.get('expenseEmails') === 'on', budgetAlertEmails: f.get('budgetEmails') === 'on', recommendationEmails: f.get('recommendations') === 'on', dailyEmail: f.get('daily') === 'on', weeklyEmail: f.get('weekly') === 'on', monthlyEmail: f.get('monthly') === 'on', dailyTime: String(f.get('time')), weeklyDay: String(f.get('day')), monthlyDate: Number(f.get('monthdate')), monthlyReportTime: String(f.get('monthtime')) }).then(() => pushToast('Email preferences saved.')) }}>
//           <h3>Email alerts & reports</h3><p className={mailConfigured ? 'success-note' : 'warning-note'}>{!authenticated || demoSession ? 'Sign in to save server-side email preferences.' : mailConfigured ? `SMTP ready · report timezone: ${prefs.timezone}` : 'SMTP is not configured on the server yet. Preferences can be saved but no email will be delivered.'}</p><label className="check-label"><input name="enabled" type="checkbox" defaultChecked={prefs.emailEnabled} /> Enable email notifications and reports</label>
//           <div className="check-grid"><label className="check-label"><input name="expenseEmails" type="checkbox" defaultChecked={prefs.expenseEmails} /> Expense receipts</label><label className="check-label"><input name="budgetEmails" type="checkbox" defaultChecked={prefs.budgetAlertEmails} /> Budget alerts</label><label className="check-label"><input name="recommendations" type="checkbox" defaultChecked={prefs.recommendationEmails} /> Recommendations</label></div>
//           <div className="check-grid"><label className="check-label"><input name="daily" type="checkbox" defaultChecked={prefs.dailyEmail} /> Daily report</label><label className="check-label"><input name="weekly" type="checkbox" defaultChecked={prefs.weeklyEmail} /> Weekly report</label><label className="check-label"><input name="monthly" type="checkbox" defaultChecked={prefs.monthlyEmail} /> Monthly report</label></div>
//           <div className="schedule-grid"><label>Daily / weekly time<input name="time" type="time" defaultValue={prefs.dailyTime} /></label><label>Weekly day<select name="day" defaultValue={prefs.weeklyDay}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => <option key={day}>{day}</option>)}</select></label><label>Monthly date<input name="monthdate" type="number" min="1" max="28" defaultValue={prefs.monthlyDate} /></label><label>Monthly time<input name="monthtime" type="time" defaultValue={prefs.monthlyReportTime} /></label></div>
//           <div className="heading-actions"><button className="primary-button" type="submit">Save email settings</button><button className="secondary-button" type="button" disabled={!mailConfigured || !authenticated || demoSession} onClick={() => void sendTestEmail()}>Send test email</button></div>
//         </form>
//         <div className="panel settings-card"><h3>Data backup & restore</h3><p>Export your finance records as JSON or restore a Finova backup. Keep downloaded backups private.</p><div className="heading-actions"><button className="secondary-button" onClick={backup}><Download size={15} /> Download backup</button><label className="secondary-button"><FileUp size={15} /> Restore backup<input hidden type="file" accept=".json,application/json" onChange={restoreBackup} /></label></div></div>
//         <div className="panel settings-card danger-zone"><h3>Clear account data</h3><p>Delete all transactions, budgets, goals and in-app notifications from this account.</p><button className="danger-button" onClick={() => void clearAccountData()}><Trash2 size={15} /> Clear my data</button></div>
//       </div>
//     </section>
//   )

//   const renderDashboard = () => {
//     const change = (current: number, previous: number) => ({
//       amount: current - previous,
//       percent: previous === 0 ? null : (current - previous) / Math.abs(previous) * 100,
//     })
//     const cards = [
//       { label: 'Total balance', amount: totalBalance, icon: <WalletCards size={18} />, comparison: change(totalBalance, previousBalance), favorableWhenUp: true },
//       { label: 'Income this month', amount: currentTotals.income, icon: <ArrowDownLeft size={18} />, comparison: change(currentTotals.income, previousTotals.income), favorableWhenUp: true },
//       { label: 'Expenses this month', amount: currentTotals.expense, icon: <ArrowUpRight size={18} />, comparison: change(currentTotals.expense, previousTotals.expense), favorableWhenUp: false },
//       { label: 'Savings this month', amount: currentSavings, icon: <PiggyBank size={18} />, comparison: change(currentSavings, previousSavings), favorableWhenUp: true },
//       { label: 'Budget remaining', amount: budgetRemaining, icon: <WalletCards size={18} />, comparison: overallBudget ? change(budgetRemaining, previousBudgetRemaining) : null, favorableWhenUp: true },
//       { label: 'Savings rate', amount: savingsRate, icon: <TrendingUp size={18} />, comparison: change(savingsRate, previousSavingsRate), favorableWhenUp: true, isRate: true },
//     ]
//     return <>
//       <section className="page-heading"><div><p className="eyebrow">{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }).toUpperCase()} {demoMode && <span className="demo-label">· DEMO DATA</span>}</p><h1>Good morning, {prefs.name.split(' ')[0] || 'there'}</h1><p>Here is your personal financial overview.</p></div><div className="quick-actions"><button className="secondary-button" onClick={() => openNewTransaction('income')}><ArrowDownLeft size={17} /> Add income</button><button className="primary-button" onClick={() => openNewTransaction('expense')}><Plus size={17} /> Add expense</button></div></section>
//       <section className="stat-grid">{cards.map((card, index) => {
//         const pct = card.comparison?.percent
//         const trendUp = card.comparison ? card.comparison.amount >= 0 : false
//         const favorable = card.comparison ? (card.favorableWhenUp ? trendUp : !trendUp) : true
//         const comparisonText = card.comparison ? pct == null ? 'New data' : `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}%` : 'Not set'
//         const changeDetail = card.comparison ? card.isRate
//           ? `${card.comparison.amount >= 0 ? '+' : '−'}${Math.abs(card.comparison.amount)} percentage points compared to last month`
//           : `${card.comparison.amount >= 0 ? '+' : '−'}${money(Math.abs(card.comparison.amount))} compared to last month`
//           : undefined
//         return <article className={`stat-card ${index === 0 ? 'primary-card' : ''}`} key={card.label}><div className="stat-head"><span>{card.label}</span><span className={`stat-icon ${index === 1 ? 'green' : index === 2 ? 'rose' : index === 3 ? 'amber' : ''}`}>{card.icon}</span></div><strong>{card.isRate ? `${card.amount}%` : index === 4 && !overallBudget ? 'Not set' : money(card.amount)}</strong><div className={`stat-change ${favorable ? 'positive' : 'negative'}`} title={changeDetail}>{card.comparison ? trendUp ? <ArrowUpRight size={13} /> : <ArrowDownToLine size={13} /> : <CalendarDays size={13} />}{comparisonText}<span>{card.comparison ? 'vs last month' : index === 4 ? 'create a budget' : 'no prior data'}</span></div><div className="mini-bars">{chartData.slice(-7).map((item, barIndex) => <i key={`${item.label}-${barIndex}`} style={{ height: `${Math.max(14, Math.min(95, (item.income + item.expense) / Math.max(1, ...chartData.map((entry) => entry.income + entry.expense)) * 90))}%` }} />)}</div></article>
//       })}</section>
//       <section className="dashboard-grid"><article className="panel cash-flow"><div className="panel-header"><div><h2>Cash flow</h2><p>Calculated from your saved transactions</p></div><PeriodSelect period={period} setPeriod={setPeriod} /></div><div className="chart-legend"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expenses</span></div>{renderChart(242)}</article>
//         <article className="panel spending"><div className="panel-header"><div><h2>Spending breakdown</h2><p>This month by category</p></div></div>{expensesByCategory.length ? <><div className="pie-wrap"><Suspense fallback={<div className="chart-loading">Loading chart…</div>}><CategoryPieChart data={expensesByCategory} totalLabel={money(currentTotals.expense)} formatAmount={money} /></Suspense></div><div className="category-list">{expensesByCategory.slice(0, 4).map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{money(item.value)}</strong></div>)}</div></> : <div className="empty-state compact">No expenses recorded this month.</div>}</article></section>
//       <section className="bottom-grid"><article className="panel transactions-panel"><div className="panel-header"><div><h2>Recent transactions</h2><p>Your latest financial activity</p></div><button className="view-all" onClick={() => navigate('Transactions')}>View all <ChevronRight size={15} /></button></div><div className="data-list dashboard-list">{renderTxRows([...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5))}</div></article>
//         <article className="panel budget-panel"><div className="panel-header"><div><h2>Monthly budget</h2><p>{overallBudget ? 'Overall limit' : 'Set an overall limit'}</p></div><button className="more-button" title="Manage budgets" onClick={() => navigate('Budgets')}><MoreHorizontal size={18} /></button></div>{overallBudget ? <><div className="budget-main"><div><strong>{money(currentTotals.expense)}</strong><span>of {money(overallBudget.limitPaise)}</span></div><b>{Math.floor(getBudgetStatus(overallBudget, monthTransactions).percent)}%</b></div><div className="progress-track"><span style={{ width: `${Math.min(100, getBudgetStatus(overallBudget, monthTransactions).percent)}%` }} /></div><div className="budget-meta"><div><span>Spent</span><strong>{money(currentTotals.expense)}</strong></div><div><span>Remaining</span><strong>{money(Math.max(0, budgetRemaining))}</strong></div></div></> : <button className="secondary-button" onClick={() => { setEditingBudget(null); setModal('budget') }}>Create overall budget</button>}</article></section>
//     </>
//   }

//   const renderAnalytics = (report = false) => (
//     <section className="workspace-view"><div className="section-heading"><div><h2>{report ? 'Reports' : 'Analytics & reports'}</h2><p>Visualise real recorded income and expense activity. Export CSV or print to PDF.</p></div><div className="heading-actions"><PeriodSelect period={period} setPeriod={setPeriod} /><button className="secondary-button" onClick={() => exportCSV(transactions)}><Download size={15} /> Export CSV</button><button className="secondary-button" onClick={() => window.print()}>Print / PDF</button></div></div>
//       <div className="report-metrics"><article className="panel"><span>Income this month</span><strong>{money(currentTotals.income)}</strong></article><article className="panel"><span>Expenses this month</span><strong>{money(currentTotals.expense)}</strong></article><article className="panel"><span>Net savings this month</span><strong>{money(currentSavings)}</strong></article><article className="panel"><span>Transactions this month</span><strong>{monthTransactions.length}</strong></article></div>
//       <article className="panel analytics-chart"><div className="panel-header"><div><h3>Income vs expenses</h3><p>Grouped by selected period · INR</p></div></div><div className="chart-legend"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expenses</span></div>{renderChart(330)}</article>
//       <article className="panel analytics-breakdown"><div className="panel-header"><div><h3>Category-wise expense report</h3><p>Transactions recorded this month</p></div></div>{expensesByCategory.length ? expensesByCategory.map((item) => <div className="breakdown-row" key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><div className="progress-track"><span style={{ width: `${currentTotals.expense ? item.value / currentTotals.expense * 100 : 0}%`, background: item.color }} /></div><strong>{money(item.value)}</strong><small>{currentTotals.expense ? Math.round(item.value / currentTotals.expense * 100) : 0}%</small></div>) : <p className="muted-copy">No expenses in the selected month yet.</p>}</article>
//       <div className="report-range"><label>Custom report from<input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label><label>to<input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label><button className="secondary-button" onClick={() => { setActiveNav('Reports'); setReportStart(reportStart); setReportEnd(reportEnd) }}>View filtered transactions</button></div>
//     </section>
//   )

//   let body: React.ReactNode
//   if (activeNav === 'Dashboard') body = renderDashboard()
//   else if (activeNav === 'Transactions' || activeNav === 'Income' || activeNav === 'Expenses' || activeNav === 'Reports') body = renderTransactionsView()
//   else if (activeNav === 'Budgets') body = renderBudgetView()
//   else if (activeNav === 'Goals') body = renderGoalsView()
//   else if (activeNav === 'Recurring') body = renderRecurringView()
//   else if (activeNav === 'Assistant') body = renderAssistant()
//   else if (activeNav === 'Notifications') body = renderNotifications()
//   else if (activeNav === 'Settings') body = renderSettings()
//   else body = renderAnalytics()

//   const txCategoryChoices = txType === 'income' ? incomeCategories : expenseCategories
//   const handleCSVFromInput = (event: ChangeEvent<HTMLInputElement>) => void importCSV(event)
//   const handleBackupFromInput = (event: ChangeEvent<HTMLInputElement>) => void restoreBackup(event)

//   if (authLoading) return <div className="auth-loading"><div className="brand-mark"><TrendingUp size={20} /></div><strong>Connecting to Finova…</strong></div>
//   if (!authenticated) return <main className="auth-page">
//     <div className="auth-brand"><div className="brand-mark"><TrendingUp size={20} /></div><span>Finova</span></div>
//     <section className="auth-card">
//       <div className="auth-card-head"><span className="auth-orb"><WalletCards size={21} /></span><p>PERSONAL FINANCE</p><h1>{authMode === 'register' ? 'Create your account' : authMode === 'forgot' ? 'Reset your password' : authMode === 'reset' ? 'Choose a new password' : 'Welcome back'}</h1><span>{authMode === 'register' ? 'Your finances, securely organized.' : authMode === 'forgot' ? 'We’ll send a secure reset link if the account exists.' : authMode === 'reset' ? 'Choose a strong password to secure your account.' : 'Sign in to continue to your secure dashboard.'}</span></div>
//       <form className="auth-form" onSubmit={submitAuth}>
//         {authMode === 'register' && <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" required /></label>}
//         {authMode !== 'reset' && <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required /></label>}
//         {authMode !== 'forgot' && <label>Password<input name="password" type="password" autoComplete={authMode === 'register' || authMode === 'reset' ? 'new-password' : 'current-password'} minLength={authMode === 'login' ? 1 : 12} maxLength={128} placeholder={authMode === 'login' ? 'Your password' : 'At least 12 characters'} required /></label>}
//         {authMode === 'reset' && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} placeholder="Repeat new password" required /></label>}
//         {authError && <p className="auth-error" role="alert">{authError}</p>}
//         {authMessage && <p className="auth-success" role="status">{authMessage}</p>}
//         <button className="primary-button auth-submit" type="submit">{authMode === 'register' ? 'Create account' : authMode === 'forgot' ? 'Send reset link' : authMode === 'reset' ? 'Update password' : 'Sign in securely'}</button>
//       </form>
//       <div className="auth-links">
//         {authMode === 'login' && <><button onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthMessage('') }}>Forgot password?</button><span>New to Finova? <button onClick={() => { setAuthMode('register'); setAuthError(''); setAuthMessage('') }}>Create account</button></span></>}
//         {authMode !== 'login' && <button onClick={() => { setAuthMode('login'); setAuthError(''); setAuthMessage('') }}>Back to sign in</button>}
//       </div>
//       {authMode === 'login' && <button className="demo-access" onClick={useDemoSession}>Explore demo data <span>→</span></button>}
//       <p className="auth-privacy">Your account is protected with server-side password hashing and secure session cookies. Demo data remains in this browser.</p>
//     </section>
//   </main>

//   return <div className="app-shell">
//     {drawerOpen && <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />}
//     <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}><div className="brand"><div className="brand-mark"><TrendingUp size={20} /></div><span>Finova</span></div>
//       <nav className="nav-list" aria-label="Main navigation"><p className="nav-label">WORKSPACE</p>{navItems.slice(0, 9).map(({ label, icon: Icon }) => <button key={label} className={activeNav === label ? 'nav-item active' : 'nav-item'} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span></button>)}<p className="nav-label secondary-label">PREFERENCES</p>{navItems.slice(9).map(({ label, icon: Icon }) => <button key={label} className={activeNav === label ? 'nav-item active' : 'nav-item'} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span>{label === 'Notifications' && notices.some((item) => !item.read) && <b className="nav-badge">{notices.filter((item) => !item.read).length}</b>}</button>)}</nav>
//       <div className="sidebar-footer"><div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><span><strong>{demoSession ? 'Demo account' : 'Secure account'}</strong><small>{demoSession ? 'Data stays in this browser' : 'Server-backed finance data'}</small></span></div><button className="profile" onClick={() => navigate('Settings')}><span className="avatar">{prefs.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><strong>{prefs.name}</strong><small>{demoSession ? 'Demo session' : prefs.email}</small></span><ChevronDown size={16} /></button></div>
//     </aside>
//     <main className="main"><header className="topbar"><button className="menu-button" aria-label="Open menu" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transactions..." /><kbd>Ctrl K</kbd></div><div className="top-actions"><button className="icon-button" aria-label="Toggle theme" onClick={() => setDark((value) => !value)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="icon-button notification-button" aria-label="Open notifications" onClick={() => navigate('Notifications')}><Bell size={18} />{notices.some((item) => !item.read) && <span />}</button><button className="export-button" onClick={() => activeNav === 'Dashboard' ? navigate('Reports') : exportCSV()}><Download size={16} /> Export</button></div></header>
//       <div className="content">{body}<footer className="app-footer">Finova · {demoSession ? 'Demo data stored in browser' : 'Authenticated server data'} · INR (₹) · <button onClick={() => navigate('Settings')}>Account & data settings</button></footer></div>
//     </main>
//     {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
//       {modal === 'transaction' && <form className="modal" onSubmit={saveTransaction}><div className="modal-header"><div><p>{editTx ? 'EDIT RECORD' : 'NEW TRANSACTION'}</p><h2>{editTx ? 'Edit transaction' : 'Add transaction'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div>
//         <div className="type-toggle"><button type="button" className={txType === 'expense' ? 'selected' : ''} onClick={() => setTxType('expense')}>Expense</button><button type="button" className={txType === 'income' ? 'selected' : ''} onClick={() => setTxType('income')}>Income</button></div>
//         <label>Title<input name="title" defaultValue={editTx?.title} placeholder={txType === 'income' ? 'e.g. Monthly salary' : 'e.g. Grocery shopping'} required /></label><label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" defaultValue={editTx ? (editTx.amountPaise / 100).toFixed(2) : ''} placeholder="0.00" required /></label>
//         <label>Category<select key={txType} name="category" defaultValue={editTx?.category ?? txCategoryChoices[0]}>{txCategoryChoices.map((category) => <option key={category}>{category}</option>)}</select></label>
//         <label>Date & time<input name="date" type="datetime-local" defaultValue={editTx?.date ?? dateInputValue()} required /></label><label>Payment method<select name="method" defaultValue={editTx?.method ?? 'UPI'}>{paymentMethods.map((method) => <option key={method}>{method}</option>)}</select></label>
//         <label>Notes<input name="notes" defaultValue={editTx?.notes} placeholder="Optional details" /></label><label className="check-label"><input name="recurring" type="checkbox" defaultChecked={Boolean(editTx?.recurring) || (activeNav === 'Recurring' && !editTx)} /> Recurring transaction</label><label>Repeat<select name="frequency" defaultValue={editTx?.recurring ?? 'monthly'}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label><p className="form-hint">Due recurring entries can be generated from the Recurring tab. Each entry is created once.</p><button className="primary-button submit-button" type="submit">{editTx ? 'Save changes' : 'Save transaction'}</button>
//       </form>}
//       {modal === 'budget' && <form className="modal" onSubmit={saveBudget}><div className="modal-header"><div><p>MONTHLY PLAN</p><h2>{editingBudget ? 'Edit budget' : 'Create budget'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><label>Budget category<select name="category" defaultValue={editingBudget?.category ?? 'Overall'}><option>Overall</option>{expenseCategories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Monthly limit (₹)<input name="amount" type="number" min="0.01" step="0.01" defaultValue={editingBudget ? editingBudget.limitPaise / 100 : ''} required /></label><p className="form-hint">One budget per category. Alerts use the thresholds configured in Settings.</p><button className="primary-button submit-button" type="submit">Save budget</button></form>}
//       {modal === 'goal' && <form className="modal" onSubmit={saveGoal}><div className="modal-header"><div><p>SAVINGS PLAN</p><h2>{editingGoal ? 'Edit goal' : 'Create goal'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><label>Goal name<input name="name" defaultValue={editingGoal?.name} placeholder="e.g. Emergency fund" required /></label><label>Target amount (₹)<input name="target" type="number" min="0.01" step="0.01" defaultValue={editingGoal ? editingGoal.targetPaise / 100 : ''} required /></label><label>Already saved (₹)<input name="saved" type="number" min="0" step="0.01" defaultValue={editingGoal ? editingGoal.savedPaise / 100 : 0} /></label><label>Target date<input name="date" type="date" defaultValue={editingGoal?.targetDate} /></label><label>Monthly contribution target (₹)<input name="monthly" type="number" min="0" step="0.01" defaultValue={editingGoal ? editingGoal.monthlyPaise / 100 : ''} /></label><button className="primary-button submit-button" type="submit">Save goal</button></form>}
//       {modal === 'contribution' && contributionGoal && <form className="modal" onSubmit={addContribution}><div className="modal-header"><div><p>GOAL CONTRIBUTION</p><h2>{contributionGoal.name}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><p className="form-hint">Saved so far: {money(contributionGoal.savedPaise)} of {money(contributionGoal.targetPaise)}</p><label>Contribution amount (₹)<input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required /></label><button className="primary-button submit-button" type="submit">Record contribution</button></form>}
//     </div>}
//     <input id="hidden-import" type="file" accept=".csv,text/csv" onChange={handleCSVFromInput} hidden /><input id="hidden-restore" type="file" accept=".json,application/json" onChange={handleBackupFromInput} hidden />
//     {notice && <div className="toast" role="status">{notice}</div>}
//   </div>
// }

// function PeriodSelect({ period, setPeriod }: { period: Period; setPeriod: (period: Period) => void }) {
//   return <div className="period-select"><select value={period} onChange={(event) => setPeriod(event.target.value as Period)} aria-label="Chart period">{(['7 days', '30 days', '3 months', '6 months', '1 year'] as Period[]).map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>
// }

// function advanceDate(date: Date, frequency: Frequency) {
//   if (frequency === 'daily') date.setDate(date.getDate() + 1)
//   if (frequency === 'weekly') date.setDate(date.getDate() + 7)
//   if (frequency === 'monthly') date.setMonth(date.getMonth() + 1)
//   if (frequency === 'yearly') date.setFullYear(date.getFullYear() + 1)
// }

// export default App






///===========================================


import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  ArrowDownLeft, ArrowDownToLine, ArrowUpRight, BarChart3, Bell, CalendarDays, Check,
  ChevronDown, ChevronRight, CircleHelp, CreditCard, Download, FileUp, Filter, LayoutDashboard,
  Menu, Moon, MoreHorizontal, Pencil, PiggyBank, Plus, ReceiptIndianRupee, Search,
  Settings, Sparkles, Sun, Target, Trash2, TrendingUp, WalletCards, X,
} from 'lucide-react'
import './App.css'

const CashFlowChart = lazy(() => import('./FinanceCharts').then((module) => ({ default: module.CashFlowChart })))
const CategoryPieChart = lazy(() => import('./FinanceCharts').then((module) => ({ default: module.CategoryPieChart })))
type TxType = 'income' | 'expense'
type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly'
type Transaction = {
  id: string
  title: string
  type: TxType
  category: string
  date: string
  amountPaise: number
  method: string
  notes: string
  recurring?: Frequency
  nextDate?: string
}
type Budget = { id: string; category: string; limitPaise: number }
type Goal = { id: string; name: string; targetPaise: number; savedPaise: number; targetDate: string; monthlyPaise: number }
type Notice = { id: string; title: string; body: string; date: string; read: boolean; level?: number }
type Preferences = {
  thresholds: number[]
  emailEnabled: boolean
  expenseEmails: boolean
  budgetAlertEmails: boolean
  recommendationEmails: boolean
  dailyEmail: boolean
  weeklyEmail: boolean
  monthlyEmail: boolean
  dailyTime: string
  dailyReportTime: string
  weeklyDay: string
  monthlyDate: number
  monthlyReportTime: string
  timezone: string
  name: string
  email: string
}
type Period = '7 days' | '30 days' | '3 months' | '6 months' | '1 year'
type AuthMode = 'login' | 'register' | 'forgot' | 'reset'

const expenseCategories = ['Food & Dining', 'Transportation', 'Shopping', 'Education', 'Rent', 'Electricity & Bills', 'Internet & Mobile', 'Healthcare', 'Entertainment', 'Travel', 'Subscriptions', 'Personal', 'Other Expenses']
const incomeCategories = ['Salary', 'Freelancing', 'Business', 'Internship', 'Bonus', 'Investments', 'Other Income']
const paymentMethods = ['UPI', 'Debit card', 'Credit card', 'Cash', 'Bank transfer', 'Other']
const palette = ['#6366f1', '#a78bfa', '#fb7185', '#f59e0b', '#10b981', '#38bdf8', '#94a3b8']
const dataKeys = {
  transactions: 'finova.transactions.v1',
  budgets: 'finova.budgets.v1',
  goals: 'finova.goals.v1',
  notices: 'finova.notifications.v1',
  preferences: 'finova.preferences.v1',
  theme: 'finova.theme.v1',
}
const defaultPreferences: Preferences = {
  thresholds: [50, 75, 90, 100],
  emailEnabled: false,
  expenseEmails: false,
  budgetAlertEmails: false,
  recommendationEmails: false,
  dailyEmail: true,
  weeklyEmail: true,
  monthlyEmail: true,
  dailyTime: '20:00',
  dailyReportTime: '20:00',
  weeklyDay: 'Sunday',
  monthlyDate: 1,
  monthlyReportTime: '09:00',
  timezone: 'Asia/Kolkata',
  name: 'Arjun Kapoor',
  email: '',
}

type ApiTransaction = Omit<Transaction, 'id' | 'date' | 'nextDate'> & { _id: string; date: string; nextDate?: string }
type ApiGoal = Omit<Goal, 'id' | 'targetDate'> & { _id: string; targetDate?: string }
type ApiBudget = Omit<Budget, 'id'> & { _id: string; spentPaise?: number }
type ApiNotice = Omit<Notice, 'id' | 'date'> & { _id: string; createdAt: string }

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === 'production' ? 'https://finova-tio2.onrender.com' : '')
).replace(/\/$/, '')

let refreshRequest: Promise<boolean> | null = null

const refreshSession = () => {
  if (!refreshRequest) {
    refreshRequest = fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((response) => response.ok)
      .finally(() => {
        refreshRequest = null
      })
  }

  return refreshRequest
}

async function apiRequest<T>(path: string, init: RequestInit = {}, canRefresh = true): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  if (response.status === 401 && canRefresh && path !== '/auth/login' && path !== '/auth/register' && path !== '/auth/refresh') {
    if (await refreshSession()) return apiRequest<T>(path, init, false)
  }
  const payload = await response.json().catch(() => ({})) as { error?: string; details?: string[] } & T
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Too many attempts. Please wait before trying again.')
    }
    if (response.status === 409 && path === '/auth/register') {
      throw new Error('An account with this email already exists.')
    }
    if (
      response.status === 401 &&
      path !== '/auth/login' &&
      path !== '/auth/register' &&
      path !== '/auth/forgot-password' &&
      path !== '/auth/reset-password'
    ) {
      throw new Error('Authentication required. Please log in again.')
    }
    throw new Error([payload.error, ...(payload.details ?? [])].filter(Boolean).join(' '))
  }
  return payload
}

const fromApiTransaction = (tx: ApiTransaction): Transaction => ({ ...tx, id: tx._id, date: tx.date.slice(0, 16), nextDate: tx.nextDate?.slice(0, 16) })
const fromApiGoal = (goal: ApiGoal): Goal => ({ ...goal, id: goal._id, targetDate: goal.targetDate?.slice(0, 10) ?? '' })
const fromApiBudget = (budget: ApiBudget): Budget => ({ id: budget._id, category: budget.category, limitPaise: budget.limitPaise })
const fromApiNotice = (item: ApiNotice): Notice => ({ ...item, id: item._id, date: item.createdAt })
const toApiPreferences = (prefs: Preferences) => ({
  emailEnabled: prefs.emailEnabled,
  expenseEmails: prefs.expenseEmails,
  budgetAlertEmails: prefs.budgetAlertEmails,
  recommendationEmails: prefs.recommendationEmails,
  dailyReport: prefs.dailyEmail,
  weeklyReport: prefs.weeklyEmail,
  monthlyReport: prefs.monthlyEmail,
  dailyReportTime: prefs.dailyTime,
  weeklyReportDay: prefs.weeklyDay,
  monthlyReportDate: prefs.monthlyDate,
  monthlyReportTime: prefs.monthlyReportTime,
  timezone: prefs.timezone,
  budgetThresholds: prefs.thresholds,
})

const readLocal = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
  } catch (error) {
    console.error(`Unable to load saved finance data for "${key}".`, error)
    return fallback
  }
}
const saveLocal = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Unable to save finance data for "${key}".`, error)
  }
}
const money = (paise: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(paise / 100)
const getBudgetStatus = (budget: Budget, items: Transaction[]) => {
  const spent = items.filter((tx) => tx.type === 'expense' && (budget.category === 'Overall' || tx.category === budget.category)).reduce((sum, tx) => sum + tx.amountPaise, 0)
  return { spent, percent: budget.limitPaise ? spent / budget.limitPaise * 100 : 0 }
}
const paiseFromRupees = (value: FormDataEntryValue | null) => {
  const rupees = Number(value)
  return Number.isFinite(rupees) ? Math.round(rupees * 100) : 0
}
const monthKey = (date: string | Date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
const dateInputValue = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}
const dateLabel = (iso: string) => new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short',
}).format(new Date(iso))
const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
function getDemoTransactions(): Transaction[] {
  const now = new Date()
  const ago = (days: number, hour = 12) => {
    const date = new Date(now)
    date.setDate(now.getDate() - days)
    date.setHours(hour, 0, 0, 0)
    return date.toISOString().slice(0, 16)
  }
  return [
    { id: 'demo-salary', title: 'Monthly salary', type: 'income', category: 'Salary', date: ago(2, 9), amountPaise: 8200000, method: 'Bank transfer', notes: 'Demo data' },
    { id: 'demo-rent', title: 'House rent', type: 'expense', category: 'Rent', date: ago(3), amountPaise: 2200000, method: 'UPI', notes: 'Demo data' },
    { id: 'demo-grocery', title: 'Grocery shopping', type: 'expense', category: 'Food & Dining', date: ago(1), amountPaise: 245000, method: 'Debit card', notes: 'Demo data' },
    { id: 'demo-shopping', title: 'Online purchase', type: 'expense', category: 'Shopping', date: ago(4), amountPaise: 420000, method: 'Credit card', notes: 'Demo data' },
    { id: 'demo-ride', title: 'Cab ride', type: 'expense', category: 'Transportation', date: ago(5), amountPaise: 68000, method: 'UPI', notes: 'Demo data' },
    { id: 'demo-bills', title: 'Electricity bill', type: 'expense', category: 'Electricity & Bills', date: ago(6), amountPaise: 185000, method: 'UPI', notes: 'Demo data' },
    { id: 'demo-food', title: 'Cafe lunch', type: 'expense', category: 'Food & Dining', date: ago(8), amountPaise: 89000, method: 'UPI', notes: 'Demo data' },
    { id: 'demo-last-salary', title: 'Monthly salary', type: 'income', category: 'Salary', date: ago(34), amountPaise: 7800000, method: 'Bank transfer', notes: 'Demo data' },
    { id: 'demo-last-rent', title: 'House rent', type: 'expense', category: 'Rent', date: ago(35), amountPaise: 2200000, method: 'UPI', notes: 'Demo data' },
    { id: 'demo-last-food', title: 'Dining and groceries', type: 'expense', category: 'Food & Dining', date: ago(36), amountPaise: 198000, method: 'Debit card', notes: 'Demo data' },
  ]
}
const demoBudgets: Budget[] = [
  { id: 'demo-overall', category: 'Overall', limitPaise: 8000000 },
  { id: 'demo-food-budget', category: 'Food & Dining', limitPaise: 900000 },
  { id: 'demo-shop-budget', category: 'Shopping', limitPaise: 700000 },
]
const demoGoals: Goal[] = [
  { id: 'demo-emergency', name: 'Emergency fund', targetPaise: 50000000, savedPaise: 17500000, targetDate: '2027-12-31', monthlyPaise: 2500000 },
  { id: 'demo-travel', name: 'Japan trip', targetPaise: 15000000, savedPaise: 5400000, targetDate: '2027-06-30', monthlyPaise: 1200000 },
]

const parseCSV = (text: string) => {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (char === '"' && quoted && text[i + 1] === '"') { field += '"'; i++ }
    else if (char === '"') quoted = !quoted
    else if (char === ',' && !quoted) { row.push(field); field = '' }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += char
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows
}
const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`

function App() {
  const [today] = useState(() => new Date())
  const [authenticated, setAuthenticated] = useState(false)
  const [demoSession, setDemoSession] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [authMode, setAuthMode] = useState<AuthMode>(new URLSearchParams(window.location.search).has('reset') ? 'reset' : 'login')
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authSubmitting, setAuthSubmitting] = useState(false)
  const authSubmitInFlight = useRef(false)
  const [mailConfigured, setMailConfigured] = useState(false)
  const [transactions, setTransactions] = useState<Transaction[]>(() => readLocal(dataKeys.transactions, getDemoTransactions()))
  const [budgets, setBudgets] = useState<Budget[]>(() => readLocal(dataKeys.budgets, demoBudgets))
  const [goals, setGoals] = useState<Goal[]>(() => readLocal(dataKeys.goals, demoGoals))
  const [notices, setNotices] = useState<Notice[]>(() => readLocal(dataKeys.notices, []))
  const [prefs, setPrefs] = useState<Preferences>(() => ({ ...defaultPreferences, ...readLocal(dataKeys.preferences, defaultPreferences) }))
  const [dark, setDark] = useState(() => readLocal(dataKeys.theme, true))
  const [activeNav, setActiveNav] = useState('Dashboard')
  const [period, setPeriod] = useState<Period>('6 months')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All types')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [sortOrder, setSortOrder] = useState('Newest first')
  const [modal, setModal] = useState<'transaction' | 'budget' | 'goal' | 'contribution' | null>(null)
  const [editTx, setEditTx] = useState<Transaction | null>(null)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
  const [contributionGoal, setContributionGoal] = useState<Goal | null>(null)
  const [txType, setTxType] = useState<TxType>('expense')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [reportStart, setReportStart] = useState('')
  const [reportEnd, setReportEnd] = useState('')

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; saveLocal(dataKeys.theme, dark) }, [dark])
  useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.transactions, transactions) }, [transactions, authenticated, demoSession])
  useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.budgets, budgets) }, [budgets, authenticated, demoSession])
  useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.goals, goals) }, [goals, authenticated, demoSession])
  useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.notices, notices) }, [notices, authenticated, demoSession])
  useEffect(() => { if (!authenticated || demoSession) saveLocal(dataKeys.preferences, prefs) }, [prefs, authenticated, demoSession])

  const loadAccount = async () => {
    const [txData, budgetData, goalData, noticeData, prefData, profileData] = await Promise.all([
      apiRequest<{ transactions: ApiTransaction[] }>('/transactions'),
      apiRequest<{ budgets: ApiBudget[] }>('/budgets'),
      apiRequest<{ goals: ApiGoal[] }>('/goals'),
      apiRequest<{ notifications: ApiNotice[] }>('/notifications'),
      apiRequest<{ preferences: Omit<Preferences, 'thresholds' | 'dailyEmail' | 'weeklyEmail' | 'monthlyEmail' | 'dailyTime' | 'weeklyDay' | 'monthlyDate' | 'name' | 'email'> & { budgetThresholds: number[]; dailyReport: boolean; weeklyReport: boolean; monthlyReport: boolean; dailyReportTime: string; weeklyReportDay: string; monthlyReportDate: number }; mailConfigured: boolean }>('/preferences'),
      apiRequest<{ user: { fullName: string; email: string } }>('/auth/me'),
    ])
    setTransactions(txData.transactions.map(fromApiTransaction))
    setBudgets(budgetData.budgets.map(fromApiBudget))
    setGoals(goalData.goals.map(fromApiGoal))
    setNotices(noticeData.notifications.map(fromApiNotice))
    setMailConfigured(prefData.mailConfigured)
    setDemoSession(false)
    setPrefs((current) => ({
      ...current,
      ...prefData.preferences,
      thresholds: prefData.preferences.budgetThresholds,
      dailyEmail: prefData.preferences.dailyReport,
      weeklyEmail: prefData.preferences.weeklyReport,
      monthlyEmail: prefData.preferences.monthlyReport,
      dailyTime: prefData.preferences.dailyReportTime,
      weeklyDay: prefData.preferences.weeklyReportDay,
      monthlyDate: prefData.preferences.monthlyReportDate,
      name: profileData.user.fullName,
      email: profileData.user.email,
    }))
    setAuthenticated(true)
  }
  useEffect(() => {
    let active = true
    void apiRequest<{ authenticated: boolean }>('/auth/session', {}, false).then((session) => {
      if (session.authenticated) return loadAccount()
      if (active) setAuthenticated(false)
      return undefined
    }).catch((error: unknown) => {
      console.error('Unable to check the Finova session.', error)
      if (active) setAuthenticated(false)
    }).finally(() => { if (active) setAuthLoading(false) })
    return () => { active = false }
  }, [])

  const currentMonth = monthKey(today)
  const demoMode = transactions.some((tx) => tx.notes === 'Demo data')
  const previousMonth = monthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1))
  const monthTransactions = useMemo(() => transactions.filter((tx) => monthKey(tx.date) === currentMonth), [transactions, currentMonth])
  const totals = (items: Transaction[]) => items.reduce((result, tx) => {
    result[tx.type] += tx.amountPaise
    return result
  }, { income: 0, expense: 0 })
  const currentTotals = totals(monthTransactions)
  const previousTotals = totals(transactions.filter((tx) => monthKey(tx.date) === previousMonth))
  const totalBalance = transactions.reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amountPaise : -tx.amountPaise), 0)
  const currentMonthStart = new Date(`${currentMonth}-01T00:00:00`)
  const previousBalance = transactions.filter((tx) => new Date(tx.date) < currentMonthStart).reduce((sum, tx) => sum + (tx.type === 'income' ? tx.amountPaise : -tx.amountPaise), 0)
  const currentSavings = currentTotals.income - currentTotals.expense
  const savingsRate = currentTotals.income ? Math.round(currentSavings / currentTotals.income * 100) : 0
  const previousSavings = previousTotals.income - previousTotals.expense
  const previousSavingsRate = previousTotals.income ? Math.round(previousSavings / previousTotals.income * 100) : 0
  const overallBudget = budgets.find((budget) => budget.category === 'Overall')
  const budgetSpent = overallBudget ? currentTotals.expense : 0
  const budgetRemaining = overallBudget ? overallBudget.limitPaise - budgetSpent : 0
  const previousBudgetRemaining = overallBudget ? overallBudget.limitPaise - previousTotals.expense : 0
  const visibleTransactions = useMemo(() => {
    let items = [...transactions]
    if (activeNav === 'Income') items = items.filter((tx) => tx.type === 'income')
    if (activeNav === 'Expenses') items = items.filter((tx) => tx.type === 'expense')
    if (typeFilter !== 'All types') items = items.filter((tx) => tx.type === typeFilter.toLowerCase())
    if (categoryFilter !== 'All categories') items = items.filter((tx) => tx.category === categoryFilter)
    if (reportStart) items = items.filter((tx) => new Date(tx.date) >= new Date(reportStart))
    if (reportEnd) items = items.filter((tx) => new Date(tx.date) <= new Date(`${reportEnd}T23:59:59`))
    items = items.filter((tx) => `${tx.title} ${tx.category} ${tx.method} ${tx.notes}`.toLowerCase().includes(search.toLowerCase()))
    items.sort((a, b) => sortOrder === 'Amount: high to low' ? b.amountPaise - a.amountPaise : sortOrder === 'Amount: low to high' ? a.amountPaise - b.amountPaise : sortOrder === 'Oldest first' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))
    return items
  }, [transactions, activeNav, typeFilter, categoryFilter, reportStart, reportEnd, search, sortOrder])

  const expensesByCategory = useMemo(() => {
    const values = new Map<string, number>()
    monthTransactions.filter((tx) => tx.type === 'expense').forEach((tx) => values.set(tx.category, (values.get(tx.category) ?? 0) + tx.amountPaise))
    return [...values.entries()].sort((a, b) => b[1] - a[1]).map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }))
  }, [monthTransactions])
  const chartData = useMemo(() => {
    const now = today
    const dayMode = period === '7 days' || period === '30 days'
    const count = period === '7 days' ? 7 : period === '30 days' ? 30 : period === '3 months' ? 3 : period === '6 months' ? 6 : 12
    const result: { label: string; income: number; expense: number }[] = []
    for (let i = count - 1; i >= 0; i--) {
      let start: Date, end: Date, label: string
      if (dayMode) {
        start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(now.getDate() - i)
        end = new Date(start); end.setDate(start.getDate() + 1)
        label = period === '7 days' ? start.toLocaleDateString('en-IN', { weekday: 'short' }) : String(start.getDate())
      } else {
        start = new Date(now.getFullYear(), now.getMonth() - i, 1)
        end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
        label = start.toLocaleDateString('en-IN', { month: 'short' })
      }
      const entries = transactions.filter((tx) => new Date(tx.date) >= start && new Date(tx.date) < end)
      const sum = totals(entries)
      result.push({ label, income: sum.income / 100, expense: sum.expense / 100 })
    }
    return result
  }, [transactions, period, today])

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (authSubmitInFlight.current) return
    authSubmitInFlight.current = true
    setAuthSubmitting(true)
    setAuthError(''); setAuthMessage('')
    try {
      const form = new FormData(event.currentTarget)
      const common = { email: String(form.get('email') ?? '').trim(), password: String(form.get('password') ?? '') }
      if (authMode === 'login') {
        await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(common) }, false)
        await loadAccount()
      } else if (authMode === 'register') {
        await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ ...common, fullName: String(form.get('fullName') ?? '').trim() }) }, false)
        await loadAccount()
      } else if (authMode === 'forgot') {
        const result = await apiRequest<{ message: string }>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: common.email }) }, false)
        setAuthMessage(result.message)
      } else {
        const resetToken = new URLSearchParams(window.location.search).get('reset') ?? ''
        if (common.password !== String(form.get('confirmPassword') ?? '')) throw new Error('Passwords do not match.')
        await apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: resetToken, password: common.password }) }, false)
        window.history.replaceState({}, '', window.location.pathname)
        setAuthMode('login'); setAuthMessage('Password updated. Sign in with your new password.')
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to complete sign-in.')
    } finally {
      authSubmitInFlight.current = false
      setAuthSubmitting(false)
    }
  }
  const signOut = async () => {
    if (!demoSession) {
      try { await apiRequest('/auth/logout', { method: 'POST' }, false) }
      catch (error) { console.error('Unable to revoke the session on the server.', error) }
    }
    setAuthenticated(false); setDemoSession(false); setAuthMode('login'); setAuthMessage(''); setAuthError('')
  }
  const useDemoSession = () => {
    setTransactions(readLocal(dataKeys.transactions, getDemoTransactions()))
    setBudgets(readLocal(dataKeys.budgets, demoBudgets))
    setGoals(readLocal(dataKeys.goals, demoGoals))
    setNotices(readLocal(dataKeys.notices, []))
    setPrefs({ ...defaultPreferences, ...readLocal(dataKeys.preferences, defaultPreferences) })
    setDemoSession(true)
    setAuthenticated(true)
  }
  const persistPreferences = async (next: Preferences) => {
    setPrefs(next)
    if (!authenticated || demoSession) return
    try {
      await Promise.all([
        apiRequest('/profile', { method: 'PATCH', body: JSON.stringify({ fullName: next.name }) }),
        apiRequest('/preferences', {
          method: 'PUT',
          body: JSON.stringify(toApiPreferences(next)),
        }),
      ])
    } catch (error) {
      pushToast(error instanceof Error ? error.message : 'Unable to save settings.')
    }
  }

  const pushToast = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 2800)
  }
  const addNotice = (title: string, body: string, level?: number) => {
    setNotices((items) => [{ id: makeId(), title, body, date: new Date().toISOString(), read: false, level }, ...items])
  }
  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Transactions', icon: ReceiptIndianRupee },
    { label: 'Income', icon: ArrowDownLeft },
    { label: 'Expenses', icon: ArrowUpRight },
    { label: 'Analytics', icon: BarChart3 },
    { label: 'Budgets', icon: WalletCards },
    { label: 'Goals', icon: Target },
    { label: 'Assistant', icon: Sparkles },
    { label: 'Recurring', icon: CalendarDays },
    { label: 'Reports', icon: Download },
    { label: 'Notifications', icon: Bell },
    { label: 'Settings', icon: Settings },
  ]
  const navigate = (label: string) => { setActiveNav(label); setDrawerOpen(false) }
  const openNewTransaction = (type: TxType) => {
    setEditTx(null); setTxType(type); setModal('transaction')
  }
  const checkBudgetAlerts = (tx: Transaction) => {
    if (tx.type !== 'expense') return
    const thisMonth = [...transactions, tx].filter((item) => monthKey(item.date) === currentMonth && item.type === 'expense')
    for (const budget of budgets) {
      const spent = thisMonth.filter((item) => budget.category === 'Overall' || item.category === budget.category).reduce((sum, item) => sum + item.amountPaise, 0)
      const percentage = budget.limitPaise > 0 ? spent / budget.limitPaise * 100 : 0
      const threshold = [...prefs.thresholds].sort((a, b) => b - a).find((value) => percentage >= value)
      if (threshold) {
        const key = `${currentMonth}-${budget.id}-${threshold}`
        if (!notices.some((item) => item.id === key)) {
          setNotices((items) => [{ id: key, title: `${threshold}% budget threshold reached`, body: `${budget.category} is at ${Math.floor(percentage)}% of its ${money(budget.limitPaise)} budget.`, date: new Date().toISOString(), read: false, level: threshold }, ...items])
        }
      }
    }
  }
  const saveTransaction = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const amountPaise = paiseFromRupees(form.get('amount'))
    const title = String(form.get('title') ?? '').trim()
    if (!title || amountPaise <= 0) { pushToast('Enter a title and an amount greater than ₹0.'); return }
    const type = txType
    const recurring = form.get('recurring') === 'on' ? String(form.get('frequency')) as Frequency : undefined
    const date = String(form.get('date') || dateInputValue())
    const next = recurring ? new Date(date) : null
    if (next && recurring) advanceDate(next, recurring)
    const tx: Transaction = {
      id: editTx?.id ?? makeId(), title, type,
      category: String(form.get('category') ?? (type === 'income' ? incomeCategories[0] : expenseCategories[0])),
      date, amountPaise, method: String(form.get('method') ?? 'UPI'), notes: String(form.get('notes') ?? ''),
      recurring, nextDate: next ? dateInputValue(next) : undefined,
    }
    if (authenticated && !demoSession) {
      try {
        const apiTx = {
          title: tx.title, type: tx.type, category: tx.category, date: new Date(tx.date).toISOString(),
          amountPaise: tx.amountPaise, method: tx.method, notes: tx.notes,
          ...(tx.recurring ? { recurring: tx.recurring, nextDate: tx.nextDate ? new Date(tx.nextDate).toISOString() : new Date(tx.date).toISOString() } : {}),
        }
        await apiRequest(editTx ? `/transactions/${encodeURIComponent(editTx.id)}` : '/transactions', {
          method: editTx ? 'PATCH' : 'POST',
          body: JSON.stringify(apiTx),
        })
        await loadAccount()
      } catch (error) {
        pushToast(error instanceof Error ? error.message : 'Unable to save transaction.')
        return
      }
    } else {
      setTransactions((items) => editTx ? items.map((item) => item.id === editTx.id ? tx : item) : [tx, ...items])
    }
    if (!editTx) {
      if (demoSession || !authenticated) {
        addNotice('Transaction added', `${tx.title} · ${money(tx.amountPaise)}`)
        checkBudgetAlerts(tx)
      }
    } else if (demoSession || !authenticated) addNotice('Transaction updated', `${tx.title} was updated.`)
    setModal(null); setEditTx(null); pushToast(editTx ? 'Transaction updated.' : 'Transaction saved.')
  }
  const deleteTransaction = async (tx: Transaction) => {
    if (!window.confirm(`Delete "${tx.title}" (${money(tx.amountPaise)})?`)) return
    if (authenticated && !demoSession) {
      try {
        await apiRequest(`/transactions/${encodeURIComponent(tx.id)}`, { method: 'DELETE' })
        await loadAccount()
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete transaction.'); return }
    } else setTransactions((items) => items.filter((item) => item.id !== tx.id))
    pushToast('Transaction deleted.')
  }
  const saveBudget = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const category = String(form.get('category'))
    const limitPaise = paiseFromRupees(form.get('amount'))
    if (limitPaise <= 0) { pushToast('Budget must be greater than ₹0.'); return }
    const existing = budgets.find((item) => item.category === category)
    if (editingBudget && existing && existing.id !== editingBudget.id) { pushToast(`A ${category} budget already exists.`); return }
    if (authenticated && !demoSession) {
      try {
        await apiRequest(editingBudget ? `/budgets/${encodeURIComponent(editingBudget.id)}` : '/budgets', { method: editingBudget ? 'PATCH' : 'POST', body: JSON.stringify({ category, limitPaise }) })
        await loadAccount()
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to save budget.'); return }
    } else if (editingBudget) setBudgets((items) => items.map((item) => item.id === editingBudget.id ? { ...item, category, limitPaise } : item))
    else if (existing) setBudgets((items) => items.map((item) => item.id === existing.id ? { ...item, limitPaise } : item))
    else setBudgets((items) => [...items, { id: makeId(), category, limitPaise }])
    setModal(null); setEditingBudget(null); pushToast('Budget saved.')
  }
  const deleteBudget = async (budget: Budget) => {
    if (!window.confirm(`Delete ${budget.category} budget?`)) return
    if (authenticated && !demoSession) {
      try { await apiRequest(`/budgets/${encodeURIComponent(budget.id)}`, { method: 'DELETE' }) }
      catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete budget.'); return }
    }
    setBudgets((items) => items.filter((item) => item.id !== budget.id))
    pushToast('Budget deleted.')
  }
  const saveGoal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const targetPaise = paiseFromRupees(form.get('target'))
    const savedPaise = paiseFromRupees(form.get('saved'))
    const name = String(form.get('name') ?? '').trim()
    if (!name || targetPaise <= 0) { pushToast('Enter a goal name and target above ₹0.'); return }
    const goal: Goal = {
      id: editingGoal?.id ?? makeId(), name, targetPaise, savedPaise,
      targetDate: String(form.get('date') ?? ''), monthlyPaise: paiseFromRupees(form.get('monthly')),
    }
    if (authenticated && !demoSession) {
      try {
        const apiGoal = { name: goal.name, targetPaise: goal.targetPaise, savedPaise: goal.savedPaise, monthlyPaise: goal.monthlyPaise, ...(goal.targetDate ? { targetDate: new Date(`${goal.targetDate}T00:00:00`).toISOString() } : {}) }
        const result = await apiRequest<{ goal: ApiGoal }>(editingGoal ? `/goals/${encodeURIComponent(editingGoal.id)}` : '/goals', { method: editingGoal ? 'PATCH' : 'POST', body: JSON.stringify(apiGoal) })
        if (editingGoal) setGoals((items) => items.map((item) => item.id === goal.id ? fromApiGoal(result.goal) : item))
        else setGoals((items) => [fromApiGoal(result.goal), ...items])
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to save goal.'); return }
    } else setGoals((items) => editingGoal ? items.map((item) => item.id === goal.id ? goal : item) : [...items, goal])
    setModal(null); setEditingGoal(null); pushToast(editingGoal ? 'Goal updated.' : 'Goal created.')
  }
  const addContribution = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!contributionGoal) return
    const amount = paiseFromRupees(new FormData(event.currentTarget).get('amount'))
    if (amount <= 0) { pushToast('Contribution must be greater than ₹0.'); return }
    if (authenticated && !demoSession) {
      try {
        const result = await apiRequest<{ goal: ApiGoal }>(`/goals/${encodeURIComponent(contributionGoal.id)}/contributions`, { method: 'POST', body: JSON.stringify({ amountPaise: amount }) })
        setGoals((items) => items.map((goal) => goal.id === contributionGoal.id ? fromApiGoal(result.goal) : goal))
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to record contribution.'); return }
    } else {
      setGoals((items) => items.map((goal) => goal.id === contributionGoal.id ? { ...goal, savedPaise: goal.savedPaise + amount } : goal))
      addNotice('Goal contribution recorded', `${money(amount)} added to ${contributionGoal.name}.`)
    }
    setModal(null); setContributionGoal(null); pushToast('Contribution recorded.')
  }
  const deleteGoal = async (goal: Goal) => {
    if (!window.confirm(`Delete the "${goal.name}" savings goal?`)) return
    if (authenticated && !demoSession) {
      try { await apiRequest(`/goals/${encodeURIComponent(goal.id)}`, { method: 'DELETE' }) }
      catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete savings goal.'); return }
    }
    setGoals((items) => items.filter((item) => item.id !== goal.id))
    pushToast('Savings goal deleted.')
  }
  const setNotificationRead = async (item: Notice, read: boolean) => {
    if (authenticated && !demoSession) {
      try {
        await apiRequest(`/notifications/${encodeURIComponent(item.id)}`, { method: 'PATCH', body: JSON.stringify({ read }) })
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to update notification.'); return }
    }
    setNotices((items) => items.map((note) => note.id === item.id ? { ...note, read } : note))
  }
  const deleteNotification = async (item: Notice) => {
    if (authenticated && !demoSession) {
      try { await apiRequest(`/notifications/${encodeURIComponent(item.id)}`, { method: 'DELETE' }) }
      catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to delete notification.'); return }
    }
    setNotices((items) => items.filter((note) => note.id !== item.id))
  }
  const markAllRead = async () => {
    if (authenticated && !demoSession) {
      try { await apiRequest('/notifications/read-all', { method: 'POST' }) }
      catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to update notifications.'); return }
    }
    setNotices((items) => items.map((item) => ({ ...item, read: true })))
  }
  const sendTestEmail = async () => {
    try { await apiRequest('/reports/test-email', { method: 'POST' }); pushToast('Test email sent.') }
    catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to send test email.') }
  }
  const clearAccountData = async () => {
    if (!window.confirm('Permanently clear all transactions, budgets, goals and notifications for this account?')) return
    if (authenticated && !demoSession) {
      try { await apiRequest('/account/data', { method: 'DELETE' }) }
      catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to clear account data.'); return }
    }
    setTransactions([]); setBudgets([]); setGoals([]); setNotices([])
    pushToast('Finance data cleared.')
  }
  const downloadFile = (name: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const anchor = document.createElement('a')
    anchor.href = url; anchor.download = name; anchor.click()
    URL.revokeObjectURL(url)
  }
  const exportCSV = (items = visibleTransactions) => {
    const lines = [['title', 'type', 'category', 'date', 'amount_rupees', 'payment_method', 'notes'].join(',')]
    items.forEach((tx) => lines.push([tx.title, tx.type, tx.category, tx.date, (tx.amountPaise / 100).toFixed(2), tx.method, tx.notes].map(csvCell).join(',')))
    downloadFile(`finova-transactions-${new Date().toISOString().slice(0, 10)}.csv`, lines.join('\r\n'), 'text/csv;charset=utf-8')
    pushToast('CSV export downloaded.')
  }
  const importCSV = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const rows = parseCSV(await file.text())
      if (rows.length < 2) throw new Error('CSV has no transaction rows.')
      const headers = rows[0].map((item) => item.trim().toLowerCase())
      const index = (name: string) => headers.indexOf(name)
      const titleIx = index('title'), typeIx = index('type'), categoryIx = index('category'), dateIx = index('date'), amountIx = index('amount_rupees')
      if ([titleIx, typeIx, categoryIx, dateIx, amountIx].some((value) => value < 0)) throw new Error('CSV needs title,type,category,date,amount_rupees columns. Export a Finova CSV for a template.')
      const imported: Transaction[] = []
      for (const row of rows.slice(1)) {
        if (row.every((field) => !field.trim())) continue
        const type = row[typeIx]?.toLowerCase()
        const amountPaise = paiseFromRupees(row[amountIx] ?? null)
        const date = new Date(row[dateIx] ?? '')
        if (!row[titleIx]?.trim() || (type !== 'income' && type !== 'expense') || amountPaise <= 0 || Number.isNaN(date.getTime())) continue
        imported.push({
          id: makeId(), title: row[titleIx].trim(), type, category: row[categoryIx] || (type === 'income' ? 'Other Income' : 'Other Expenses'),
          date: date.toISOString().slice(0, 16), amountPaise, method: row[headers.indexOf('payment_method')] || 'Other',
          notes: row[headers.indexOf('notes')] || '',
        })
      }
      if (!imported.length) throw new Error('No valid transaction rows found.')
      if (authenticated && !demoSession) {
        await Promise.all(imported.map((tx) => apiRequest('/transactions', {
          method: 'POST',
          body: JSON.stringify({ ...tx, date: new Date(tx.date).toISOString() }),
        })))
        await loadAccount()
      } else {
        setTransactions((items) => [...imported, ...items])
        addNotice('Transactions imported', `${imported.length} record${imported.length === 1 ? '' : 's'} imported from ${file.name}.`)
      }
      pushToast(`${imported.length} transaction${imported.length === 1 ? '' : 's'} imported.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown CSV import error.'
      pushToast(message)
    }
  }
  const runRecurring = async () => {
    if (authenticated && !demoSession) {
      try {
        const dueTemplates = transactions.filter((tx) => tx.recurring && tx.nextDate && new Date(tx.nextDate) <= new Date())
        if (!dueTemplates.length) { pushToast('No recurring transactions are due.'); return }
        let generated = 0
        for (const tx of dueTemplates) {
          const result = await apiRequest<{ generated: number }>(`/transactions/${encodeURIComponent(tx.id)}/generate-recurring`, { method: 'POST' })
          generated += result.generated
        }
        await loadAccount()
        pushToast(generated ? `${generated} recurring record${generated === 1 ? '' : 's'} generated.` : 'No recurring transactions are due.')
      } catch (error) { pushToast(error instanceof Error ? error.message : 'Unable to generate recurring transactions.') }
      return
    }
    const today = new Date()
    const dueTransactions: Transaction[] = []
    const updated = transactions.map((template) => {
      if (!template.recurring || !template.nextDate) return template
      const next = new Date(template.nextDate)
      let limit = 0
      while (next <= today && limit < 500) {
        const instanceDate = dateInputValue(next)
        if (!transactions.some((tx) => tx.id === `${template.id}@${instanceDate}`)) {
          dueTransactions.push({ ...template, id: `${template.id}@${instanceDate}`, date: instanceDate, recurring: undefined, nextDate: undefined, notes: [template.notes, 'Generated from recurring transaction'].filter(Boolean).join(' · ') })
        }
        advanceDate(next, template.recurring)
        limit++
      }
      return { ...template, nextDate: dateInputValue(next) }
    })
    if (dueTransactions.length) {
      setTransactions([...updated, ...dueTransactions])
      addNotice('Recurring entries generated', `${dueTransactions.length} due recurring transaction${dueTransactions.length === 1 ? '' : 's'} added.`)
      pushToast(`${dueTransactions.length} recurring record${dueTransactions.length === 1 ? '' : 's'} generated.`)
    } else {
      setTransactions(updated)
      pushToast('No recurring transactions are due.')
    }
  }
  const backup = () => {
    const backupTransactions = transactions.map((tx) => ({ ...tx, date: new Date(tx.date).toISOString(), ...(tx.nextDate ? { nextDate: new Date(tx.nextDate).toISOString() } : {}) }))
    const backupGoals = goals.map((goal) => ({ ...goal, ...(goal.targetDate ? { targetDate: new Date(`${goal.targetDate}T00:00:00`).toISOString() } : { targetDate: undefined }) }))
    downloadFile(`finova-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), transactions: backupTransactions, budgets, goals: backupGoals, notices, prefs, preferences: toApiPreferences(prefs), dark }, null, 2), 'application/json')
    pushToast('Backup downloaded.')
  }
  const restoreBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Partial<{ version: number; transactions: Transaction[]; budgets: Budget[]; goals: Goal[]; notices: Notice[]; prefs: Preferences; preferences: ReturnType<typeof toApiPreferences>; dark: boolean }>
      if (parsed.version !== 1 || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets) || !Array.isArray(parsed.goals)) throw new Error('This is not a valid Finova v1 backup.')
      if (!window.confirm('Replace current finance data with this backup?')) return
      if (authenticated && !demoSession) {
        await apiRequest('/backup/restore', { method: 'POST', body: JSON.stringify({ ...parsed, preferences: parsed.preferences ?? (parsed.prefs ? toApiPreferences(parsed.prefs) : undefined) }) })
        await loadAccount()
        pushToast('Backup restored.')
        return
      }
      setTransactions(parsed.transactions); setBudgets(parsed.budgets); setGoals(parsed.goals)
      setNotices(Array.isArray(parsed.notices) ? parsed.notices : [])
      if (parsed.prefs) setPrefs({ ...defaultPreferences, ...parsed.prefs })
      if (typeof parsed.dark === 'boolean') setDark(parsed.dark)
      pushToast('Backup restored.')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : 'Unable to restore the backup.')
    }
  }
  const insightCards = useMemo(() => {
    const currentSpend = currentTotals.expense
    const previousSpend = previousTotals.expense
    const top = expensesByCategory[0]
    const cards: { label: string; title: string; detail: string; kind: string }[] = []
    if (top) cards.push({ label: 'OBSERVED · THIS MONTH', title: `${top.name} is your top expense`, detail: `You recorded ${money(top.value)} in ${top.name} this month.`, kind: 'violet' })
    if (previousSpend > 0) {
      const difference = currentSpend - previousSpend
      cards.push({ label: 'MONTH-OVER-MONTH', title: difference > 0 ? 'Spending is higher this month' : 'Spending is lower this month', detail: `${money(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} recorded than last month.`, kind: difference > 0 ? 'amber' : 'green' })
    } else cards.push({ label: 'OBSERVED · THIS MONTH', title: `${money(currentSpend)} in recorded expenses`, detail: 'Insights use only transactions saved in this browser.', kind: 'green' })
    if (overallBudget) {
      const utilization = getBudgetStatus(overallBudget, monthTransactions).percent
      cards.push({ label: 'BUDGET CHECK', title: `${Math.floor(utilization)}% of your overall budget used`, detail: `${money(Math.max(0, budgetRemaining))} remaining from your ${money(overallBudget.limitPaise)} monthly limit.`, kind: utilization >= 75 ? 'amber' : 'green' })
    }
    if (currentTotals.income > 0) {
      const estimate = Math.max(0, Math.round(currentSavings * .2 / 100) * 100)
      cards.push({ label: 'ESTIMATE · NOT A GUARANTEE', title: `Potential extra savings: ${money(estimate)}`, detail: 'Estimate assumes you reduce the largest discretionary expense by 20%; actual results depend on future spending.', kind: 'blue' })
    }
    return cards
  }, [currentTotals.expense, currentTotals.income, currentSavings, previousTotals.expense, expensesByCategory, overallBudget, budgetRemaining, monthTransactions])

  const renderTxRows = (items: Transaction[]) => items.length ? items.map((tx) => (
    <div className="data-row" key={tx.id}>
      <span className={`transaction-icon ${tx.type}`}>{tx.type === 'income' ? <ArrowDownLeft size={17} /> : <CreditCard size={17} />}</span>
      <span className="row-primary"><strong>{tx.title}{tx.recurring && <small className="repeat-tag">↻ {tx.recurring}</small>}</strong><small>{tx.category} · {tx.method}</small></span>
      <span className="row-date">{dateLabel(tx.date)}</span>
      <strong className={`row-amount ${tx.type}`}>{tx.type === 'income' ? '+' : '−'}{money(tx.amountPaise)}</strong>
      <span className="row-actions">
        <button title="Edit transaction" aria-label="Edit transaction" onClick={() => { setEditTx(tx); setTxType(tx.type); setModal('transaction') }}><Pencil size={15} /></button>
        <button title="Delete transaction" aria-label="Delete transaction" onClick={() => deleteTransaction(tx)}><Trash2 size={15} /></button>
      </span>
    </div>
  )) : <div className="empty-state"><ReceiptIndianRupee size={24} /><strong>No transactions found</strong><span>Adjust your filters or add a new transaction.</span></div>

  const renderChart = (height = 280) => (
    <div className="area-chart" style={{ height }}>
      <Suspense fallback={<div className="chart-loading">Loading chart…</div>}>
        <CashFlowChart data={chartData} formatRupees={(rupees) => money(rupees * 100)} />
      </Suspense>
    </div>
  )

  const renderTransactionsView = (title = activeNav) => (
    <section className="workspace-view">
      <div className="section-heading">
        <div><h2>{title === 'Transactions' ? 'All transactions' : title}</h2><p>{visibleTransactions.length} records · amounts stored as integer paise and shown in INR</p></div>
        <div className="heading-actions">
          <button className="secondary-button" onClick={() => exportCSV()}><Download size={16} /> Export CSV</button>
          <button className="primary-button" onClick={() => openNewTransaction(title === 'Income' ? 'income' : 'expense')}><Plus size={16} /> Add {title === 'Income' ? 'income' : title === 'Expenses' ? 'expense' : 'transaction'}</button>
        </div>
      </div>
      <div className="filter-toolbar">
        <label className="filter-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, category, notes..." /></label>
        <label><Filter size={15} /><select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option><option>Income</option><option>Expense</option></select></label>
        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{[...new Set([...incomeCategories, ...expenseCategories])].map((category) => <option key={category}>{category}</option>)}</select>
        <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option>Newest first</option><option>Oldest first</option><option>Amount: high to low</option><option>Amount: low to high</option></select>
      </div>
      {title === 'Reports' && <div className="date-filter"><label>From <input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label><label>To <input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label><button className="secondary-button" onClick={() => window.print()}>Print / Save PDF</button><button className="secondary-button" onClick={() => { setReportStart(''); setReportEnd('') }}>Clear dates</button></div>}
      <div className="table-card">
        <div className="table-head"><span>TRANSACTION</span><span>DATE</span><span>AMOUNT</span><span>ACTIONS</span></div>
        <div className="data-list">{renderTxRows(visibleTransactions)}</div>
      </div>
      {activeNav === 'Transactions' && <div className="import-strip"><span><strong>Move your records</strong><small>Import a Finova CSV; invalid rows will be skipped and reported.</small></span><label className="secondary-button"><FileUp size={16} /> Import CSV<input type="file" accept=".csv,text/csv" onChange={importCSV} hidden /></label></div>}
    </section>
  )

  const renderBudgetView = () => (
    <section className="workspace-view">
      <div className="section-heading"><div><h2>Budgets</h2><p>{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} · live totals from your expense records</p></div><button className="primary-button" onClick={() => { setEditingBudget(null); setModal('budget') }}><Plus size={16} /> Create budget</button></div>
      <div className="budget-summary-grid">
        <article className="panel budget-summary"><span>Overall monthly budget</span><strong>{overallBudget ? money(overallBudget.limitPaise) : 'Not set'}</strong><small>{money(currentTotals.expense)} spent this month</small></article>
        <article className="panel budget-summary"><span>Remaining this month</span><strong className={budgetRemaining < 0 ? 'text-danger' : ''}>{overallBudget ? money(Math.max(0, budgetRemaining)) : '—'}</strong><small>{overallBudget && budgetRemaining < 0 ? `${money(-budgetRemaining)} over budget` : 'Based on recorded expenses'}</small></article>
        <article className="panel budget-summary"><span>Alert thresholds</span><strong>{prefs.thresholds.join('% · ')}%</strong><small>Alerts appear in your notifications</small></article>
      </div>
      <div className="budget-list">
        {budgets.map((budget) => {
          const { spent, percent } = getBudgetStatus(budget, monthTransactions)
          return <article className="panel budget-card" key={budget.id}>
            <div className="budget-card-top"><span className="budget-category-icon"><WalletCards size={18} /></span><div className="budget-category-name"><strong>{budget.category}</strong><small>{money(spent)} of {money(budget.limitPaise)}</small></div><b className={percent >= 90 ? 'text-danger' : percent >= 75 ? 'text-warning' : ''}>{Math.floor(percent)}%</b>
              <button className="icon-button small-icon" title="Edit budget" onClick={() => { setEditingBudget(budget); setModal('budget') }}><Pencil size={14} /></button>
              {budget.category !== 'Overall' && <button className="icon-button small-icon" title="Delete budget" onClick={() => void deleteBudget(budget)}><Trash2 size={14} /></button>}
            </div>
            <div className="progress-track"><span className={percent >= 100 ? 'over' : percent >= 75 ? 'warning' : ''} style={{ width: `${Math.min(100, percent)}%` }} /></div>
            <div className="budget-card-bottom"><span>Remaining: {money(Math.max(0, budget.limitPaise - spent))}</span>{percent >= 100 && <span className="text-danger">Budget exceeded</span>}{percent >= 75 && percent < 100 && <span className="text-warning">Approaching limit</span>}</div>
          </article>
        })}
        {!budgets.length && <div className="empty-state"><WalletCards size={24} /><strong>No budgets created</strong><span>Create an overall or category budget to start tracking.</span></div>}
      </div>
    </section>
  )

  const renderGoalsView = () => (
    <section className="workspace-view">
      <div className="section-heading"><div><h2>Savings goals</h2><p>Track progress toward the things that matter to you.</p></div><button className="primary-button" onClick={() => { setEditingGoal(null); setModal('goal') }}><Plus size={16} /> New goal</button></div>
      <div className="goal-grid">{goals.map((goal) => {
        const percent = goal.targetPaise ? Math.min(100, goal.savedPaise / goal.targetPaise * 100) : 0
        return <article className="panel goal-card" key={goal.id}>
          <div className="goal-icon"><Target size={19} /></div><div className="goal-title-row"><div><h3>{goal.name}</h3><span>Target date: {goal.targetDate ? new Date(`${goal.targetDate}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not set'}</span></div><button className="more-button" title="Edit goal" onClick={() => { setEditingGoal(goal); setModal('goal') }}><MoreHorizontal size={18} /></button></div>
          <div className="goal-amounts"><strong>{money(goal.savedPaise)}</strong><span>of {money(goal.targetPaise)}</span><b>{Math.floor(percent)}%</b></div>
          <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
          <div className="goal-foot"><span>Monthly target: {money(goal.monthlyPaise)}</span><span className="goal-actions"><button className="view-all" onClick={() => { setContributionGoal(goal); setModal('contribution') }}><Plus size={14} /> Add funds</button><button className="icon-button small-icon" title={`Delete ${goal.name}`} onClick={() => void deleteGoal(goal)}><Trash2 size={14} /></button></span></div>
        </article>
      })}</div>
      {!goals.length && <div className="empty-state"><Target size={24} /><strong>No savings goals yet</strong><span>Create a goal and record contributions as you save.</span></div>}
    </section>
  )

  const renderRecurringView = () => {
    const templates = transactions.filter((tx) => tx.recurring)
    return <section className="workspace-view">
      <div className="section-heading"><div><h2>Recurring transactions</h2><p>Review scheduled entries. Due records are generated safely and only once per scheduled date.</p></div><div className="heading-actions"><button className="secondary-button" onClick={runRecurring}><CalendarDays size={15} /> Generate due</button><button className="primary-button" onClick={() => openNewTransaction('expense')}><Plus size={16} /> Add recurring</button></div></div>
      <div className="notice-disclaimer">Recurring items are stored locally. Due entries are generated when you select “Generate due”; this browser app does not run background jobs while closed.</div>
      <div className="table-card"><div className="table-head"><span>SCHEDULE</span><span>NEXT DATE</span><span>AMOUNT</span><span>ACTIONS</span></div><div className="data-list">{templates.length ? templates.map((tx) => <div className="data-row" key={tx.id}><span className={`transaction-icon ${tx.type}`}><CalendarDays size={17} /></span><span className="row-primary"><strong>{tx.title}</strong><small>{tx.category} · {tx.recurring} · {tx.method}</small></span><span className="row-date">{tx.nextDate ? dateLabel(tx.nextDate) : 'Not scheduled'}</span><strong className={`row-amount ${tx.type}`}>{tx.type === 'income' ? '+' : '−'}{money(tx.amountPaise)}</strong><span className="row-actions"><button title="Edit schedule" onClick={() => { setEditTx(tx); setTxType(tx.type); setModal('transaction') }}><Pencil size={15} /></button><button title="Delete schedule" onClick={() => deleteTransaction(tx)}><Trash2 size={15} /></button></span></div>) : <div className="empty-state"><CalendarDays size={24} /><strong>No recurring transactions</strong><span>Add one to create a repeating income or expense template.</span></div>}</div></div>
    </section>
  }

  const renderAssistant = () => (
    <section className="workspace-view">
      <div className="section-heading"><div><h2>Financial assistant</h2><p>Local, rule-based insights derived from the transactions saved in this browser.</p></div><span className="local-badge"><Sparkles size={14} /> No external AI</span></div>
      <div className="assistant-banner"><div className="assistant-spark"><Sparkles size={22} /></div><div><strong>Insights grounded in your records</strong><p>Observations use recorded values only. Any forward-looking number is labelled as an estimate; suggestions never move money.</p></div></div>
      <div className="insight-grid">{insightCards.map((card, index) => <article className={`panel insight-card ${card.kind}`} key={`${card.label}-${index}`}><span>{card.label}</span><h3>{card.title}</h3><p>{card.detail}</p></article>)}</div>
      <article className="panel analysis-note"><h3>What these insights use</h3><p>Current month income: <strong>{money(currentTotals.income)}</strong> · Expenses: <strong>{money(currentTotals.expense)}</strong> · Net savings: <strong>{money(currentSavings)}</strong> · Records: <strong>{monthTransactions.length}</strong></p><p>Insights update when you add, edit, or delete a transaction. No personal data is sent to an AI provider.</p></article>
    </section>
  )

  const renderNotifications = () => (
    <section className="workspace-view">
      <div className="section-heading"><div><h2>Notifications</h2><p>In-app updates generated from the activity you record.</p></div><button className="secondary-button" onClick={() => void markAllRead()}><Check size={16} /> Mark all read</button></div>
      <div className="notification-list">{notices.length ? notices.map((item) => <article className={`panel notification-card ${item.read ? 'read' : ''}`} key={item.id}><span className={`notification-symbol ${item.level && item.level >= 90 ? 'alert' : ''}`}><Bell size={17} /></span><div><strong>{item.title}</strong><p>{item.body}</p><small>{dateLabel(item.date)}</small></div><button className="icon-button small-icon" title={item.read ? 'Mark unread' : 'Mark read'} onClick={() => void setNotificationRead(item, !item.read)}>{item.read ? <Bell size={14} /> : <Check size={14} />}</button><button className="icon-button small-icon" title="Delete notification" onClick={() => void deleteNotification(item)}><Trash2 size={14} /></button></article>) : <div className="empty-state"><Bell size={24} /><strong>You’re all caught up</strong><span>Transaction and budget alerts will show here.</span></div>}</div>
      <div className="notice-disclaimer">{authenticated && !demoSession ? mailConfigured ? 'Email delivery is configured on the server. Manage alerts and reports in Settings.' : 'The API is running, but SMTP is not configured. Email will not send until the server administrator sets SMTP credentials.' : 'Email alerts require a signed-in account and configured SMTP delivery.'}</div>
    </section>
  )

  const renderSettings = () => (
    <section className="workspace-view">
      <div className="section-heading"><div><h2>Settings & profile</h2><p>{authenticated && !demoSession ? 'Account settings are stored on the server. Financial values are in Indian rupees.' : 'Demo preferences are saved in this browser.'}</p></div><button className="secondary-button" onClick={() => void signOut()}>Sign out</button></div>
      <div className="settings-grid">
        <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); void persistPreferences({ ...prefs, name: String(f.get('name')).trim() }).then(() => pushToast('Profile saved.')) }}>
          <h3>Profile</h3><p>Display name and account email.</p><label>Display name<input name="name" defaultValue={prefs.name} required /></label><label>Account email<input name="email" type="email" value={prefs.email} readOnly /></label><button className="primary-button" type="submit">Save profile</button>
        </form>
        <div className="panel settings-card"><h3>Appearance</h3><p>Choose your dashboard color theme.</p><button className="setting-toggle-row" onClick={() => setDark((value) => !value)}><span><strong>{dark ? 'Dark mode' : 'Light mode'}</strong><small>Theme saved in this browser</small></span><span className={`switch ${dark ? 'on' : ''}`}><i /></span></button></div>
        <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); const levels = [50, 75, 90, 100].map((_, index) => Number(f.get(`threshold${index}`))).filter((value) => Number.isInteger(value) && value >= 1 && value <= 100).sort((a, b) => a - b); if (!levels.length) { pushToast('Set at least one threshold between 1 and 100.'); return }; void persistPreferences({ ...prefs, thresholds: levels }).then(() => pushToast('Budget alert thresholds saved.')) }}>
          <h3>Budget alerts</h3><p>Alert when a budget reaches any enabled percentage (1–100).</p><div className="threshold-grid">{[50, 75, 90, 100].map((value, index) => <label key={value}><span>Threshold {index + 1} (%)</span><input name={`threshold${index}`} type="number" min="1" max="100" defaultValue={prefs.thresholds[index] ?? ''} /></label>)}</div><button className="primary-button" type="submit">Save thresholds</button>
        </form>
        <form className="panel settings-card" onSubmit={(event) => { event.preventDefault(); const f = new FormData(event.currentTarget); void persistPreferences({ ...prefs, emailEnabled: f.get('enabled') === 'on', expenseEmails: f.get('expenseEmails') === 'on', budgetAlertEmails: f.get('budgetEmails') === 'on', recommendationEmails: f.get('recommendations') === 'on', dailyEmail: f.get('daily') === 'on', weeklyEmail: f.get('weekly') === 'on', monthlyEmail: f.get('monthly') === 'on', dailyTime: String(f.get('time')), weeklyDay: String(f.get('day')), monthlyDate: Number(f.get('monthdate')), monthlyReportTime: String(f.get('monthtime')) }).then(() => pushToast('Email preferences saved.')) }}>
          <h3>Email alerts & reports</h3><p className={mailConfigured ? 'success-note' : 'warning-note'}>{!authenticated || demoSession ? 'Sign in to save server-side email preferences.' : mailConfigured ? `SMTP ready · report timezone: ${prefs.timezone}` : 'SMTP is not configured on the server yet. Preferences can be saved but no email will be delivered.'}</p><label className="check-label"><input name="enabled" type="checkbox" defaultChecked={prefs.emailEnabled} /> Enable email notifications and reports</label>
          <div className="check-grid"><label className="check-label"><input name="expenseEmails" type="checkbox" defaultChecked={prefs.expenseEmails} /> Expense receipts</label><label className="check-label"><input name="budgetEmails" type="checkbox" defaultChecked={prefs.budgetAlertEmails} /> Budget alerts</label><label className="check-label"><input name="recommendations" type="checkbox" defaultChecked={prefs.recommendationEmails} /> Recommendations</label></div>
          <div className="check-grid"><label className="check-label"><input name="daily" type="checkbox" defaultChecked={prefs.dailyEmail} /> Daily report</label><label className="check-label"><input name="weekly" type="checkbox" defaultChecked={prefs.weeklyEmail} /> Weekly report</label><label className="check-label"><input name="monthly" type="checkbox" defaultChecked={prefs.monthlyEmail} /> Monthly report</label></div>
          <div className="schedule-grid"><label>Daily / weekly time<input name="time" type="time" defaultValue={prefs.dailyTime} /></label><label>Weekly day<select name="day" defaultValue={prefs.weeklyDay}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => <option key={day}>{day}</option>)}</select></label><label>Monthly date<input name="monthdate" type="number" min="1" max="28" defaultValue={prefs.monthlyDate} /></label><label>Monthly time<input name="monthtime" type="time" defaultValue={prefs.monthlyReportTime} /></label></div>
          <div className="heading-actions"><button className="primary-button" type="submit">Save email settings</button><button className="secondary-button" type="button" disabled={!mailConfigured || !authenticated || demoSession} onClick={() => void sendTestEmail()}>Send test email</button></div>
        </form>
        <div className="panel settings-card"><h3>Data backup & restore</h3><p>Export your finance records as JSON or restore a Finova backup. Keep downloaded backups private.</p><div className="heading-actions"><button className="secondary-button" onClick={backup}><Download size={15} /> Download backup</button><label className="secondary-button"><FileUp size={15} /> Restore backup<input hidden type="file" accept=".json,application/json" onChange={restoreBackup} /></label></div></div>
        <div className="panel settings-card danger-zone"><h3>Clear account data</h3><p>Delete all transactions, budgets, goals and in-app notifications from this account.</p><button className="danger-button" onClick={() => void clearAccountData()}><Trash2 size={15} /> Clear my data</button></div>
      </div>
    </section>
  )

  const renderDashboard = () => {
    const change = (current: number, previous: number) => ({
      amount: current - previous,
      percent: previous === 0 ? null : (current - previous) / Math.abs(previous) * 100,
    })
    const cards = [
      { label: 'Total balance', amount: totalBalance, icon: <WalletCards size={18} />, comparison: change(totalBalance, previousBalance), favorableWhenUp: true },
      { label: 'Income this month', amount: currentTotals.income, icon: <ArrowDownLeft size={18} />, comparison: change(currentTotals.income, previousTotals.income), favorableWhenUp: true },
      { label: 'Expenses this month', amount: currentTotals.expense, icon: <ArrowUpRight size={18} />, comparison: change(currentTotals.expense, previousTotals.expense), favorableWhenUp: false },
      { label: 'Savings this month', amount: currentSavings, icon: <PiggyBank size={18} />, comparison: change(currentSavings, previousSavings), favorableWhenUp: true },
      { label: 'Budget remaining', amount: budgetRemaining, icon: <WalletCards size={18} />, comparison: overallBudget ? change(budgetRemaining, previousBudgetRemaining) : null, favorableWhenUp: true },
      { label: 'Savings rate', amount: savingsRate, icon: <TrendingUp size={18} />, comparison: change(savingsRate, previousSavingsRate), favorableWhenUp: true, isRate: true },
    ]
    return <>
      <section className="page-heading"><div><p className="eyebrow">{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }).toUpperCase()} {demoMode && <span className="demo-label">· DEMO DATA</span>}</p><h1>Good morning, {prefs.name.split(' ')[0] || 'there'}</h1><p>Here is your personal financial overview.</p></div><div className="quick-actions"><button className="secondary-button" onClick={() => openNewTransaction('income')}><ArrowDownLeft size={17} /> Add income</button><button className="primary-button" onClick={() => openNewTransaction('expense')}><Plus size={17} /> Add expense</button></div></section>
      <section className="stat-grid">{cards.map((card, index) => {
        const pct = card.comparison?.percent
        const trendUp = card.comparison ? card.comparison.amount >= 0 : false
        const favorable = card.comparison ? (card.favorableWhenUp ? trendUp : !trendUp) : true
        const comparisonText = card.comparison ? pct == null ? 'New data' : `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}%` : 'Not set'
        const changeDetail = card.comparison ? card.isRate
          ? `${card.comparison.amount >= 0 ? '+' : '−'}${Math.abs(card.comparison.amount)} percentage points compared to last month`
          : `${card.comparison.amount >= 0 ? '+' : '−'}${money(Math.abs(card.comparison.amount))} compared to last month`
          : undefined
        return <article className={`stat-card ${index === 0 ? 'primary-card' : ''}`} key={card.label}><div className="stat-head"><span>{card.label}</span><span className={`stat-icon ${index === 1 ? 'green' : index === 2 ? 'rose' : index === 3 ? 'amber' : ''}`}>{card.icon}</span></div><strong>{card.isRate ? `${card.amount}%` : index === 4 && !overallBudget ? 'Not set' : money(card.amount)}</strong><div className={`stat-change ${favorable ? 'positive' : 'negative'}`} title={changeDetail}>{card.comparison ? trendUp ? <ArrowUpRight size={13} /> : <ArrowDownToLine size={13} /> : <CalendarDays size={13} />}{comparisonText}<span>{card.comparison ? 'vs last month' : index === 4 ? 'create a budget' : 'no prior data'}</span></div><div className="mini-bars">{chartData.slice(-7).map((item, barIndex) => <i key={`${item.label}-${barIndex}`} style={{ height: `${Math.max(14, Math.min(95, (item.income + item.expense) / Math.max(1, ...chartData.map((entry) => entry.income + entry.expense)) * 90))}%` }} />)}</div></article>
      })}</section>
      <section className="dashboard-grid"><article className="panel cash-flow"><div className="panel-header"><div><h2>Cash flow</h2><p>Calculated from your saved transactions</p></div><PeriodSelect period={period} setPeriod={setPeriod} /></div><div className="chart-legend"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expenses</span></div>{renderChart(242)}</article>
        <article className="panel spending"><div className="panel-header"><div><h2>Spending breakdown</h2><p>This month by category</p></div></div>{expensesByCategory.length ? <><div className="pie-wrap"><Suspense fallback={<div className="chart-loading">Loading chart…</div>}><CategoryPieChart data={expensesByCategory} totalLabel={money(currentTotals.expense)} formatAmount={money} /></Suspense></div><div className="category-list">{expensesByCategory.slice(0, 4).map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{money(item.value)}</strong></div>)}</div></> : <div className="empty-state compact">No expenses recorded this month.</div>}</article></section>
      <section className="bottom-grid"><article className="panel transactions-panel"><div className="panel-header"><div><h2>Recent transactions</h2><p>Your latest financial activity</p></div><button className="view-all" onClick={() => navigate('Transactions')}>View all <ChevronRight size={15} /></button></div><div className="data-list dashboard-list">{renderTxRows([...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5))}</div></article>
        <article className="panel budget-panel"><div className="panel-header"><div><h2>Monthly budget</h2><p>{overallBudget ? 'Overall limit' : 'Set an overall limit'}</p></div><button className="more-button" title="Manage budgets" onClick={() => navigate('Budgets')}><MoreHorizontal size={18} /></button></div>{overallBudget ? <><div className="budget-main"><div><strong>{money(currentTotals.expense)}</strong><span>of {money(overallBudget.limitPaise)}</span></div><b>{Math.floor(getBudgetStatus(overallBudget, monthTransactions).percent)}%</b></div><div className="progress-track"><span style={{ width: `${Math.min(100, getBudgetStatus(overallBudget, monthTransactions).percent)}%` }} /></div><div className="budget-meta"><div><span>Spent</span><strong>{money(currentTotals.expense)}</strong></div><div><span>Remaining</span><strong>{money(Math.max(0, budgetRemaining))}</strong></div></div></> : <button className="secondary-button" onClick={() => { setEditingBudget(null); setModal('budget') }}>Create overall budget</button>}</article></section>
    </>
  }

  const renderAnalytics = (report = false) => (
    <section className="workspace-view"><div className="section-heading"><div><h2>{report ? 'Reports' : 'Analytics & reports'}</h2><p>Visualise real recorded income and expense activity. Export CSV or print to PDF.</p></div><div className="heading-actions"><PeriodSelect period={period} setPeriod={setPeriod} /><button className="secondary-button" onClick={() => exportCSV(transactions)}><Download size={15} /> Export CSV</button><button className="secondary-button" onClick={() => window.print()}>Print / PDF</button></div></div>
      <div className="report-metrics"><article className="panel"><span>Income this month</span><strong>{money(currentTotals.income)}</strong></article><article className="panel"><span>Expenses this month</span><strong>{money(currentTotals.expense)}</strong></article><article className="panel"><span>Net savings this month</span><strong>{money(currentSavings)}</strong></article><article className="panel"><span>Transactions this month</span><strong>{monthTransactions.length}</strong></article></div>
      <article className="panel analytics-chart"><div className="panel-header"><div><h3>Income vs expenses</h3><p>Grouped by selected period · INR</p></div></div><div className="chart-legend"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expenses</span></div>{renderChart(330)}</article>
      <article className="panel analytics-breakdown"><div className="panel-header"><div><h3>Category-wise expense report</h3><p>Transactions recorded this month</p></div></div>{expensesByCategory.length ? expensesByCategory.map((item) => <div className="breakdown-row" key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><div className="progress-track"><span style={{ width: `${currentTotals.expense ? item.value / currentTotals.expense * 100 : 0}%`, background: item.color }} /></div><strong>{money(item.value)}</strong><small>{currentTotals.expense ? Math.round(item.value / currentTotals.expense * 100) : 0}%</small></div>) : <p className="muted-copy">No expenses in the selected month yet.</p>}</article>
      <div className="report-range"><label>Custom report from<input type="date" value={reportStart} onChange={(event) => setReportStart(event.target.value)} /></label><label>to<input type="date" value={reportEnd} onChange={(event) => setReportEnd(event.target.value)} /></label><button className="secondary-button" onClick={() => { setActiveNav('Reports'); setReportStart(reportStart); setReportEnd(reportEnd) }}>View filtered transactions</button></div>
    </section>
  )

  let body: React.ReactNode
  if (activeNav === 'Dashboard') body = renderDashboard()
  else if (activeNav === 'Transactions' || activeNav === 'Income' || activeNav === 'Expenses' || activeNav === 'Reports') body = renderTransactionsView()
  else if (activeNav === 'Budgets') body = renderBudgetView()
  else if (activeNav === 'Goals') body = renderGoalsView()
  else if (activeNav === 'Recurring') body = renderRecurringView()
  else if (activeNav === 'Assistant') body = renderAssistant()
  else if (activeNav === 'Notifications') body = renderNotifications()
  else if (activeNav === 'Settings') body = renderSettings()
  else body = renderAnalytics()

  const txCategoryChoices = txType === 'income' ? incomeCategories : expenseCategories
  const handleCSVFromInput = (event: ChangeEvent<HTMLInputElement>) => void importCSV(event)
  const handleBackupFromInput = (event: ChangeEvent<HTMLInputElement>) => void restoreBackup(event)

  if (authLoading) return <div className="auth-loading"><div className="brand-mark"><TrendingUp size={20} /></div><strong>Connecting to Finova…</strong></div>
  if (!authenticated) return <main className="auth-page">
    <div className="auth-brand"><div className="brand-mark"><TrendingUp size={20} /></div><span>Finova</span></div>
    <section className="auth-card">
      <div className="auth-card-head"><span className="auth-orb"><WalletCards size={21} /></span><p>PERSONAL FINANCE</p><h1>{authMode === 'register' ? 'Create your account' : authMode === 'forgot' ? 'Reset your password' : authMode === 'reset' ? 'Choose a new password' : 'Welcome back'}</h1><span>{authMode === 'register' ? 'Your finances, securely organized.' : authMode === 'forgot' ? 'We’ll send a secure reset link if the account exists.' : authMode === 'reset' ? 'Choose a strong password to secure your account.' : 'Sign in to continue to your secure dashboard.'}</span></div>
      <form className="auth-form" onSubmit={submitAuth}>
        {authMode === 'register' && <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={100} placeholder="Your name" required /></label>}
        {authMode !== 'reset' && <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required /></label>}
        {authMode !== 'forgot' && <label>Password<input name="password" type="password" autoComplete={authMode === 'register' || authMode === 'reset' ? 'new-password' : 'current-password'} minLength={authMode === 'login' ? 1 : 12} maxLength={128} placeholder={authMode === 'login' ? 'Your password' : 'At least 12 characters'} required /></label>}
        {authMode === 'reset' && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} placeholder="Repeat new password" required /></label>}
        {authError && <p className="auth-error" role="alert">{authError}</p>}
        {authMessage && <p className="auth-success" role="status">{authMessage}</p>}
        <button className="primary-button auth-submit" type="submit" disabled={authSubmitting}>{authSubmitting ? 'Please wait…' : authMode === 'register' ? 'Create account' : authMode === 'forgot' ? 'Send reset link' : authMode === 'reset' ? 'Update password' : 'Sign in securely'}</button>
      </form>
      <div className="auth-links">
        {authMode === 'login' && <><button onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthMessage('') }}>Forgot password?</button><span>New to Finova? <button onClick={() => { setAuthMode('register'); setAuthError(''); setAuthMessage('') }}>Create account</button></span></>}
        {authMode !== 'login' && <button onClick={() => { setAuthMode('login'); setAuthError(''); setAuthMessage('') }}>Back to sign in</button>}
      </div>
      {authMode === 'login' && <button className="demo-access" onClick={useDemoSession}>Explore demo data <span>→</span></button>}
      <p className="auth-privacy">Your account is protected with server-side password hashing and secure session cookies. Demo data remains in this browser.</p>
    </section>
  </main>

  return <div className="app-shell">
    {drawerOpen && <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setDrawerOpen(false)} />}
    <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}><div className="brand"><div className="brand-mark"><TrendingUp size={20} /></div><span>Finova</span></div>
      <nav className="nav-list" aria-label="Main navigation"><p className="nav-label">WORKSPACE</p>{navItems.slice(0, 9).map(({ label, icon: Icon }) => <button key={label} className={activeNav === label ? 'nav-item active' : 'nav-item'} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span></button>)}<p className="nav-label secondary-label">PREFERENCES</p>{navItems.slice(9).map(({ label, icon: Icon }) => <button key={label} className={activeNav === label ? 'nav-item active' : 'nav-item'} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span>{label === 'Notifications' && notices.some((item) => !item.read) && <b className="nav-badge">{notices.filter((item) => !item.read).length}</b>}</button>)}</nav>
      <div className="sidebar-footer"><div className="help-card"><span className="help-icon"><CircleHelp size={18} /></span><span><strong>{demoSession ? 'Demo account' : 'Secure account'}</strong><small>{demoSession ? 'Data stays in this browser' : 'Server-backed finance data'}</small></span></div><button className="profile" onClick={() => navigate('Settings')}><span className="avatar">{prefs.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><span><strong>{prefs.name}</strong><small>{demoSession ? 'Demo session' : prefs.email}</small></span><ChevronDown size={16} /></button></div>
    </aside>
    <main className="main"><header className="topbar"><button className="menu-button" aria-label="Open menu" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transactions..." /><kbd>Ctrl K</kbd></div><div className="top-actions"><button className="icon-button" aria-label="Toggle theme" onClick={() => setDark((value) => !value)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="icon-button notification-button" aria-label="Open notifications" onClick={() => navigate('Notifications')}><Bell size={18} />{notices.some((item) => !item.read) && <span />}</button><button className="export-button" onClick={() => activeNav === 'Dashboard' ? navigate('Reports') : exportCSV()}><Download size={16} /> Export</button></div></header>
      <div className="content">{body}<footer className="app-footer">Finova · {demoSession ? 'Demo data stored in browser' : 'Authenticated server data'} · INR (₹) · <button onClick={() => navigate('Settings')}>Account & data settings</button></footer></div>
    </main>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
      {modal === 'transaction' && <form className="modal" onSubmit={saveTransaction}><div className="modal-header"><div><p>{editTx ? 'EDIT RECORD' : 'NEW TRANSACTION'}</p><h2>{editTx ? 'Edit transaction' : 'Add transaction'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div>
        <div className="type-toggle"><button type="button" className={txType === 'expense' ? 'selected' : ''} onClick={() => setTxType('expense')}>Expense</button><button type="button" className={txType === 'income' ? 'selected' : ''} onClick={() => setTxType('income')}>Income</button></div>
        <label>Title<input name="title" defaultValue={editTx?.title} placeholder={txType === 'income' ? 'e.g. Monthly salary' : 'e.g. Grocery shopping'} required /></label><label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" defaultValue={editTx ? (editTx.amountPaise / 100).toFixed(2) : ''} placeholder="0.00" required /></label>
        <label>Category<select key={txType} name="category" defaultValue={editTx?.category ?? txCategoryChoices[0]}>{txCategoryChoices.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>Date & time<input name="date" type="datetime-local" defaultValue={editTx?.date ?? dateInputValue()} required /></label><label>Payment method<select name="method" defaultValue={editTx?.method ?? 'UPI'}>{paymentMethods.map((method) => <option key={method}>{method}</option>)}</select></label>
        <label>Notes<input name="notes" defaultValue={editTx?.notes} placeholder="Optional details" /></label><label className="check-label"><input name="recurring" type="checkbox" defaultChecked={Boolean(editTx?.recurring) || (activeNav === 'Recurring' && !editTx)} /> Recurring transaction</label><label>Repeat<select name="frequency" defaultValue={editTx?.recurring ?? 'monthly'}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label><p className="form-hint">Due recurring entries can be generated from the Recurring tab. Each entry is created once.</p><button className="primary-button submit-button" type="submit">{editTx ? 'Save changes' : 'Save transaction'}</button>
      </form>}
      {modal === 'budget' && <form className="modal" onSubmit={saveBudget}><div className="modal-header"><div><p>MONTHLY PLAN</p><h2>{editingBudget ? 'Edit budget' : 'Create budget'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><label>Budget category<select name="category" defaultValue={editingBudget?.category ?? 'Overall'}><option>Overall</option>{expenseCategories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Monthly limit (₹)<input name="amount" type="number" min="0.01" step="0.01" defaultValue={editingBudget ? editingBudget.limitPaise / 100 : ''} required /></label><p className="form-hint">One budget per category. Alerts use the thresholds configured in Settings.</p><button className="primary-button submit-button" type="submit">Save budget</button></form>}
      {modal === 'goal' && <form className="modal" onSubmit={saveGoal}><div className="modal-header"><div><p>SAVINGS PLAN</p><h2>{editingGoal ? 'Edit goal' : 'Create goal'}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><label>Goal name<input name="name" defaultValue={editingGoal?.name} placeholder="e.g. Emergency fund" required /></label><label>Target amount (₹)<input name="target" type="number" min="0.01" step="0.01" defaultValue={editingGoal ? editingGoal.targetPaise / 100 : ''} required /></label><label>Already saved (₹)<input name="saved" type="number" min="0" step="0.01" defaultValue={editingGoal ? editingGoal.savedPaise / 100 : 0} /></label><label>Target date<input name="date" type="date" defaultValue={editingGoal?.targetDate} /></label><label>Monthly contribution target (₹)<input name="monthly" type="number" min="0" step="0.01" defaultValue={editingGoal ? editingGoal.monthlyPaise / 100 : ''} /></label><button className="primary-button submit-button" type="submit">Save goal</button></form>}
      {modal === 'contribution' && contributionGoal && <form className="modal" onSubmit={addContribution}><div className="modal-header"><div><p>GOAL CONTRIBUTION</p><h2>{contributionGoal.name}</h2></div><button type="button" onClick={() => setModal(null)}><X size={19} /></button></div><p className="form-hint">Saved so far: {money(contributionGoal.savedPaise)} of {money(contributionGoal.targetPaise)}</p><label>Contribution amount (₹)<input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required /></label><button className="primary-button submit-button" type="submit">Record contribution</button></form>}
    </div>}
    <input id="hidden-import" type="file" accept=".csv,text/csv" onChange={handleCSVFromInput} hidden /><input id="hidden-restore" type="file" accept=".json,application/json" onChange={handleBackupFromInput} hidden />
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>
}

function PeriodSelect({ period, setPeriod }: { period: Period; setPeriod: (period: Period) => void }) {
  return <div className="period-select"><select value={period} onChange={(event) => setPeriod(event.target.value as Period)} aria-label="Chart period">{(['7 days', '30 days', '3 months', '6 months', '1 year'] as Period[]).map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>
}

function advanceDate(date: Date, frequency: Frequency) {
  if (frequency === 'daily') date.setDate(date.getDate() + 1)
  if (frequency === 'weekly') date.setDate(date.getDate() + 7)
  if (frequency === 'monthly') date.setMonth(date.getMonth() + 1)
  if (frequency === 'yearly') date.setFullYear(date.getFullYear() + 1)
}

export default App