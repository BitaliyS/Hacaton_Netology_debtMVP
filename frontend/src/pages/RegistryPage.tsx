import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { debtsApi, type DebtListItem } from '../api/client'

function formatAmount(b: number | string): string {
  const n = typeof b === 'string' ? parseFloat(b) : b
  return isNaN(n) ? '0' : new Intl.NumberFormat('ru-RU').format(n)
}

function formatDue(d: string | null): string {
  if (!d) return '—'
  const date = new Date(d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  const days = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  if (days < 0) return `${Math.abs(days)} дн просрочки`
  return `${days} дн`
}

export function RegistryPage() {
  const [rows, setRows] = useState<DebtListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    debtsApi
      .list({ is_active: true })
      .then((r) => setRows(r.data))
      .catch(() => setRows([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-6 text-[#666]">Загрузка…</div>

  return (
    <div className="p-6 overflow-auto">
      <div className="bg-white border border-sidebar-border rounded-xl overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-[11px] text-[#aaa] text-left py-2 px-3 border-b border-sidebar-border font-medium">
                Должник
              </th>
              <th className="text-[11px] text-[#aaa] text-left py-2 px-3 border-b border-sidebar-border font-medium">
                Договор
              </th>
              <th className="text-[11px] text-[#aaa] text-left py-2 px-3 border-b border-sidebar-border font-medium">
                Долг, ₽
              </th>
              <th className="text-[11px] text-[#aaa] text-left py-2 px-3 border-b border-sidebar-border font-medium">
                Просрочка
              </th>
              <th className="text-[11px] text-[#aaa] text-left py-2 px-3 border-b border-sidebar-border font-medium">
                Статус
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-[#f9f9f7]">
                <td className="py-2.5 px-3 text-[13px] border-b border-black/07">
                  <Link to={`/debt/${r.id}`} className="block">
                    <div className="font-medium">{r.contragent_name}</div>
                    <div className="text-[11px] text-[#aaa]">ИНН {r.contragent_inn}</div>
                  </Link>
                </td>
                <td className="py-2.5 px-3 text-[13px] border-b border-black/07">{r.contract_number}</td>
                <td className="py-2.5 px-3 text-[13px] font-medium text-primary border-b border-black/07">
                  {formatAmount(r.balance)}
                </td>
                <td className="py-2.5 px-3 text-[13px] border-b border-black/07">{formatDue(r.due_date)}</td>
                <td className="py-2.5 px-3 border-b border-black/07">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-tint text-primary">
                    {r.stage_name || 'Просрочка'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
