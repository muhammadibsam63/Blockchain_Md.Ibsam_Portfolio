import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowRight, Check, Copy, Play, RotateCcw } from 'lucide-react'
import Seo from '../../components/common/Seo'
import PageHead from '../../components/layout/PageHead'
import MagneticButton from '../../components/buttons/MagneticButton'
import LabStage from '../../three/LabStage'
import { useToast } from '../../components/common/Toast'

/* ---------------------------------- units --------------------------------- */

const UNITS = [
  { label: 'Wei', decimals: 0 },
  { label: 'Kwei', decimals: 3 },
  { label: 'Mwei', decimals: 6 },
  { label: 'Gwei', decimals: 9 },
  { label: 'Szabo', decimals: 12 },
  { label: 'Finney', decimals: 15 },
  { label: 'Ether', decimals: 18 },
]

function toWei(value, decimals) {
  const clean = value.trim()
  if (!/^\d+(\.\d+)?$/.test(clean)) return null
  const [whole, fraction = ''] = clean.split('.')
  if (fraction.length > decimals) return null
  try {
    return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, '0') || '0')
  } catch {
    return null
  }
}

function fromWei(wei, decimals) {
  const negative = wei < 0n
  const abs = negative ? -wei : wei
  const padded = abs.toString().padStart(decimals + 1, '0')
  const whole = padded.slice(0, padded.length - decimals)
  const fraction = padded.slice(padded.length - decimals).replace(/0+$/, '')
  return `${negative ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`
}

function pseudoHash(seed) {
  let hash = 2166136261
  for (const character of seed) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  let state = hash >>> 0
  let hex = ''
  while (hex.length < 64) {
    state = Math.imul(state ^ (state >>> 13), 0x5bd1e995) >>> 0
    hex += state.toString(16).padStart(8, '0')
  }
  return `0x${hex.slice(0, 64)}`
}

