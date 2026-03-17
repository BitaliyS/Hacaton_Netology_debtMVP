import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler, Legend, Tooltip, ArcElement } from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler, Legend, Tooltip, ArcElement)

const agingData = {
  labels: ['0–30 дней', '31–90 дней', '90+ дней'],
  datasets: [
    {
      data: [55.4, 45.2, 42.2],
      backgroundColor: ['#639922', '#EF9F27', '#E24B4A'],
      borderRadius: 4,
      borderSkipped: false,
    },
  ],
}

const agingOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 11 } } },
    y: {
      grid: { color: 'rgba(128,128,128,0.1)' },
      ticks: { callback: (v: unknown) => v + ' млн', font: { size: 10 } },
    },
  },
}

const trendData = {
  labels: ['Окт', 'Ноя', 'Дек', 'Янв', 'Фев', 'Мар'],
  datasets: [
    {
      label: 'Возникло',
      data: [28, 32, 41, 38, 35, 42],
      borderColor: '#E24B4A',
      backgroundColor: 'rgba(226,75,74,0.08)',
      tension: 0.3,
      fill: true,
      pointRadius: 3,
    },
    {
      label: 'Погашено',
      data: [18, 22, 19, 24, 20, 18],
      borderColor: '#639922',
      backgroundColor: 'rgba(99,153,34,0.08)',
      tension: 0.3,
      fill: true,
      pointRadius: 3,
    },
  ],
}

const trendOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 11 } } },
    y: {
      grid: { color: 'rgba(128,128,128,0.1)' },
      ticks: { callback: (v: unknown) => v + ' млн', font: { size: 10 } },
    },
  },
}

const funnelRows = [
  { label: 'Просрочка', width: 100, count: '18 дел', sum: '42,2 млн', color: '#378ADD' },
  { label: 'Претензия', width: 72, count: '13 дел', sum: '28,4 млн', color: '#EF9F27' },
  { label: 'Суд', width: 50, count: '9 дел', sum: '11,8 млн', color: '#E24B4A' },
  { label: 'Исполнение', width: 39, count: '7 дел', sum: '5,0 млн', color: '#639922' },
]

export function DashboardCharts() {
  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="bg-white border border-sidebar-border rounded-xl p-5">
        <div className="text-[13px] font-medium mb-1">Распределение ДЗ по срокам</div>
        <div className="text-[11px] text-[#aaa] mb-4">Сумма долгов по корзинам просрочки</div>
        <div className="h-[200px] relative">
          <Bar data={agingData} options={agingOptions} />
        </div>
      </div>
      <div className="bg-white border border-sidebar-border rounded-xl p-5">
        <div className="text-[13px] font-medium mb-1">Воронка ПСР</div>
        <div className="text-[11px] text-[#aaa] mb-4">Долги по этапам взыскания</div>
        <div className="space-y-2">
          {funnelRows.map((row) => (
            <div key={row.label} className="flex items-center gap-2.5">
              <div className="text-[11px] text-[#666] w-20 flex-shrink-0">{row.label}</div>
              <div className="flex-1 h-7 bg-card-bg rounded overflow-hidden">
                <div
                  className="h-full rounded flex items-center pl-2 text-[11px] font-medium text-white"
                  style={{ width: `${row.width}%`, backgroundColor: row.color }}
                >
                  {row.count}
                </div>
              </div>
              <span className="text-[11px] text-[#666] w-[70px] text-right">{row.sum}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white border border-sidebar-border rounded-xl p-5 col-span-2">
        <div className="text-[13px] font-medium mb-1">Динамика ДЗ по месяцам</div>
        <div className="text-[11px] text-[#aaa] mb-4">Возникновение vs погашение, млн ₽</div>
        <div className="h-[160px] relative">
          <Line data={trendData} options={trendOptions} />
        </div>
      </div>
    </div>
  )
}
