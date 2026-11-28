/** Skills supplied by the owner. No proficiency percentages are implied. */
export const SKILL_CATEGORIES = ['Blockchain', 'Web3', 'Frontend', 'Backend Concepts', 'Tools']

export const seedSkills = [
  { id: 'solidity', name: 'Solidity', category: 'Blockchain', note: 'Smart contract development' },
  { id: 'ethereum', name: 'Ethereum', category: 'Blockchain', note: 'EVM fundamentals' },
  { id: 'smart-contracts', name: 'Smart Contracts', category: 'Blockchain', note: 'Design and testing' },
  { id: 'erc20', name: 'ERC20', category: 'Blockchain', note: 'Fungible token standard' },
  { id: 'erc721', name: 'ERC721', category: 'Blockchain', note: 'Non-fungible token standard' },
  { id: 'eip191', name: 'EIP-191', category: 'Blockchain', note: 'Signed message standard' },
  { id: 'eip712', name: 'EIP-712', category: 'Blockchain', note: 'Typed structured data signing' },
  { id: 'eip3009', name: 'EIP-3009', category: 'Blockchain', note: 'Transfer with authorisation' },
  { id: 'foundry', name: 'Foundry', category: 'Blockchain', note: 'Contract toolchain' },
  { id: 'anvil', name: 'Anvil', category: 'Blockchain', note: 'Local EVM node' },

  { id: 'ethers', name: 'Ethers.js', category: 'Web3', note: 'Provider and contract interaction' },
  { id: 'metamask', name: 'MetaMask', category: 'Web3', note: 'Wallet connection' },
  { id: 'web3-integration', name: 'Web3 Integration', category: 'Web3', note: 'Frontend to chain' },

  { id: 'react', name: 'React', category: 'Frontend', note: 'Component architecture' },
  { id: 'javascript', name: 'JavaScript', category: 'Frontend', note: 'Application logic' },
  { id: 'html5', name: 'HTML5', category: 'Frontend', note: 'Semantic markup' },
  { id: 'css3', name: 'CSS3', category: 'Frontend', note: 'Layout and motion' },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', note: 'Utility styling' },
  { id: 'vite', name: 'Vite', category: 'Frontend', note: 'Build tooling' },

  { id: 'nodejs', name: 'Node.js', category: 'Backend Concepts', note: 'Runtime concepts' },
  { id: 'express', name: 'Express.js', category: 'Backend Concepts', note: 'API concepts' },
  { id: 'mongodb', name: 'MongoDB', category: 'Backend Concepts', note: 'Document data concepts' },
  { id: 'rest', name: 'REST APIs', category: 'Backend Concepts', note: 'Interface design' },

  { id: 'git', name: 'Git', category: 'Tools', note: 'Version control' },
  { id: 'github', name: 'GitHub', category: 'Tools', note: 'Collaboration' },
  { id: 'vscode', name: 'VS Code', category: 'Tools', note: 'Development environment' },
  { id: 'linux', name: 'Linux', category: 'Tools', note: 'Command line' },
  { id: 'wsl', name: 'WSL', category: 'Tools', note: 'Windows Subsystem for Linux' },
]

export default seedSkills
