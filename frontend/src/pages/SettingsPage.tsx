import { useState } from 'react'

export function SettingsPage() {
  const [lawyerRate, setLawyerRate] = useState(3000)
  const [hours, setHours] = useState(8)
  const [choeThreshold, setChoeThreshold] = useState(0)

  return (
    <div className="p-6 overflow-auto">
      <div className="max-w-[560px]">
        <div className="bg-white border border-sidebar-border rounded-xl p-5 mb-4">
          <div className="text-[13px] font-medium mb-3.5 pb-2.5 border-b border-black/08">
            Параметры расчёта ЧОЭ
          </div>
          <div className="mb-3.5">
            <label className="block text-xs text-[#666] mb-1">Ставка юриста (₽/час)</label>
            <input
              type="number"
              value={lawyerRate}
              onChange={(e) => setLawyerRate(Number(e.target.value))}
              className="w-full py-2 px-2.5 border border-black/20 rounded-lg text-[13px] font-[inherit] outline-none max-w-[200px]"
            />
          </div>
          <div className="mb-3.5">
            <label className="block text-xs text-[#666] mb-1">Среднее время на дело (часов)</label>
            <input
              type="number"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full py-2 px-2.5 border border-black/20 rounded-lg text-[13px] font-[inherit] outline-none max-w-[200px]"
            />
          </div>
          <div className="mb-3.5">
            <label className="block text-xs text-[#666] mb-1">Пороговое значение ЧОЭ (₽)</label>
            <input
              type="number"
              value={choeThreshold}
              onChange={(e) => setChoeThreshold(Number(e.target.value))}
              className="w-full py-2 px-2.5 border border-black/20 rounded-lg text-[13px] font-[inherit] outline-none max-w-[200px]"
            />
          </div>
          <button
            type="button"
            onClick={() => alert('Сохранено')}
            className="py-1.5 px-3.5 rounded-lg text-[13px] border border-primary bg-primary text-white hover:bg-primary-hover font-[inherit]"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  )
}
