/**
 * Honest learning timeline. These are self-directed learning milestones,
 * not employment claims. Fully editable in the admin dashboard.
 */
export const seedExperience = [
  {
    id: 'exp-web-foundations',
    position: 'Frontend Foundations',
    organization: 'Self-directed study',
    period: 'Foundations',
    current: false,
    description:
      'Built a working base in HTML, CSS and JavaScript, then moved into component-driven development with React and Vite.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Vite'],
    highlights: ['Responsive layout practice', 'Component composition', 'Build tooling with Vite'],
  },
  {
    id: 'exp-solidity',
    position: 'Smart Contract Engineering',
    organization: 'Self-directed study',
    period: 'In progress',
    current: true,
    description:
      'Studying the EVM and Solidity through token standards, signing standards and local contract testing with Foundry and Anvil.',
    technologies: ['Solidity', 'Ethereum', 'Foundry', 'Anvil', 'ERC20', 'ERC721'],
    highlights: ['ERC20 and ERC721 implementations', 'EIP-191 / EIP-712 signing', 'Local chain testing'],
  },
  {
    id: 'exp-web3-frontend',
    position: 'Web3 Frontend Integration',
    organization: 'Independent projects',
    period: 'Present',
    current: true,
    description:
      'Connecting React interfaces to wallets and contracts with Ethers.js, and studying how on-chain state is read, formatted and presented.',
    technologies: ['Ethers.js', 'MetaMask', 'React', 'Web3 Integration'],
    highlights: ['Wallet connection flows', 'Balance and state reads', 'Transaction lifecycle UI'],
  },
]

export default seedExperience
