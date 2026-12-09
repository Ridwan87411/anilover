import { useEffect, useState } from 'react'
import { api, tokenKey } from './api.js'
import AuthPanel from './components/auth/AuthPanel.jsx'
import CareerPanel from './components/careers/CareerPanel.jsx'
import Brand from './components/common/Brand.jsx'
import Icon from './components/common/Icon.jsx'
import { SiteFooter } from './components/common/LegalFooter.jsx'
import PetMarketplace from './components/marketplace/PetMarketplace.jsx'
import SellerDashboard from './components/seller/SellerDashboard.jsx'
import EmployeePortal from './components/employees/EmployeePortal.jsx'

const emptyBuyer = { name: 'Pet lover', phone: '', email: 'buyer@example.com', petType: '', years: '', address: '', photo: '' }
function normalizeUser(user) {
  return { ...emptyBuyer, ...user, role: user.role.toLowerCase(), petType: user.petType || '', years: user.careYears ?? '', photo: user.photoUrl || '' }
}

export default function App() {
  const [mode, setMode] = useState('signup')
  const [role, setRole] = useState('buyer')
  const [authOpen, setAuthOpen] = useState(false)
  const [careerOpen, setCareerOpen] = useState(false)
  const [employeeOpen, setEmployeeOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [buyerProfile, setBuyerProfile] = useState(emptyBuyer)
  const [buyerLoggedIn, setBuyerLoggedIn] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    async function restoreSession() {
      if (!localStorage.getItem(tokenKey)) return setCheckingSession(false)
      try {
        const user = await api('/auth/me')
        setBuyerProfile(normalizeUser(user))
        setBuyerLoggedIn(true)
      } catch {
        localStorage.removeItem(tokenKey)
      } finally {
        setCheckingSession(false)
      }
    }
    restoreSession()
  }, [])

  if (checkingSession) return <div className="session-loading"><Brand link={false} /><span>Restoring your account…</span></div>

  if (buyerLoggedIn) return buyerProfile.role === 'seller' ? <SellerDashboard user={buyerProfile} onUpdateUser={updateBuyerProfile} onLogout={logoutBuyer} /> : <PetMarketplace user={buyerProfile} onUpdateUser={updateBuyerProfile} onLogout={logoutBuyer} />

  function openAuth(nextMode, nextRole = role) {
    setMode(nextMode)
    setRole(nextRole)
    setAuthOpen(true)
  }

  async function loginBuyer(form, isSignup) {
    const endpoint = isSignup ? '/auth/register' : '/auth/login'
    const result = await api(endpoint, { method: 'POST', body: JSON.stringify(form) })
    if (isSignup) return result
    localStorage.setItem(tokenKey, result.accessToken)
    const user = await api('/auth/me')
    setBuyerProfile(normalizeUser(user))
    setAuthOpen(false)
    setBuyerLoggedIn(true)
  }

  async function updateBuyerProfile(profile) {
    const updated = await api('/users/me', {
      method: 'PATCH',
      body: JSON.stringify({ name: profile.name, phone: profile.phone || '', address: profile.address || '', petType: profile.petType || '', careYears: Number(profile.years) || 0, photoUrl: profile.photo || '' }),
    })
    const normalized = normalizeUser(updated)
    setBuyerProfile(normalized)
    return normalized
  }

  function logoutBuyer() {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem('anilover_buyer_session')
    setBuyerProfile(emptyBuyer)
    setBuyerLoggedIn(false)
  }

  return (
    <div id="top">
      <header className="site-header">
        <Brand />
        <nav aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#trust">Our promise</a><button className="nav-link" type="button" onClick={() => setCareerOpen(true)}>Careers</button><button className="nav-link" type="button" onClick={() => setEmployeeOpen(true)}>Employee</button></nav>
        <div className="header-actions"><button className="mobile-menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}><span></span><span></span><span></span></button><button className="button-small" onClick={() => openAuth('signup')}>Join AniLover</button></div>
        {mobileNavOpen && <div className="mobile-nav" aria-label="Mobile navigation"><a href="#how-it-works" onClick={() => setMobileNavOpen(false)}>How it works</a><a href="#trust" onClick={() => setMobileNavOpen(false)}>Our promise</a><button type="button" onClick={() => { setMobileNavOpen(false); setCareerOpen(true) }}>Careers</button><button type="button" onClick={() => { setMobileNavOpen(false); setEmployeeOpen(true) }}>Employee</button></div>}
      </header>
      <main>
        <section className="hero">
          <div className="flying-birds" aria-hidden="true"><span className="flying-bird bird-a">🕊️</span><span className="flying-bird bird-b">🦜</span></div>
          <div className="hero-copy">
            <div className="hero-kicker"><span>●</span> RESPONSIBLE PET CONNECTIONS</div>
            <div className="headline-wrap"><h1>Every pet deserves a <em>loving home.</em></h1><span className="perched-bird" aria-label="A little bird sitting near the headline">🐦</span></div>
            <p className="hero-lead">A trusted community where caring people find pets to adopt, buy responsibly, or help them meet their perfect family.</p>
            <div className="hero-actions"><button className="button-primary" onClick={() => openAuth('signup', 'buyer')}>I want to adopt</button><button className="button-secondary" onClick={() => openAuth('signup', 'seller')}>I have a pet to list</button></div>
            <div className="trust-line"><span className="avatar-stack"><span>🐕</span><span>🐈</span><span>🐇</span></span><span><strong>Safe, thoughtful matches</strong><small>Built around animal wellbeing</small></span></div>
          </div>
          <div className="hero-visual" aria-label="Happy pets waiting to meet their new family">
            <div className="forest-hills" aria-hidden="true"><span></span><span></span></div>
            <div className="forest-trees" aria-hidden="true"><i className="tree tree-one"></i><i className="tree tree-two"></i><i className="tree tree-three"></i></div>
            <div className="leaf leaf-one" aria-hidden="true">🍃</div><div className="leaf leaf-two" aria-hidden="true">🌿</div>
            <div className="sun-shape"><div className="circle-birds" aria-hidden="true"><span className="branch"></span><span className="circle-bird circle-bird-one">🦜</span><span className="circle-bird circle-bird-two">🐦</span><small>Friends of the forest</small></div></div>
            <div className="pet-scene"><div className="pet-card dog-card"><span className="pet-emoji">🐕</span><span>Ready for walks</span></div><div className="pet-card cat-card"><span className="pet-emoji">🐈</span><span>Professional cuddler</span></div><div className="floating-note"><Icon name="heart" /><span><strong>A happy match</strong><small>starts with honest care</small></span></div></div>
          </div>
        </section>
        <section className="promise" id="trust"><div><span className="promise-icon"><Icon name="shield" /></span><span><strong>Safety first</strong><small>Profiles designed for responsible connections</small></span></div><div><span className="promise-icon"><Icon name="heart" /></span><span><strong>Care matters</strong><small>Experience details help make better matches</small></span></div><div><span className="promise-icon"><Icon name="paw" /></span><span><strong>Pets at the center</strong><small>Every decision begins with their wellbeing</small></span></div></section>
        <section className="how" id="how-it-works"><span className="eyebrow">A GENTLER WAY TO CONNECT</span><h2>Start your AniLover journey</h2><p>Choose your role, tell us about yourself, and take the first step toward a responsible pet connection.</p></section>
        <section className="legal-terms" id="terms" aria-labelledby="terms-title">
          <div className="legal-heading">
            <span className="eyebrow">বাংলাদেশে দায়িত্বশীল পোষ্য সংযোগ</span>
            <h2 id="terms-title">শর্তাবলি ও প্রাণী-পাখি সংক্রান্ত নীতিমালা</h2>
            <p>AniLover ব্যবহার করে তালিকা প্রকাশ, দত্তক গ্রহণ বা কেনাবেচার সময় বাংলাদেশের প্রচলিত আইন, প্রাণিকল্যাণ এবং বৈধ মালিকানার নিয়ম মানতে হবে।</p>
          </div>
          <div className="legal-grid">
            <article><span>01</span><div><h3>বন্য পাখি তালিকাভুক্ত নয়</h3><p>প্রকৃতি থেকে ধরা দেশীয় বন্য বা পরিযায়ী পাখি, তাদের ডিম, দেহাংশ বা ট্রফি এই প্ল্যাটফর্মে রাখা, কেনা, বিক্রি বা পরিবহন করা যাবে না।</p></div></article>
            <article><span>02</span><div><h3>বৈধ উৎসের প্রমাণ</h3><p>আইনে পারমিট বা নিবন্ধন প্রযোজ্য হলে বিক্রেতাকে তা সংরক্ষণ করতে হবে এবং যাচাইয়ের সময় দেখাতে হবে। ভুল প্রজাতি, উৎস বা স্বাস্থ্যতথ্য দেওয়া নিষিদ্ধ।</p></div></article>
            <article><span>03</span><div><h3>প্রাণীর কল্যাণ সবার আগে</h3><p>প্রয়োজনীয় খাবার, পানি, চিকিৎসা, নিরাপদ আশ্রয় ও স্বাভাবিক চলাচলের সুযোগ দিতে হবে। মারধর, লড়াইয়ে ব্যবহার, ক্ষতিকর আবদ্ধতা বা নিষ্ঠুর পরিবহন চলবে না।</p></div></article>
            <article><span>04</span><div><h3>বাণিজ্যিক প্রজনন</h3><p>বাণিজ্যিক উদ্দেশ্যে পোষা প্রাণী উৎপাদন বা খামার পরিচালনায় আইন অনুযায়ী নিবন্ধন থাকতে হবে। অনিবন্ধিত বা বাতিল নিবন্ধনের খামারের listing গ্রহণযোগ্য নয়।</p></div></article>
            <article><span>05</span><div><h3>দায়িত্বশীল হস্তান্তর</h3><p>ক্রেতা ও বিক্রেতা প্রাণীর বয়স, স্বাস্থ্য, টিকা, পরিচর্যার সক্ষমতা এবং নিরাপদ পরিবহন যাচাই করবেন। সন্দেহজনক listing AniLover সরাতে বা যাচাইয়ের জন্য স্থগিত করতে পারে।</p></div></article>
            <article><span>06</span><div><h3>ব্যবহারকারীর সম্মতি</h3><p>Listing বা order করার মাধ্যমে ব্যবহারকারী এই নীতিমালা ও প্রযোজ্য সরকারি বিধি মানতে সম্মত হন। আইন পরিবর্তিত হলে সর্বশেষ সরকারি বিধানই প্রাধান্য পাবে।</p></div></article>
          </div>
          <div className="legal-sources">
            <strong>সরকারি আইনি উৎস</strong>
            <a href="https://bdlaws.minlaw.gov.bd/act-print-1292.html" target="_blank" rel="noreferrer">প্রাণিকল্যাণ আইন, ২০১৯ ↗</a>
            <a href="https://bdlaws.minlaw.gov.bd/act-1102/part-476.html?lang=bn" target="_blank" rel="noreferrer">বন্যপ্রাণী (সংরক্ষণ ও নিরাপত্তা) আইন, ২০১২ ↗</a>
            <small>এটি সাধারণ ব্যবহারবিধির সারসংক্ষেপ, আইনি পরামর্শ নয়। নির্দিষ্ট প্রজাতি বা অনুমতির ক্ষেত্রে সংশ্লিষ্ট সরকারি কর্তৃপক্ষের নির্দেশ অনুসরণ করুন।</small>
          </div>
        </section>
      </main>
      {authOpen && <div className="modal-backdrop" onClick={() => setAuthOpen(false)}><AuthPanel mode={mode} setMode={setMode} role={role} setRole={setRole} onClose={() => setAuthOpen(false)} onLogin={loginBuyer} /></div>}
      {careerOpen && <div className="modal-backdrop career-backdrop" onClick={() => setCareerOpen(false)}><CareerPanel onClose={() => setCareerOpen(false)} /></div>}
      {employeeOpen && <EmployeePortal onClose={() => setEmployeeOpen(false)} />}
      <SiteFooter />
    </div>
  )
}
