/**
 * Seed project references.
 *
 * Every entry below is a REFERENCE to a project published at the URL given.
 * Ownership, technologies, GitHub URLs, dates, contract addresses and
 * architecture are intentionally omitted because they are not verified.
 * They can be supplied later through the admin dashboard.
 */
import { projectMedia } from './projectMedia'

export const PROJECT_CATEGORIES = [
  'DeFi',
  'NFT',
  'Wallets',
  'Smart Contracts',
  'Blockchain Tools',
  'Web3 Applications',
  'Other',
]

export const PROJECT_STATUSES = ['Reference', 'Practice', 'In Progress', 'Completed', 'Original Work']

const reference = (data) => ({
  status: 'Reference',
  technologies: [],
  features: [],
  architecture: '',
  reflection: '',
  gallery: [],
  githubUrl: '',
  date: '',
  ownership: 'Published reference',
  ...data,
})

export const seedProjects = [
  reference({
    id: 'uniswap-v1-clone',
    slug: 'uniswap-v1-clone',
    title: 'Uniswap V1 Clone',
    subtitle: 'Automated market maker interface',
    year: '',
    category: 'DeFi',
    summary:
      'A browser-based recreation of the Uniswap V1 automated market maker experience, built around token swapping and pooled liquidity.',
    overview:
      'This project studies the Uniswap V1 automated market maker model: a constant-product pool where ETH and an ERC20 token are exchanged directly against a smart contract instead of an order book. The published build presents the swapping interface and the pool mechanics that sit behind it.',
    liveUrl: 'https://uniswap-v1-clone-ruby.vercel.app/',
    featured: true,
    order: 1,
    accent: 'grid',
  }),
  reference({
    id: 'realchain',
    slug: 'realchain',
    title: 'RealChain',
    subtitle: 'Tokenised property platform',
    year: '',
    category: 'Web3 Applications',
    summary:
      'A real-estate style Web3 application where individual property pages present on-chain ownership and fractional investment concepts.',
    overview:
      'RealChain explores how property could be represented and exchanged on a blockchain. Each listing has its own route, pairing a property presentation with the ownership and investment mechanics that a tokenised asset would require.',
    liveUrl: 'https://real-chain-orcin.vercel.app/property/0',
    featured: true,
    order: 2,
    accent: 'arch',
  }),
  reference({
    id: 'erc20-token',
    slug: 'erc20-token',
    title: 'ERC20 Token',
    subtitle: 'Fungible token implementation',
    year: '',
    category: 'Smart Contracts',
    summary:
      'A fungible token project implementing the ERC20 standard with a browser interface for balances, transfers and supply.',
    overview:
      'An ERC20 token reference: the contract defines a name, symbol, decimals and total supply, and exposes the standard transfer, approve and allowance functions. The accompanying interface reads balances and submits transfers to the deployed contract.',
    liveUrl: 'https://erc-20-token-six.vercel.app/',
    featured: false,
    order: 3,
    accent: 'contract',
  }),
  reference({
    id: 'wallet-balance',
    slug: 'wallet-balance',
    title: 'Wallet Balance',
    subtitle: 'Address balance reader',
    year: '',
    category: 'Wallets',
    summary:
      'A lightweight wallet utility that connects to a browser wallet and reads the connected account and its balance.',
    overview:
      'Wallet Balance focuses on the first step of every Web3 application: connecting a wallet, reading the active account and displaying its balance. The project is a compact reference for provider detection, account events and formatted balance output.',
    liveUrl: 'https://wallet-balance-topaz.vercel.app/',
    featured: false,
    order: 4,
    accent: 'precision',
  }),
  reference({
    id: 'nexora-nft-marketplace',
    slug: 'nexora-nft-marketplace',
    title: 'Nexora NFT Marketplace',
    subtitle: 'Digital collectibles marketplace',
    year: '',
    category: 'NFT',
    summary:
      'An NFT marketplace concept for discovering, listing and inspecting digital collectibles.',
    overview:
      'Nexora presents a marketplace layout for NFT collectibles: a discovery surface, collection hierarchy and individual item pages. The project examines how ownership, pricing and metadata are communicated in a marketplace interface.',
    liveUrl: 'https://nexora-nft-marketplace-01.vercel.app/',
    featured: true,
    order: 5,
    accent: 'sculpture',
  }),
  reference({
    id: 'chainmint-nft-marketplace',
    slug: 'chainmint-nft-marketplace',
    title: 'ChainMint NFT Marketplace',
    subtitle: 'Mint and trade collectibles',
    year: '',
    category: 'NFT',
    summary:
      'A minting-focused NFT marketplace with individual item pages and a collectible presentation.',
    overview:
      'ChainMint centres on the minting journey: creating a token, describing its metadata and presenting it as a collectible. Item routes give each token a dedicated page with its media and trading context.',
    liveUrl: 'https://chainmint-demo.vercel.app/nft/nft-6',
    featured: false,
    order: 6,
    accent: 'sculpture',
  }),
  reference({
    id: 'yonder',
    slug: 'yonder',
    title: 'Yonder',
    subtitle: 'Web3 product interface',
    year: '',
    category: 'Web3 Applications',
    summary:
      'A Web3 product interface exploring connected-wallet experiences and on-chain application design.',
    overview:
      'Yonder is a Web3 application concept that pairs a modern product interface with on-chain interaction patterns. It is included here as a published reference for further documentation.',
    liveUrl: 'https://yonder-v1.vercel.app/',
    featured: false,
    order: 7,
    accent: 'arch',
  }),
  reference({
    id: 'blockchain-lottery-system',
    slug: 'blockchain-lottery-system',
    title: 'Blockchain Lottery System',
    subtitle: 'Decentralised draw mechanics',
    year: '',
    category: 'Smart Contracts',
    summary:
      'A lottery contract study covering entry, prize pool handling and winner selection on-chain.',
    overview:
      'The Blockchain Lottery System examines how a transparent draw can be modelled in a smart contract: participants enter, a pool accumulates and a winner is selected. It is a reference for contract state transitions and value handling.',
    liveUrl: 'https://block-chain-lottery-system.vercel.app/',
    featured: false,
    order: 8,
    accent: 'contract',
  }),
  reference({
    id: 'blockchain-etherscan',
    slug: 'blockchain-etherscan',
    title: 'Blockchain Etherscan',
    subtitle: 'Block explorer interface',
    year: '',
    category: 'Blockchain Tools',
    summary:
      'An explorer-style interface for inspecting blocks, transactions and addresses.',
    overview:
      'A block explorer concept: search an address, transaction hash or block number, then read the resulting record. The project studies how chain data is indexed, formatted and presented for verification.',
    liveUrl: 'https://blockchainetherscan.vercel.app/',
    featured: true,
    order: 9,
    accent: 'nodes',
  }),
]

// Verified live-site captures. Attached by slug so admin edits survive a reseed.
seedProjects.forEach((project) => {
  const media = projectMedia[project.slug]
  if (!media) return
  project.thumbnail = project.thumbnail || media.thumbnail
  project.thumbnailAlt = project.thumbnailAlt || media.thumbnailAlt
  project.mediaNote = project.mediaNote || media.mediaNote
  if (!project.gallery?.length) project.gallery = media.gallery.map((item) => ({ ...item }))
})

export default seedProjects
