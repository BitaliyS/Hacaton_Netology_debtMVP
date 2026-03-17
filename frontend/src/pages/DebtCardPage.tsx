import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { MoveStageModal } from '../components/DebtCard/MoveStageModal'
import { debtsApi, documentsApi, workflowApi, type DebtDetail } from '../api/client'

const STAGES = ['Просрочка', 'Претензия', 'Суд', 'Исполнение']

function formatNum(s: string | number): string {
  const n = typeof s === 'string' ? parseFloat(s) : s
  return isNaN(n) ? '0' : new Intl.NumberFormat('ru-RU').format(n) + ' ₽'
}

function formatDate(s: string | null): string {
  if (!s) return '—'
  return new Date(s).toLocaleDateString('ru-RU')
}

export function DebtCardPage() {
  const { debtId } = useParams<{ debtId: string }>()
  const navigate = useNavigate()
  const [data, setData] = useState<DebtDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [moveModalOpen, setMoveModalOpen] = useState(false)
  const [prob, setProb] = useState<'high' | 'mid' | 'low'>('high')
  const [choeResult, setChoeResult] = useState<{ choe_value: string; recommended_action: string } | null>(null)
  const [docLoading, setDocLoading] = useState(false)
  const [suspendLoading, setSuspendLoading] = useState(false)

  const id = debtId ? parseInt(debtId, 10) : NaN
  const fetchDebt = useCallback(() => {
    if (!id || isNaN(id)) return
    setLoading(true)
    setError(null)
    debtsApi
      .get(id)
      .then((r) => setData(r.data))
      .catch(() => setError('Долг не найден'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    fetchDebt()
  }, [fetchDebt])

  const handleMoveConfirm = async (stage: string, comment: string) => {
    if (!id || !comment.trim()) return
    try {
      await workflowApi.moveStage(id, stage, comment)
      setMoveModalOpen(false)
      fetchDebt()
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка')
    }
  }

  const handleGenerateDoc = async () => {
    if (!id) return
    setDocLoading(true)
    try {
      const { data: res } = await documentsApi.generate(id, 'claim')
      await documentsApi.download(res.document_id, `pretenziya_${id}.docx`)
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка генерации')
    } finally {
      setDocLoading(false)
    }
  }

  const handleChoe = async () => {
    if (!id || !data) return
    const p = prob === 'high' ? 0.8 : prob === 'mid' ? 0.5 : 0.2
    try {
      const { data: res } = await debtsApi.choe(id, {
        p_coefficient: p,
        duty_cost: 58821,
        lawyer_hours: 8,
      })
      setChoeResult({ choe_value: res.choe_value, recommended_action: res.recommended_action })
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка расчёта')
    }
  }

  const handleSuspend = async () => {
    if (!id || !confirm('Остановить работу по долгу?')) return
    setSuspendLoading(true)
    try {
      await workflowApi.suspend(id)
      fetchDebt()
      navigate('/kanban')
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      alert(Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка')
    } finally {
      setSuspendLoading(false)
    }
  }

  if (loading) return <div className="p-6 text-[#666]">Загрузка…</div>
  if (error || !data) {
    return (
      <div className="p-6">
        <p className="text-[#666]">{error ?? 'Долг не найден.'}</p>
        <Link to="/kanban" className="text-primary mt-2 inline-block">← К канбану</Link>
      </div>
    )
  }

  const currentStageIndex = Math.max(0, STAGES.indexOf(data.stage_name || 'Просрочка'))

  return (
    <div className="p-6 overflow-auto">
      <div className="flex items-center gap-3 mb-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg text-[13px] border border-black/20 bg-white hover:bg-card-bg font-[inherit]"
        >
          ← Назад
        </button>
        <div className="text-base font-medium">{data.contragent_name}</div>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary-tint text-primary">
          {data.stage_name || 'Просрочка'}
        </span>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={handleGenerateDoc}
            disabled={docLoading}
            className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg text-[13px] border border-black/20 bg-white hover:bg-card-bg font-[inherit] disabled:opacity-60"
          >
            {docLoading ? '…' : '📄'} Сформировать претензию
          </button>
          <button
            type="button"
            onClick={() => setMoveModalOpen(true)}
            className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg text-[13px] border border-primary bg-primary text-white hover:bg-primary-hover font-[inherit]"
          >
            Перевести этап →
          </button>
        </div>
      </div>

      <div className="flex mb-6">
        {STAGES.map((stage, i) => (
          <div
            key={stage}
            className={`flex-1 text-center py-2 text-xs font-medium ${i === currentStageIndex ? 'bg-primary-tint text-primary' : 'bg-card-bg text-[#aaa]'} ${i > 0 ? 'border-l border-sidebar-border' : ''} ${i === 0 ? 'rounded-l-md' : ''} ${i === STAGES.length - 1 ? 'rounded-r-md' : ''}`}
          >
            {stage}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-5">
        <div>
          <div className="bg-white border border-sidebar-border rounded-xl p-5 mb-4">
            <div className="text-[13px] font-medium mb-3.5 pb-2.5 border-b border-black/08">Реквизиты должника</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-[#aaa]">Наименование</div>
                <div className="text-[13px] font-medium">{data.contragent_name}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#aaa]">ИНН / КПП</div>
                <div className="text-[13px] font-medium">{data.contragent_inn} {data.contragent_kpp ? `/ ${data.contragent_kpp}` : ''}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#aaa]">Статус ЕГРЮЛ</div>
                <div className="text-[13px] font-medium text-success">{data.contragent_status_egrul ? `✓ ${data.contragent_status_egrul}` : '—'}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#aaa]">Договор</div>
                <div className="text-[13px] font-medium">{data.contract_number}</div>
              </div>
              <div className="col-span-2">
                <div className="text-[11px] text-[#aaa]">Адрес</div>
                <div className="text-[13px] font-medium">{data.contragent_address || '—'}</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-sidebar-border rounded-xl p-5 mb-4">
            <div className="text-[13px] font-medium mb-3.5 pb-2.5 border-b border-black/08">Финансовые данные</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-[#aaa]">Основной долг</div>
                <div className="text-[13px] font-medium text-primary">{formatNum(data.balance)}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#aaa]">Срок / СИД</div>
                <div className="text-[13px] font-medium text-danger-dark">{formatDate(data.due_date)}</div>
              </div>
            </div>
          </div>
          <div className="bg-white border border-sidebar-border rounded-xl p-5">
            <div className="text-[13px] font-medium mb-3.5 pb-2.5 border-b border-black/08">История действий</div>
            <div className="flex gap-3 pb-4">
              <div className="w-[22px] h-[22px] rounded-full bg-primary-tint border-2 border-primary flex items-center justify-center text-[9px] text-primary flex-shrink-0 mt-0.5">+</div>
              <div>
                <div className="text-[13px] font-medium">Долг в реестре</div>
                <div className="text-[11px] text-[#aaa] mt-0.5">Данные из API</div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="bg-white border border-sidebar-border rounded-xl p-5">
            <div className="text-[13px] font-medium mb-3 pb-2.5 border-b border-black/08">Расчёт ЧОЭ</div>
            <div className="text-xs text-[#666] mb-2">Вероятность взыскания:</div>
            {(['high', 'mid', 'low'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setProb(level)}
                className={`w-full text-left py-2.5 px-3 border rounded-lg mb-1.5 font-[inherit] transition-all ${
                  prob === level
                    ? level === 'high'
                      ? 'bg-[#EAF3DE] border-success-light'
                      : level === 'mid'
                        ? 'bg-[#FAEEDA] border-warning'
                        : 'bg-[#FCEBEB] border-danger'
                    : 'bg-card-bg border-black/15'
                }`}
              >
                <div className="text-xs font-medium">
                  {level === 'high' ? 'Высокая (P = 0.8)' : level === 'mid' ? 'Средняя (P = 0.5)' : 'Низкая (P = 0.2)'}
                </div>
                <div className="text-[11px] text-[#888] mt-0.5">
                  {level === 'high' ? 'Сильная база' : level === 'mid' ? 'Есть документы' : 'Слабая документация'}
                </div>
              </button>
            ))}
            <button
              type="button"
              onClick={handleChoe}
              className="w-full py-2 px-3 rounded-lg text-[13px] border border-primary bg-primary text-white font-[inherit] mt-2"
            >
              Рассчитать ЧОЭ
            </button>
            {choeResult && (
              <div className={`rounded-lg p-3.5 mt-3 text-center ${choeResult.recommended_action === 'proceed' ? 'bg-[#EAF3DE] border border-[#97C459]' : 'bg-[#FCEBEB] border border-danger'}`}>
                <div className="text-[11px] font-medium mb-1">ЧОЭ</div>
                <div className={`text-2xl font-medium ${choeResult.recommended_action === 'proceed' ? 'text-success' : 'text-danger-dark'}`}>
                  {parseFloat(choeResult.choe_value) >= 0 ? '+' : ''} {formatNum(choeResult.choe_value)}
                </div>
                <div className={`text-xs mt-1.5 ${choeResult.recommended_action === 'proceed' ? 'text-success' : 'text-danger-dark'}`}>
                  {choeResult.recommended_action === 'proceed' ? '✓ Взыскание целесообразно' : '✕ Взыскание нецелесообразно'}
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2 mt-3.5">
              <button
                type="button"
                onClick={() => setMoveModalOpen(true)}
                className="w-full justify-center py-2 px-3 rounded-lg text-[13px] border border-success bg-success text-white font-[inherit]"
              >
                ✓ Продолжить взыскание
              </button>
              <button
                type="button"
                onClick={handleSuspend}
                disabled={suspendLoading}
                className="w-full justify-center py-2 px-3 rounded-lg text-[13px] border border-danger bg-danger text-white font-[inherit] disabled:opacity-60"
              >
                {suspendLoading ? '…' : '✕'} Остановить / Списать
              </button>
            </div>
          </div>
        </div>
      </div>

      <MoveStageModal
        open={moveModalOpen}
        onClose={() => setMoveModalOpen(false)}
        onConfirm={handleMoveConfirm}
      />
    </div>
  )
}
