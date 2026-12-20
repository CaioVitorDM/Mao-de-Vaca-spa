import { useEffect, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { type Asset, type Contribution, money } from '../../domain/finance'
import { Icon } from '../../shared/ui/Icon'
import { control } from '../../shared/ui/styles'

type Props = {
  assets: Asset[]
  contributions: Contribution[]
  totalInvested: number
  hidden: boolean
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-')
  return day ? `${day}/${month}/${year}` : `${month}/${year}`
}

function InvestmentReport({ assets, contributions, totalInvested }: Props) {
  const classes = new Map<string, number>()
  const months = new Map<string, number>()
  const assetsById = new Map(assets.map((asset) => [asset.id, asset]))

  for (const asset of assets) {
    classes.set(asset.type, (classes.get(asset.type) ?? 0) + asset.invested)
  }
  for (const contribution of contributions) {
    const month = contribution.date.slice(0, 7)
    months.set(month, (months.get(month) ?? 0) + contribution.amount)
  }

  return (
    <div id="investment-print-report">
      <header className="report-header">
        <div className="report-brand">Mão de Vaca</div>
        <h1>Relatório de investimentos</h1>
        <p>Emitido em {new Date().toLocaleDateString('pt-BR')}</p>
      </header>
      <section className="report-summary">
        <div>
          <span>Total aportado</span>
          <strong>{money(totalInvested)}</strong>
        </div>
        <div>
          <span>Ativos na carteira</span>
          <strong>{assets.length}</strong>
        </div>
        <div>
          <span>Aportes registrados</span>
          <strong>{contributions.length}</strong>
        </div>
      </section>
      <section>
        <h2>Distribuição por classe</h2>
        {classes.size ? (
          <table>
            <thead>
              <tr>
                <th>Classe</th>
                <th>Valor aportado</th>
                <th>Participação</th>
              </tr>
            </thead>
            <tbody>
              {[...classes.entries()]
                .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
                .map(([type, value]) => (
                  <tr key={type}>
                    <td>{type}</td>
                    <td>{money(value)}</td>
                    <td>
                      {(totalInvested ? (value / totalInvested) * 100 : 0).toLocaleString('pt-BR', {
                        maximumFractionDigits: 1,
                      })}
                      %
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhum ativo cadastrado.</p>
        )}
      </section>
      <section>
        <h2>Carteira de ativos</h2>
        {assets.length ? (
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>Classe</th>
                <th>Total aportado</th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td>{asset.ticker}</td>
                  <td>{asset.name}</td>
                  <td>{asset.type}</td>
                  <td>{money(asset.invested)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhum ativo cadastrado.</p>
        )}
      </section>
      <section>
        <h2>Aportes mensais</h2>
        {months.size ? (
          <table>
            <thead>
              <tr>
                <th>Mês</th>
                <th>Total aportado no mês</th>
              </tr>
            </thead>
            <tbody>
              {[...months.entries()]
                .sort(([a], [b]) => b.localeCompare(a))
                .map(([month, value]) => (
                  <tr key={month}>
                    <td>{formatDate(month)}</td>
                    <td>{money(value)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhum aporte registrado.</p>
        )}
      </section>
      <section>
        <h2>Histórico de aportes</h2>
        {contributions.length ? (
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Ativo</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {[...contributions]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((contribution) => (
                  <tr key={contribution.id}>
                    <td>{formatDate(contribution.date)}</td>
                    <td>{assetsById.get(contribution.assetId)?.ticker ?? 'Ativo removido'}</td>
                    <td>{money(contribution.amount)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhum aporte registrado.</p>
        )}
      </section>
      <footer>
        Valores aportados registrados no sistema, sem atualização por cotações de mercado.
      </footer>
    </div>
  )
}

export function InvestmentPdfExport(props: Props) {
  const [printing, setPrinting] = useState(false)

  useEffect(() => {
    const finish = () => setPrinting(false)
    window.addEventListener('afterprint', finish)
    return () => window.removeEventListener('afterprint', finish)
  }, [])

  function exportPdf() {
    if (props.hidden) return
    flushSync(() => setPrinting(true))
    try {
      window.print()
    } finally {
      setPrinting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className={control}
        onClick={exportPdf}
        disabled={props.hidden}
        title={
          props.hidden ? 'Exiba os valores para exportar o relatório' : 'Exportar relatório em PDF'
        }
      >
        <Icon name="download" size={18} />
        Exportar PDF
      </button>
      {printing && createPortal(<InvestmentReport {...props} />, document.body)}
    </>
  )
}
