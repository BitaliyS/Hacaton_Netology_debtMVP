import { useState } from 'react'

type MoveStageModalProps = {
  open: boolean
  onClose: () => void
  onConfirm: (stage: string, comment: string) => void
}

const STAGE_OPTIONS = ['Претензия', 'Суд', 'Исполнение']

export function MoveStageModal({ open, onClose, onConfirm }: MoveStageModalProps) {
  const [stage, setStage] = useState(STAGE_OPTIONS[0])
  const [comment, setComment] = useState('')

  const handleConfirm = () => {
    if (!comment.trim()) {
      alert('Введите комментарий')
      return
    }
    onConfirm(stage, comment)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-xl p-6 w-[480px] max-w-[92vw] border border-black/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-base font-medium mb-4">Перевод на следующий этап</div>
        <div className="mb-3.5">
          <label className="block text-xs text-[#666] mb-1">Новый этап</label>
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="w-full py-2 px-2.5 border border-black/20 rounded-lg text-[13px] bg-white font-[inherit] outline-none"
          >
            {STAGE_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="mb-3.5">
          <label className="block text-xs text-[#666] mb-1">Комментарий (обязателен)</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Укажите причину перехода..."
            className="w-full py-2 px-2.5 border border-black/20 rounded-lg text-[13px] font-[inherit] outline-none resize-y h-20"
          />
        </div>
        <div className="flex gap-2 justify-end mt-5">
          <button
            type="button"
            onClick={onClose}
            className="py-1.5 px-3.5 rounded-lg text-[13px] border border-black/20 bg-white hover:bg-card-bg font-[inherit]"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="py-1.5 px-3.5 rounded-lg text-[13px] border border-primary bg-primary text-white hover:bg-primary-hover font-[inherit]"
          >
            Подтвердить
          </button>
        </div>
      </div>
    </div>
  )
}
