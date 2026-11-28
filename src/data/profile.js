import siteConfig from '../config/siteConfig'

/** Editable profile record. Seeded only with owner-supplied information. */
export const seedProfile = {
  name: siteConfig.name,
  brand: siteConfig.brand,
  title: siteConfig.title,
  role: siteConfig.role,
  intro: siteConfig.intro,
  shortBio:
    'Blockchain developer and Web3 engineer working across Solidity contracts, wallet integration and React frontends.',
  journey:
    'My work sits at the intersection of smart contracts and interface engineering. I started with frontend development — HTML, CSS, JavaScript and React — and moved toward the EVM as I wanted to understand what sits underneath a Web3 product. Since then I have been building with Solidity, Foundry and Ethers.js, studying token and signing standards, and turning those mechanics into interfaces that people can actually use.',
  interests:
    'Smart contract design, token standards, wallet and signing flows, and the visual layer of decentralised products.',
  goals:
    'To build production-quality Web3 applications, contribute to open engineering work, and keep deepening contract security and protocol design knowledge.',
  email: siteConfig.email,
  phone: siteConfig.phone,
  whatsapp: siteConfig.whatsapp,
  location: siteConfig.location,
  photo: '/images/ibsam-profile.jpg',
  available: true,
  availability: siteConfig.availability || 'Open to opportunities',
}

export default seedProfile
