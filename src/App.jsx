import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import Home from './pages/Home/Home'
import About from './pages/About/About'
import Skills from './pages/Skills/Skills'
import Projects from './pages/Projects/Projects'
import ProjectDetails from './pages/ProjectDetails/ProjectDetails'
import Experience from './pages/Experience/Experience'
import Education from './pages/Education/Education'
import Certifications from './pages/Certifications/Certifications'
import Resume from './pages/Resume/Resume'
import BlockchainLab from './pages/BlockchainLab/BlockchainLab'
import Services from './pages/Services/Services'
import Contact from './pages/Contact/Contact'
import NotFound from './pages/NotFound/NotFound'
import Login from './pages/Admin/Login'
import AdminLayout from './dashboard/AdminLayout'
import Dashboard from './pages/Admin/Dashboard'
import AdminProjects from './pages/Admin/AdminProjects'
import AdminProfile from './pages/Admin/AdminProfile'
import AdminSkills from './pages/Admin/AdminSkills'
import AdminExperience from './pages/Admin/AdminExperience'
import AdminEducation from './pages/Admin/AdminEducation'
import AdminCertifications from './pages/Admin/AdminCertifications'
import AdminCV from './pages/Admin/AdminCV'
import AdminSettings from './pages/Admin/AdminSettings'
import AdminMedia from './pages/Admin/AdminMedia'
import AdminBackup from './pages/Admin/AdminBackup'
import AdminLogs from './pages/Admin/AdminLogs'
import AdminSecurity from './pages/Admin/AdminSecurity'
import AdminInbox from './pages/Admin/AdminInbox'
import PageLoader from './components/common/PageLoader'

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={<PageLoader label="Loading secure area" />}>
            <Login />
          </Suspense>
        }
      />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Suspense fallback={<PageLoader label="Loading dashboard" />}>
              <Dashboard />
            </Suspense>
          }
        />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="skills" element={<AdminSkills />} />
        <Route path="experience" element={<AdminExperience />} />
        <Route path="education" element={<AdminEducation />} />
        <Route path="certifications" element={<AdminCertifications />} />
        <Route path="cv" element={<AdminCV />} />
        <Route path="media" element={<AdminMedia />} />
        <Route path="inbox" element={<AdminInbox />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="backup" element={<AdminBackup />} />
        <Route path="logs" element={<AdminLogs />} />
        <Route path="security" element={<AdminSecurity />} />
      </Route>

      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<ProjectDetails />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/education" element={<Education />} />
        <Route path="/certifications" element={<Certifications />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/lab" element={<BlockchainLab />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
