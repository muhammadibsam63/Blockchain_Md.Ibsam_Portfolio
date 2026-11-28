/** Honest service descriptions — no fabricated clients, metrics or guarantees. */
export const seedServices = [
  {
    id: 'smart-contract-development',
    index: '01',
    title: 'Smart Contract Development',
    summary:
      'Solidity contracts for tokens, marketplaces and on-chain logic, written with attention to state, access control and testability.',
    detail: 'ERC20 / ERC721, ownership and role patterns, Foundry tests against a local Anvil chain.',
    icon: 'FileCode2',
  },
  {
    id: 'web3-frontend',
    index: '02',
    title: 'Web3 Frontend Development',
    summary:
      'React interfaces that read on-chain state and submit transactions with clear, honest feedback at every step.',
    detail: 'Ethers.js providers, contract reads and writes, transaction status and error handling.',
    icon: 'Blocks',
  },
  {
    id: 'wallet-integration',
    index: '03',
    title: 'Wallet Integration',
    summary:
      'Wallet connection flows including account detection, network handling and signed-message authentication.',
    detail: 'MetaMask detection, account and chain events, EIP-191 / EIP-712 signing flows.',
    icon: 'Wallet',
  },
  {
    id: 'blockchain-ui',
    index: '04',
    title: 'Blockchain UI Development',
    summary:
      'Explorer, marketplace and dashboard interfaces that make dense chain data readable.',
    detail: 'Address formatting, transaction tables, block and token views, empty and error states.',
    icon: 'LayoutDashboard',
  },
  {
    id: 'react-applications',
    index: '05',
    title: 'React Web Applications',
    summary:
      'Component-driven single-page applications with routing, state management and clean data layers.',
    detail: 'React, Vite, context and hooks, persistent local storage where appropriate.',
    icon: 'Component',
  },
  {
    id: 'responsive-websites',
    index: '06',
    title: 'Responsive Website Development',
    summary:
      'Websites engineered for large screens and small ones alike, without clipped type or horizontal overflow.',
    detail: 'Semantic HTML, modern CSS layout, accessible navigation and touch targets.',
    icon: 'MonitorSmartphone',
  },
  {
    id: 'api-integration',
    index: '07',
    title: 'API Integration',
    summary:
      'Connecting interfaces to REST services with predictable loading, empty and failure states.',
    detail: 'Fetch patterns, request normalisation, error surfaces and retry behaviour.',
    icon: 'Cable',
  },
  {
    id: 'ui-engineering',
    index: '08',
    title: 'Modern UI Engineering',
    summary:
      'Motion, 3D and interaction work built to stay fast and accessible rather than decorative.',
    detail: 'GSAP choreography, reduced-motion variants, WebGL with a working CSS fallback.',
    icon: 'Sparkles',
  },
]

export default seedServices
