/**
 * Central identity + contact configuration.
 * Every page reads personal details from here — never duplicate them in components.
 */
export const siteConfig = {
  name: 'Muhammad Ibsam',
  firstName: 'Muhammad',
  lastName: 'Ibsam',
  brand: 'IBSAM®',
  role: 'Blockchain Developer | Solidity Developer | Full-Stack Web3 Developer',
  title: 'BLOCKCHAIN DEVELOPER / WEB3 ENGINEER',
  eyebrow: 'INDEPENDENT DEVELOPER / BLOCKCHAIN — WEB3',
  headline: "I Build What's Next.",
  highlight: ["Next"],
  intro:
    'Building blockchain applications, smart contract experiences and modern digital products through Web3 engineering and frontend development.',
  location: 'Karachi, Pakistan',
  availability: 'Open to opportunities',
  email: 'muhammadibsam63@gmail.com',
  phone: '03228742404',
  phoneIntl: '+92 322 8742404',
  whatsapp: 'https://wa.me/923228742404',
  socials: {
    github: 'https://github.com/muhammadibsam63',
    instagram: 'https://www.instagram.com/muhammad_ibsam_09/',
    linkedin: 'https://www.linkedin.com/mynetwork/grow/',
  },
  resumeFileName: 'Muhammad-Ibsam-Resume.pdf',
  meta: {
    siteName: 'IBSAM®',
    defaultTitle: 'Muhammad Ibsam — Blockchain & Web3 Engineer',
    description:
      'IBSAM® — the portfolio of Muhammad Ibsam, a blockchain, Solidity and full-stack Web3 engineer building smart contract applications and interactive digital products.',
    url: 'https://blockchain-md-ibsam-portfolio.vercel.app',
    themeColor: '#050505',
    headline: "I Build What's Next.",
  },
}

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Experience', to: '/experience' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
]

export const footerLinks = [
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'Blockchain Lab', to: '/lab' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
]

export const mailtoHref = `mailto:${siteConfig.email}`

export default siteConfig
