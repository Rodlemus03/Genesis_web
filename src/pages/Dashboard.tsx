import { useEffect, useMemo, useState } from 'react'
import api from '../api/client'

// Charts
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js'
import { Pie, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

interface KPI {
  ventasDiarias: number
  ventasMensuales: number
  tamalesTop: { name: string; total: number }[]
  bebidasPorHorario: Record<string, { name: string; count: number }[]>
  picante: { picante: number; noPicante: number }
  utilidadPorLinea: { linea: string; utilidad: number }[]
  desperdicio: { itemId: string; total: number }[]
}

// Paleta (oscuro)
const COLORS = {
  primary: '#60a5fa',  // azul
  primarySoft: 'rgba(96,165,250,0.35)',
  green: '#34d399',
  greenSoft: 'rgba(52,211,153,0.35)',
  amber: '#f59e0b',
  amberSoft: 'rgba(245,158,11,0.35)',
  red: '#f87171',
  redSoft: 'rgba(248,113,113,0.35)',
  slate: '#94a3b8',
  grid: '#334155',
  text: '#cbd5e1',
}

const commonOptions = {
  responsive: true,
  plugins: {
    legend: { labels: { color: COLORS.text } },
    title: { color: COLORS.text },
    tooltip: { titleColor: '#0f172a', bodyColor: '#0f172a' },
  },
  scales: {
    x: {
      ticks: { color: COLORS.text },
      grid: { color: COLORS.grid },
    },
    y: {
      ticks: { color: COLORS.text },
      grid: { color: COLORS.grid },
      beginAtZero: true as const,
    },
  },
}

export default function Dashboard() {
  const [data, setData] = useState<KPI | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/v1/dashboard/kpis')
        setData(data)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  // ─────────── Siempre calcular los useMemo ───────────
  const piePicante = useMemo(() => {
    const p = data?.picante ?? { picante: 0, noPicante: 0 }
    return {
      labels: ['Picante', 'No picante'],
      datasets: [
        {
          label: 'Proporción (%)',
          data: [p.picante, p.noPicante],
          backgroundColor: [COLORS.redSoft, COLORS.slate],
          borderColor: [COLORS.red, COLORS.slate],
          borderWidth: 2,
        },
      ],
    }
  }, [data])

  const barTamalesTop = useMemo(() => {
    const list = data?.tamalesTop ?? []
    return {
      labels: list.map((t) => t.name),
      datasets: [
        {
          label: 'Unidades',
          data: list.map((t) => t.total),
          backgroundColor: COLORS.primarySoft,
          borderColor: COLORS.primary,
          borderWidth: 2,
        },
      ],
    }
  }, [data])

  const barUtilidad = useMemo(() => {
    const list = data?.utilidadPorLinea ?? []
    // Dar color por línea
    const colorByLine: Record<string, { b: string; s: string }> = {
      tamal: { b: COLORS.green, s: COLORS.greenSoft },
      bebida: { b: COLORS.amber, s: COLORS.amberSoft },
      combo: { b: COLORS.primary, s: COLORS.primarySoft },
    }
    const bg = list.map(u => (colorByLine[u.linea]?.s) ?? COLORS.slate)
    const bd = list.map(u => (colorByLine[u.linea]?.b) ?? COLORS.slate)

    return {
      labels: list.map((u) => u.linea.toUpperCase()),
      datasets: [
        {
          label: 'Utilidad (Q)',
          data: list.map((u) => u.utilidad),
          backgroundColor: bg,
          borderColor: bd,
          borderWidth: 2,
        },
      ],
    }
  }, [data])

  const stackedBebidas = useMemo(() => {
    const byH = data?.bebidasPorHorario ?? {}
    const horarios: Array<'Mañana' | 'Tarde' | 'Noche'> = ['Mañana', 'Tarde', 'Noche']
    const nombres = new Set<string>()
    horarios.forEach((h) => (byH[h] ?? []).slice(0, 3).forEach((x) => nombres.add(x.name)))
    const labels = Array.from(nombres)

    const colorSerie = {
      Mañana: { b: COLORS.green, s: COLORS.greenSoft },
      Tarde: { b: COLORS.amber, s: COLORS.amberSoft },
      Noche: { b: COLORS.primary, s: COLORS.primarySoft },
    } as const

    const datasets = horarios.map((h) => {
      const serie = labels.map((name) => {
        const match = (byH[h] ?? []).find((x) => x.name === name)
        return match ? match.count : 0
      })
      return {
        label: h,
        data: serie,
        stack: 'horario' as const,
        backgroundColor: colorSerie[h].s,
        borderColor: colorSerie[h].b,
        borderWidth: 2,
      }
    })
    return { labels, datasets }
  }, [data])

  if (loading) return <div className="badge">Cargando...</div>
  if (!data) return <div className="badge">Sin datos</div>

  return (
    <div className="card">
      <h2>Dashboard</h2>

      <div className="row" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div className="card"><b>Ventas hoy:</b> Q {data.ventasDiarias.toFixed(2)}</div>
        <div className="card"><b>Ventas mes:</b> Q {data.ventasMensuales.toFixed(2)}</div>
      </div>

      <hr />

      <div className="grid" style={{ gridTemplateColumns: 'repeat(12,1fr)', gap: 12 }}>
        <div className="card" style={{ gridColumn: 'span 4' }}>
          <h4>Proporción picante</h4>
          <Pie
            data={piePicante}
            options={{
              responsive: true,
              plugins: { legend: { labels: { color: COLORS.text } } },
            }}
          />
        </div>

        <div className="card" style={{ gridColumn: 'span 8' }}>
          <h4>Tamales más vendidos</h4>
          <Bar data={barTamalesTop} options={{ ...commonOptions, plugins: { ...commonOptions.plugins, legend: { display: false } } }} />
        </div>

        <div className="card" style={{ gridColumn: 'span 7' }}>
          <h4>Preferencias de bebida por horario</h4>
          <Bar
            data={stackedBebidas}
            options={{
              ...commonOptions,
              scales: { x: { ...commonOptions.scales.x, stacked: true }, y: { ...commonOptions.scales.y, stacked: true } },
              plugins: { ...commonOptions.plugins, legend: { position: 'bottom', labels: { color: COLORS.text } } },
            }}
          />
        </div>

        <div className="card" style={{ gridColumn: 'span 5' }}>
          <h4>Utilidad por línea</h4>
          <Bar data={barUtilidad} options={{ ...commonOptions, plugins: { ...commonOptions.plugins, legend: { display: false } } }} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h4>Desperdicio (materias primas)</h4>
        {data.desperdicio.length === 0 && <div className="badge">Sin registros</div>}
        {data.desperdicio.length > 0 && (
          <ul>
            {data.desperdicio.map((d) => (
              <li key={d.itemId}>Item {d.itemId.slice(0, 8)}… — {d.total} und</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
