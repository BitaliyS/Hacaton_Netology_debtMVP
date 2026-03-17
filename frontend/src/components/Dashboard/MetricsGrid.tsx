export function MetricsGrid() {
  const metrics = [
    { label: 'Общий объём ДЗ', value: '142,8 млн ₽', valueClass: 'text-primary' },
    { label: 'Просроченная ДЗ', value: '87,4 млн ₽', valueClass: 'text-danger-dark' },
    { label: 'Взыскано за год', value: '23,1 млн ₽', valueClass: 'text-success' },
    { label: 'Дел в работе', value: '47', valueClass: '' },
  ]
  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      {metrics.map((m) => (
        <div key={m.label} className="bg-card-bg rounded-lg p-4">
          <div className="text-xs text-[#666] mb-1.5">{m.label}</div>
          <div className={`text-[22px] font-medium ${m.valueClass}`}>{m.value}</div>
        </div>
      ))}
    </div>
  )
}
