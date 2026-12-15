import crypto from 'node:crypto'
import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { EmailLog, Notification, Transaction, User } from './models.js'
import type { TransactionShape, UserDocument } from './models.js'

const config = {
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASS,
  from: process.env.SMTP_FROM || 'Finova <no-reply@example.com>',
  baseUrl: process.env.APP_BASE_URL || 'http://localhost:5173',
}
let transport: Transporter | null = null

export const isMailConfigured = () => Boolean(config.host && config.user && config.password)

const getTransport = () => {
  if (!isMailConfigured()) throw new Error('Email is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS.')
  transport ??= nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    auth: { user: config.user, pass: config.password },
  })
  return transport
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char] ?? char)
const money = (paise: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2,
}).format(paise / 100)
const shell = (heading: string, content: string) => `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a"><div style="max-width:620px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden"><header style="padding:24px 30px;background:#4f46e5;color:white;font-size:20px;font-weight:bold">Finova</header><main style="padding:26px 30px"><h1 style="font-size:22px;margin:0 0 18px">${escapeHtml(heading)}</h1>${content}<p style="font-size:12px;color:#64748b;margin-top:28px">You received this message based on your Finova email preferences. Never reply with passwords or authentication codes.</p></main></div></body></html>`

export async function sendEmail(to: string, subject: string, html: string) {
  const result = await getTransport().sendMail({ from: config.from, to, subject, html })
  return result.messageId
}

export async function sendTrackedEmail(
  user: UserDocument,
  eventKey: string,
  subject: string,
  html: string,
) {
  try {
    await EmailLog.create({ userId: user._id, eventKey, status: 'pending' })
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false
    throw error
  }
  try {
    const messageId = await sendEmail(user.email, subject, html)
    await EmailLog.updateOne({ userId: user._id, eventKey }, { $set: { status: 'sent', messageId } })
    return true
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown email error'
    await EmailLog.updateOne({ userId: user._id, eventKey }, { $set: { status: 'failed', error: message.slice(0, 500) } })
    throw error
  }
}

export function createResetEmail(name: string, token: string) {
  const url = `${config.baseUrl}/?reset=${encodeURIComponent(token)}`
  return shell('Reset your password', `<p>Hello ${escapeHtml(name)},</p><p>We received a request to reset the password for your Finova account. This link expires in 30 minutes.</p><p><a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 18px;border-radius:8px;color:#fff;background:#4f46e5;text-decoration:none">Reset password</a></p><p>If you didn’t request a reset, you can ignore this message.</p>`)
}

const periodTransactions = async (userId: UserDocument['_id'], start: Date, end: Date) => Transaction.find({
  userId, date: { $gte: start, $lt: end },
}).lean<TransactionShape[]>()
const totals = (items: TransactionShape[]) => items.reduce((result, tx) => {
  result[tx.type] += tx.amountPaise
  return result
}, { income: 0, expense: 0 })
const timezoneParts = (date: Date, timezone: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((item) => item.type === type)?.value)
  return { year: value('year'), month: value('month'), day: value('day'), hour: value('hour'), minute: value('minute') }
}
const zonedDate = (year: number, month: number, day: number, timezone: string) => {
  const guess = new Date(Date.UTC(year, month - 1, day))
  const local = timezoneParts(guess, timezone)
  const localAsUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute)
  return new Date(guess.getTime() - (localAsUtc - guess.getTime()))
}

const recommendation = (items: TransactionShape[]) => {
  const sums = new Map<string, number>()
  items.filter((tx) => tx.type === 'expense').forEach((tx) => sums.set(tx.category, (sums.get(tx.category) ?? 0) + tx.amountPaise))
  const top = [...sums.entries()].sort((a, b) => b[1] - a[1])[0]
  if (!top) return 'No expense records were found for this period. Add records to receive personalized spending suggestions.'
  const total = items.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amountPaise, 0)
  return `${top[0]} is your largest recorded expense category at ${money(top[1])} (${total ? Math.round(top[1] / total * 100) : 0}% of period expenses). Review this category against your priorities; this is an observation, not financial advice.`
}

