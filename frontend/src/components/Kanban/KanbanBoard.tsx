import { useEffect, useState } from 'react'
import { DebtCard } from './DebtCard'
import type { DebtCardVariant } from './DebtCard'
import { debtsApi, type DebtListItem } from '../../api/client'

const STAGE_ORDER = ['Просрочка', 'Претензия', 'Суд', 'Исполнение']
const STAGE_COLORS: Record<string, string> = {
  Просрочка: '#378ADD',
  Претензия: '#EF9F27',
  Суд: '#E24B4A',
  Исполнение: '#639922',
}

function formatAmount(b: number | string): string {
  const n = typeof b === 'string' ? parseFloat(b) : b
  return isNaN(n) ? '0' : new Intl.NumberFormat('ru-RU').format(n) + ' ₽'
}

function debtToCard(d: DebtListItem): {
  name: string
  contract: string
  amount: string
  tag?: string
  tagVariant?: 'red' | 'yellow' | 'green'
  lawyer?: string
  variant: DebtCardVariant
  debtId: string
} {
  const due = d.due_date ? new Date(d.due_date) : null
  const daysLeft = due ? Math.ceil((due.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null
  let tag: string | undefined
  let tagVariant: 'red' | 'yellow' | 'green' = 'green'
  if (daysLeft != null) {
    if (daysLeft <= 1) {
      tag = daysLeft <= 0 ? 'СИД истёк!' : 'СИД через 1 дн!'
      tagVariant = 'red'
    } else if (daysLeft <= 30) {
      tag = `через ${daysLeft} дн`
      tagVariant = 'yellow'
    } else {
      tag = `${daysLeft} дн`
      tagVariant = 'green'
    }
  }
  const variant: DebtCardVariant = tagVariant === 'red' ? 'urgent' : tagVariant === 'yellow' ? 'warn' : 'ok'
  return {
    name: d.contragent_name,
    contract: d.contract_number,
    amount: formatAmount(d.balance),
    tag,
    tagVariant,
    lawyer: undefined,
    variant,
    debtId: String(d.id),
  }
}

export function KanbanBoard() {
  const [debts, setDebts] = useState<DebtListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    debtsApi
      .list({ is_active: true })
      .then((r) => setDebts(r.data))
      .catch(() => setDebts([]))
      .finally(() => setLoading(false))
  }, [])

  const byStage: Record<string, DebtListItem[]> = {}
  for (const s of STAGE_ORDER) byStage[s] = []
  for (const d of debts) {
    const stage = d.stage_name || 'Просрочка'
    if (STAGE_ORDER.includes(stage)) byStage[stage].push(d)
    else byStage['Просрочка'].push(d)
  }

  if (loading) {
    return (
      <div className="p-6 text-[#666]">Загрузка…</div>
    )
  }

  return (
    <div className="p-6 overflow-auto">
      <div className="flex mb-5">
        <select className="w-40 py-2 px-2.5 border border-black/20 rounded-lg text-[13px] bg-white font-[inherit] outline-none">
          <option>Все юристы</option>
        </select>
        <button type="button" className="ml-auto inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg text-[13px] border border-primary bg-primary text-white hover:bg-primary-hover transition-all font-[inherit]">
          + Добавить долг
        </button>
      </div>
      <div className="grid grid-cols-4 gap-4 items-start">
        {STAGE_ORDER.map((title) => (
          <div key={title} className="bg-card-bg rounded-xl p-3">
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-sidebar-border">
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: STAGE_COLORS[title] ?? '#888' }}
                />
                <span className="text-[13px] font-medium">{title}</span>
              </div>
              <span className="bg-white border border-sidebar-border rounded-full text-[11px] px-1.5 py-0.5 text-[#666]">
                {byStage[title].length}
              </span>
            </div>
            {byStage[title].map((d) => (
              <DebtCard key={d.id} {...debtToCard(d)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