function UnitConverter() {
  const [amount, setAmount] = useState('1')
  const [unit, setUnit] = useState('Ether')
  const decimals = UNITS.find((item) => item.label === unit)?.decimals ?? 18
  const wei = toWei(amount, decimals)

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        Ether is always stored as an integer number of wei. Choose an amount and see its exact value in
        every denomination.
      </p>
      <div className="lab-grid-2">
        <div className="field">
          <label htmlFor="unit-amount">Amount</label>
          <input
            id="unit-amount"
            className="input"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-describedby="unit-hint"
          />
        </div>
        <div className="field">
          <label htmlFor="unit-from">Unit</label>
          <select
            id="unit-from"
            className="select"
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
          >
            {UNITS.map((item) => (
              <option key={item.label} value={item.label}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p id="unit-hint" className="mono" style={{ marginTop: 10 }}>
        {wei === null
          ? 'Enter a positive decimal with no more than ' + decimals + ' decimal places.'
          : `Exact wei value: ${wei.toString()}`}
      </p>
      {wei !== null && (
        <div className="block-viz">
          {[...UNITS].reverse().map((item) => (
            <div className="block-row" key={item.label}>
              <span>{item.label}</span>
              <span>{fromWei(wei, item.decimals)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* --------------------------------- address -------------------------------- */

function AddressFormatter() {
  const [address, setAddress] = useState('')
  const { push } = useToast()
  const valid = /^0x[a-fA-F0-9]{40}$/.test(address.trim())
  const checksumWarning = valid && address.trim() !== address.trim().toLowerCase() && address !== address.trim()

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value)
      push('Copied to clipboard.', 'success')
    } catch {
      push('Clipboard access is blocked in this browser.', 'error')
    }
  }

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        Paste an address to inspect its length and common display formats. Mixed-case checksums are
        not verified in the browser — this tool formats, it does not validate ownership.
      </p>
      <div className="field">
        <label htmlFor="address-input">Address</label>
        <input
          id="address-input"
          className="input"
          placeholder="0x…"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      {address.trim() && !valid && (
        <p className="field-error" style={{ marginTop: 8 }}>
          An EVM address is 0x followed by exactly 40 hexadecimal characters.
        </p>
      )}

      {valid && (
        <div className="block-viz">
          {[
            { label: 'Short', value: `${address.slice(0, 6)}…${address.slice(-4)}` },
            { label: 'Grouped', value: address.toLowerCase().match(/.{1,4}/g)?.join(' ') },
            { label: 'Lowercase', value: address.toLowerCase() },
            { label: 'Length', value: `${address.length} characters including 0x` },
          ].map((row) => (
            <div className="block-row" key={row.label}>
              <span>{row.label}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {row.value}
                {row.label !== 'Length' && (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => copy(row.value)}
                    aria-label={`Copy ${row.label.toLowerCase()} address`}
                  >
                    <Copy size={12} aria-hidden="true" />
                  </button>
                )}
              </span>
            </div>
          ))}
          {checksumWarning && (
            <p className="mono" style={{ marginTop: 10 }}>
              INPUT CONTAINS UPPERCASE LETTERS — CHECKSUM NOT VERIFIED HERE.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/* ------------------------------- transaction ------------------------------- */

const TX_STEPS = ['Draft', 'Signed', 'Broadcast', 'Pending', 'Confirmed']

function TransactionLifecycle() {
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)

  const start = () => {
    if (running) return
    setRunning(true)
    setStep(0)
    let current = 0
    const advance = () => {
      current += 1
      setStep(current)
      if (current < TX_STEPS.length - 1) {
        window.setTimeout(advance, 950)
      } else {
        setRunning(false)
      }
    }
    window.setTimeout(advance, 850)
  }

  const reset = () => {
    setRunning(false)
    setStep(-1)
  }

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        A simulated transaction journey. No wallet is connected, nothing is signed and no network
        request is made — this is a visual explanation of the states a real transaction moves through.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--primary" onClick={start} disabled={running}>
          <Play size={13} aria-hidden="true" />
          {running ? 'Simulating…' : 'Simulate transaction'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          <RotateCcw size={13} aria-hidden="true" />
          Reset
        </button>
      </div>
      <div className="tx-steps">
        {TX_STEPS.map((label, index) => (
          <div
            key={label}
            className={`tx-step ${index < step ? 'is-done' : ''} ${index === step ? 'is-active' : ''}`}
          >
            <span>
              {String(index + 1).padStart(2, '0')} — {label}
            </span>
            {index < step && <Check size={13} aria-hidden="true" />}
            {index === step && <span>IN PROGRESS</span>}
          </div>
        ))}
      </div>
      <p className="mono" style={{ marginTop: 16 }}>
        SIMULATION — NOT A LIVE NETWORK TRANSACTION.
      </p>
    </div>
  )
}

/* ---------------------------------- block --------------------------------- */

function BlockVisualiser() {
  const [number, setNumber] = useState(18442301)
  const block = useMemo(() => {
    const seed = String(number)
    const timestamp = new Date(Date.UTC(2025, 0, 1) + number * 12000).toISOString()
    return {
      number,
      hash: pseudoHash(`block-${seed}`),
      parentHash: pseudoHash(`parent-${seed}`),
      stateRoot: pseudoHash(`state-${seed}`),
      timestamp,
      transactions: 90 + (number % 140),
      gasUsed: 9_000_000 + ((number * 7919) % 20_000_000),
      baseFee: (12 + (number % 9)).toFixed(1),
    }
  }, [number])

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        A block header, generated locally from a block number. Values are demonstrative and not read
        from any network.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
        <button type="button" className="btn btn--sm" onClick={() => setNumber((value) => value + 1)}>
          <ArrowRight size={13} aria-hidden="true" />
          Next block
        </button>
        <button
          type="button"
          className="btn btn--sm btn--ghost"
          onClick={() => setNumber(18442301)}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Reset
        </button>
      </div>
      <div className="block-viz">
        {[
          ['Block', `#${block.number.toLocaleString('en-US')}`],
          ['Hash', block.hash],
          ['Parent hash', block.parentHash],
          ['State root', block.stateRoot],
          ['Timestamp', block.timestamp],
          ['Transactions', String(block.transactions)],
          ['Gas used', block.gasUsed.toLocaleString('en-US')],
          ['Base fee', `${block.baseFee} gwei`],
        ].map(([label, value]) => (
          <div className="block-row" key={label}>
            <span>{label}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
      <p className="mono" style={{ marginTop: 14 }}>
        SIMULATED BLOCK DATA.
      </p>
    </div>
  )
}

/* ---------------------------------- token --------------------------------- */

function TokenDemo() {
  const [supply, setSupply] = useState('1000000')
  const [decimals, setDecimals] = useState('18')
  const [holders, setHolders] = useState('248')

  const supplyNumber = Number(supply)
  const decimalsNumber = Number(decimals)
  const valid = Number.isFinite(supplyNumber) && supplyNumber > 0 && decimalsNumber >= 0 && decimalsNumber <= 24

  const smallestUnit = valid
    ? (BigInt(Math.round(supplyNumber)) * 10n ** BigInt(decimalsNumber)).toString()
    : '—'

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        A fungible token keeps one integer per account. Decimals only describe how that integer is
        displayed. Change the supply and decimals to see the smallest unit.
      </p>
      <div className="lab-grid-2">
        <div className="field">
          <label htmlFor="token-supply">Total supply (tokens)</label>
          <input
            id="token-supply"
            className="input"
            inputMode="numeric"
            value={supply}
            onChange={(event) => setSupply(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="token-decimals">Decimals</label>
          <select
            id="token-decimals"
            className="select"
            value={decimals}
            onChange={(event) => setDecimals(event.target.value)}
          >
            {[0, 2, 6, 8, 9, 18].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="token-holders">Demo holders</label>
          <input
            id="token-holders"
            className="input"
            inputMode="numeric"
            value={holders}
            onChange={(event) => setHolders(event.target.value)}
          />
        </div>
        <div className="field">
          <label>Displayed balance (1 token)</label>
          <div className="lab-output" style={{ marginTop: 0 }}>
            1.{'0'.repeat(decimalsNumber || 0) || '0'}
          </div>
        </div>
      </div>
      <div className="lab-output">{valid ? `${smallestUnit} base units` : 'Enter a valid supply'}</div>
      <p className="mono" style={{ marginTop: 12 }}>
        {holders || 0} DEMO HOLDERS · SIMULATED VALUES
      </p>
      <div className="block-viz">
        {[
          ['name()', 'Human-readable token name'],
          ['symbol()', 'Ticker shown in wallets'],
          ['totalSupply()', 'Sum of every balance'],
          ['balanceOf(address)', 'Integer balance in base units'],
          ['transfer(to, amount)', 'Moves value and emits Transfer'],
          ['approve / transferFrom', 'Delegated allowance pattern'],
        ].map(([label, value]) => (
          <div className="block-row" key={label}>
            <span style={{ textTransform: 'none', letterSpacing: 0 }}>{label}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------- contracts ------------------------------- */

const CONTRACTS = {
  ERC20: {
    title: 'ERC20 — fungible token',
    summary:
      'A shared interface for interchangeable balances. Wallets and exchanges can integrate one standard instead of a bespoke contract.',
    items: [
      ['totalSupply', 'Returns the sum of all balances.'],
      ['balanceOf', 'Returns one account’s integer balance.'],
      ['transfer', 'Moves tokens from the caller.'],
      ['approve', 'Grants an allowance to another address.'],
      ['transferFrom', 'Spends an allowance.'],
      ['Transfer event', 'Emits on every successful movement.'],
    ],
  },
  ERC721: {
    title: 'ERC721 — non-fungible token',
    summary:
      'Each token has its own identifier and owner. Metadata describes the asset; approval patterns allow marketplaces to move it.',
    items: [
      ['ownerOf', 'Returns the owner of a token id.'],
      ['safeTransferFrom', 'Transfers and checks receiver support.'],
      ['tokenURI', 'Returns metadata location for a token.'],
      ['approve / setApprovalForAll', 'Marketplace delegation.'],
      ['balanceOf', 'Counts tokens held by an address.'],
      ['Transfer event', 'Emits on mint, transfer and burn.'],
    ],
  },
  'EIP-712': {
    title: 'EIP-712 — typed signing',
    summary:
      'Typed structured data gives a signer a readable request instead of an opaque hex blob, and gives the contract a deterministic digest to verify.',
    items: [
      ['Domain separator', 'Binds a signature to chain id and contract.'],
      ['Struct hash', 'Hashes typed fields in a fixed order.'],
      ['digest', 'Combines domain and struct hash.'],
      ['ecrecover', 'Recovers the signer address.'],
      ['nonce', 'Prevents replay of the same signature.'],
      ['deadline', 'Limits how long a signature is valid.'],
    ],
  },
}

function ContractExplainer() {
  const [selected, setSelected] = useState('ERC20')
  const contract = CONTRACTS[selected]

  return (
    <div>
      <div className="filter-group" role="group" aria-label="Contract standard">
        {Object.keys(CONTRACTS).map((key) => (
          <button
            key={key}
            type="button"
            className="filter-pill"
            aria-pressed={selected === key}
            onClick={() => setSelected(key)}
          >
            {key}
          </button>
        ))}
      </div>
      <h3 style={{ fontSize: '1.3rem', marginTop: 20 }}>{contract.title}</h3>
      <p className="lede" style={{ margin: '10px 0 20px', maxWidth: '66ch', fontSize: '0.94rem' }}>
        {contract.summary}
      </p>
      <div className="block-viz">
        {contract.items.map(([label, value]) => (
          <div className="block-row" key={label}>
            <span style={{ textTransform: 'none', letterSpacing: 0, color: 'var(--arctic)' }}>
              {label}
            </span>
            <span>{value}</span>
          </div>
        ))}
      </div>
      <p className="mono" style={{ marginTop: 14 }}>
        EDUCATIONAL SUMMARY — NOT AN AUDIT.
      </p>
    </div>
  )
}

/* --------------------------------- explorer ------------------------------- */

function ExplorerConcept() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const search = (event) => {
    event.preventDefault()
    const value = query.trim()
    if (!value) {
      setError('Enter an address, transaction hash or block number.')
      setResult(null)
      return
    }
    setError('')
    const isHash = /^0x[a-fA-F0-9]{64}$/.test(value)
    const isAddress = /^0x[a-fA-F0-9]{40}$/.test(value)
    const isBlock = /^\d+$/.test(value)
    const type = isHash ? 'Transaction' : isAddress ? 'Address' : isBlock ? 'Block' : 'Unknown'
    setResult({
      type,
      query: value,
      hash: isHash ? value : pseudoHash(`query-${value}`),
      block: isBlock ? value : String(18_442_301 + (value.length % 900)),
      status: type === 'Unknown' ? 'Unrecognised input' : 'Simulated record',
      note:
        type === 'Unknown'
          ? 'That value is not a 20-byte address, 32-byte hash or block number.'
          : 'A real explorer would resolve this from an indexed node. This demo generates a placeholder record locally.',
    })
  }

  return (
    <div>
      <p className="lede" style={{ marginBottom: 22, maxWidth: '68ch' }}>
        The explorer concept: accept an address, transaction hash or block number, then present a
        readable record. This demo never contacts a node.
      </p>
      <form onSubmit={search} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div className="search-field" style={{ flex: '1 1 320px' }}>
          <label className="sr-only" htmlFor="explorer-query">
            Search address, transaction or block
          </label>
          <input
            id="explorer-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="0x address / 0x hash / block number"
          />
        </div>
        <button type="submit" className="btn">
          Search
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </form>
      {error && (
        <p className="field-error" style={{ marginTop: 10 }}>
          {error}
        </p>
      )}
      {result && (
        <div className="block-viz">
          {[
            ['Type', result.type],
            ['Query', result.query],
            ['Hash', result.hash],
            ['Block', result.block],
            ['Status', result.status],
            ['Note', result.note],
          ].map(([label, value]) => (
            <div className="block-row" key={label}>
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      )}
      <p className="mono" style={{ marginTop: 14 }}>
        SIMULATION ONLY — NO RPC CALL IS MADE.
      </p>
    </div>
  )
}

/* ---------------------------------- page ---------------------------------- */

const TABS = [
  { id: 'units', label: 'ETH units', render: UnitConverter },
  { id: 'address', label: 'Address formatter', render: AddressFormatter },
  { id: 'tx', label: 'Transaction lifecycle', render: TransactionLifecycle },
  { id: 'block', label: 'Block structure', render: BlockVisualiser },
  { id: 'token', label: 'Token concept', render: TokenDemo },
  { id: 'contract', label: 'Contract explainer', render: ContractExplainer },
  { id: 'explorer', label: 'Explorer concept', render: ExplorerConcept },
]

export default function BlockchainLab() {
  const [tab, setTab] = useState('units')
  const activeIndex = TABS.findIndex((item) => item.id === tab)
  const ActivePanel = TABS[activeIndex]?.render || UnitConverter

  const onKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const next = (activeIndex + direction + TABS.length) % TABS.length
    setTab(TABS[next].id)
    document.getElementById(`lab-tab-${TABS[next].id}`)?.focus()
  }

  return (
    <div>
      <Seo
        title="Blockchain Lab"
        description="Interactive blockchain demonstrations: ETH unit conversion, address formatting, transaction lifecycle, block structure and contract concepts."
        path="/lab"
      />

      <PageHead
        eyebrow="LAB / 09"
        title="Blockchain mechanics, made visible."
        lede="Small working demonstrations of the concepts behind the projects. Every value is simulated in the browser and clearly labelled — no wallet, no node, no network request."
        meta="7 EXPERIMENTS / LOCAL ONLY"
        crumbs={[{ label: 'Blockchain Lab' }]}
      >
        <div className="chip chip--accent">
          <AlertTriangle size={11} aria-hidden="true" />
          Never enter a seed phrase
        </div>
      </PageHead>

      <section className="section section--tight">
        <div className="shell">
          <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              className="lab-panel"
              style={{ borderBottom: '1px solid var(--line)', paddingBottom: 18 }}
            >
              <div className="lab-tabs" role="tablist" aria-label="Blockchain lab experiments" onKeyDown={onKeyDown}>
                {TABS.map((item) => (
                  <button
                    key={item.id}
                    id={`lab-tab-${item.id}`}
                    type="button"
                    role="tab"
                    className="lab-tab"
                    aria-selected={tab === item.id}
                    aria-controls={`lab-panel-${item.id}`}
                    tabIndex={tab === item.id ? 0 : -1}
                    onClick={() => setTab(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div
              className="lab-panel"
              role="tabpanel"
              id={`lab-panel-${tab}`}
              aria-labelledby={`lab-tab-${tab}`}
              style={{ minHeight: 320 }}
            >
              <ActivePanel />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="split">
            <div
              className="panel"
              style={{ position: 'relative', minHeight: 340, overflow: 'hidden' }}
              aria-hidden="true"
            >
              <LabStage className="absolute inset-0" />
              <div style={{ position: 'absolute', left: 18, bottom: 16 }}>
                <span className="label">NETWORK ENVIRONMENT / NODES</span>
              </div>
            </div>
            <div>
              <span className="mono">HOW TO READ THIS</span>
              <h2 className="display display--sm" style={{ marginTop: 14 }}>
                A lab, not an explorer.
              </h2>
              <div className="prose" style={{ marginTop: 18 }}>
                <p>
                  Each experiment isolates one mechanic so it can be inspected without a wallet. The
                  goal is understanding: how value is stored as integers, why a signature needs a
                  domain, what a block header contains.
                </p>
                <p>
                  Nothing here connects to Ethereum. Any hash shown is generated locally with a
                  non-cryptographic function and must never be used for real transactions.
                </p>
              </div>
              <div style={{ marginTop: 22 }}>
                <MagneticButton to="/projects" variant="ghost">
                  See these ideas in projects
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