const sendReport = async (
  user: UserDocument,
  periodName: string,
  start: Date,
  end: Date,
  key: string,
  timezone = user.preferences.timezone || 'Asia/Kolkata',
) => {
  const items = await periodTransactions(user._id, start, end)
  const sums = totals(items)
  const rows = [
    ['Income', money(sums.income)],
    ['Expenses', money(sums.expense)],
    ['Net cash flow', money(sums.income - sums.expense)],
    ['Transactions', String(items.length)],
  ].map(([label, amount]) => `<tr><td style="padding:10px;border-bottom:1px solid #e2e8f0">${label}</td><td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:bold">${amount}</td></tr>`).join('')
  let comparison = ''
  if (periodName.toLowerCase().includes('monthly')) {
    const localStart = timezoneParts(start, timezone)
    const previousMonth = new Date(Date.UTC(localStart.year, localStart.month - 2, 1))
    const previousStart = zonedDate(previousMonth.getUTCFullYear(), previousMonth.getUTCMonth() + 1, 1, timezone)
    const previousEnd = start
    const previous = totals(await periodTransactions(user._id, previousStart, previousEnd))
    comparison = `<h2 style="font-size:16px;margin-top:24px">Previous month</h2><p>Income: ${money(previous.income)} · Expenses: ${money(previous.expense)} · Net cash flow: ${money(previous.income - previous.expense)}</p>`
  }
  const html = shell(`${periodName} report`, `<p>Hello ${escapeHtml(user.fullName)},</p><p>Here is your report using financial records saved for this period.</p><table style="width:100%;border-collapse:collapse">${rows}</table>${comparison}<h2 style="font-size:16px;margin-top:24px">Spending observation</h2><p>${escapeHtml(recommendation(items))}</p><p style="font-size:12px;color:#64748b">Savings is calculated as income minus expenses; it may differ from actual account balances.</p>`)
  return sendTrackedEmail(user, key, `Finova ${periodName} report`, html)
}

export async function sendTransactionEmails(user: UserDocument, tx: TransactionShape) {
  const prefs = user.preferences
  const created = new Date(tx.date)
  if (tx.type === 'expense' && prefs.emailEnabled && prefs.expenseEmails) {
    try {
      await sendTrackedEmail(
        user,
        `expense:${String(tx._id ?? '')}`,
        `Finova expense recorded: ${money(tx.amountPaise)}`,
        shell('Expense recorded', `<p>Hello ${escapeHtml(user.fullName)},</p><p>A new expense was recorded in Finova.</p><table style="width:100%"><tr><td>Title</td><td>${escapeHtml(tx.title)}</td></tr><tr><td>Category</td><td>${escapeHtml(tx.category)}</td></tr><tr><td>Amount</td><td><strong>${money(tx.amountPaise)}</strong></td></tr><tr><td>Date</td><td>${escapeHtml(created.toLocaleString('en-IN', { timeZone: prefs.timezone }))}</td></tr></table>`),
      )
    } catch (error) { console.error('Unable to send expense email.', error) }
  }
  if (tx.type !== 'expense') return
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const [records, budgets] = await Promise.all([
    periodTransactions(user._id, start, end),
    import('./models.js').then(({ Budget }) => Budget.find({ userId: user._id }).lean()),
  ])
  for (const budget of budgets) {
    const spent = records.filter((item) => item.type === 'expense' && (budget.category === 'Overall' || item.category === budget.category)).reduce((sum, item) => sum + item.amountPaise, 0)
    const percentage = budget.limitPaise ? spent / budget.limitPaise * 100 : 0
    const thresholds = [...new Set(prefs.budgetThresholds)].sort((a, b) => a - b).filter((value) => percentage >= value)
    for (const threshold of thresholds) {
      const eventKey = `budget:${start.toISOString().slice(0, 7)}:${String(budget._id)}:${threshold}`
      const alreadyNotified = await Notification.exists({ userId: user._id, eventKey })
      if (!alreadyNotified) {
        await Notification.create({
          userId: user._id, eventKey,
          title: `${threshold}% budget threshold reached`,
          body: `${budget.category} is at ${Math.floor(percentage)}% of its ${money(budget.limitPaise)} budget.`,
          read: false, level: threshold,
        })
      }
      if (prefs.emailEnabled && prefs.budgetAlertEmails) {
        const subject = `${threshold}% budget alert: ${budget.category}`
        const html = shell(subject, `<p>Hello ${escapeHtml(user.fullName)},</p><p>${escapeHtml(budget.category)} has reached <strong>${Math.floor(percentage)}%</strong> of its monthly budget.</p><p>Recorded spending: <strong>${money(spent)}</strong> of ${money(budget.limitPaise)}.</p>`)
        try { await sendTrackedEmail(user, eventKey, subject, html) } catch (error) { console.error('Unable to send budget alert email.', error) }
      }
    }
  }
  if (prefs.emailEnabled && prefs.recommendationEmails) {
    const priorStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const priorEnd = start
    const [current, previous] = await Promise.all([periodTransactions(user._id, start, end), periodTransactions(user._id, priorStart, priorEnd)])
    const currentCategory = current.filter((item) => item.type === 'expense').reduce((sum, item) => sum + (item.category === tx.category ? item.amountPaise : 0), 0)
    const previousCategory = previous.filter((item) => item.type === 'expense').reduce((sum, item) => sum + (item.category === tx.category ? item.amountPaise : 0), 0)
    if (previousCategory && currentCategory > previousCategory) {
      const difference = currentCategory - previousCategory
      const recommendationText = `${tx.category} spending is ${money(difference)} higher than the previous calendar month's total. Consider reviewing recent purchases before changing your budget.`
      const eventKey = `recommendation:${start.toISOString().slice(0, 7)}:${tx.category}`
      const body = shell('A spending observation', `<p>Hello ${escapeHtml(user.fullName)},</p><p>${escapeHtml(recommendationText)}</p><p>This compares recorded category totals in the current and previous calendar months. It is an observation, not financial advice.</p>`)
      try { await sendTrackedEmail(user, eventKey, 'Finova spending recommendation', body) } catch (error) { console.error('Unable to send recommendation email.', error) }
    }
  }
}

export async function deliverDueReports(now = new Date()) {
  const users = await User.find({
    'preferences.emailEnabled': true,
  })
  for (const user of users) {
    const prefs = user.preferences
    if (!prefs.emailEnabled) continue
    const timezone = prefs.timezone || 'Asia/Kolkata'
    let local
    try { local = timezoneParts(now, timezone) } catch (error) {
      console.error(`Invalid report timezone for user ${user.id}.`, error)
      continue
    }
    const { year, month, day } = local
    const currentTime = `${String(local.hour).padStart(2, '0')}:${String(local.minute).padStart(2, '0')}`
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1))
    if (prefs.dailyReport && currentTime === prefs.dailyReportTime) {
      const start = zonedDate(year, month, day, timezone)
      const end = zonedDate(nextDay.getUTCFullYear(), nextDay.getUTCMonth() + 1, nextDay.getUTCDate(), timezone)
      const key = `daily-report:${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      try { await sendReport(user, 'Daily', start, end, key) } catch (error) { console.error(`Daily report email failed for user ${user.id}.`, error) }
    }
    const dayName = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'long' }).format(now)
    if (prefs.weeklyReport && dayName === prefs.weeklyReportDay && currentTime === prefs.dailyReportTime) {
      const end = zonedDate(nextDay.getUTCFullYear(), nextDay.getUTCMonth() + 1, nextDay.getUTCDate(), timezone)
      const previousWeek = new Date(Date.UTC(nextDay.getUTCFullYear(), nextDay.getUTCMonth(), nextDay.getUTCDate() - 7))
      const start = zonedDate(previousWeek.getUTCFullYear(), previousWeek.getUTCMonth() + 1, previousWeek.getUTCDate(), timezone)
      const key = `weekly-report:${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      try { await sendReport(user, 'Weekly', start, end, key) } catch (error) { console.error(`Weekly report email failed for user ${user.id}.`, error) }
    }
    if (prefs.monthlyReport && day === prefs.monthlyReportDate && currentTime === prefs.monthlyReportTime) {
      const priorMonth = new Date(Date.UTC(year, month - 2, 1))
      const start = zonedDate(priorMonth.getUTCFullYear(), priorMonth.getUTCMonth() + 1, 1, timezone)
      const end = zonedDate(year, month, 1, timezone)
      const periodName = `Monthly ${start.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: prefs.timezone })}`
      const key = `monthly-report:${priorMonth.getUTCFullYear()}-${String(priorMonth.getUTCMonth() + 1).padStart(2, '0')}`
      try { await sendReport(user, periodName, start, end, key, timezone) } catch (error) { console.error(`Monthly report email failed for user ${user.id}.`, error) }
    }
  }
}

export async function requestPasswordReset(user: UserDocument) {
  const token = crypto.randomBytes(32).toString('base64url')
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  user.set({
    passwordResetHash: tokenHash,
    passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
  })
  await user.save()
  await sendEmail(user.email, 'Reset your Finova password', createResetEmail(user.fullName, token))
}
