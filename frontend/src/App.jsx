import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight, Award, CarFront, CheckCircle2, ChevronRight, Clock3, MapPin,
  Menu, MessageCircle, Phone, Search, ShieldCheck, Star, X,
} from 'lucide-react'
import {
  BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams,
} from 'react-router-dom'
import { AuthProvider } from './auth'
import { useAuth } from './auth-context'
import api, { getErrorMessage } from './services/api'
import './App.css'

const states = ['Kansas', 'Missouri', 'Colorado', 'Nebraska']

function Stars({ rating, label }) {
  const score = Number(rating) || 0
  return (
    <span className="rating" aria-label={label || `${score.toFixed(1)} out of 5 stars`}>
      <span className="rating-stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} size={15} fill={star <= Math.round(score) ? 'currentColor' : 'none'} />
        ))}
      </span>
      {rating ? <strong>{score.toFixed(1)}</strong> : <span className="rating-empty">New</span>}
    </span>
  )
}

function DealerCard({ dealer }) {
  return (
    <article className="dealer-card">
      <div className="dealer-card-art"><CarFront size={37} strokeWidth={1.4} /></div>
      <div className="dealer-card-content">
        <div className="dealer-location"><MapPin size={14} /> {dealer.city}, {dealer.state}</div>
        <h3>{dealer.name}</h3>
        <div className="dealer-card-meta">
          <Stars rating={dealer.average_rating} />
          <span>{dealer.review_count} {dealer.review_count === 1 ? 'review' : 'reviews'}</span>
        </div>
        <p>{dealer.description}</p>
        <Link className="text-link" to={`/dealers/${dealer.id}`}>
          View dealership <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  )
}

function Header() {
  const { user, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const closeMenu = () => setMenuOpen(false)

  async function handleSignOut() {
    setNotice('')
    try {
      await signOut()
      closeMenu()
    } catch (error) {
      setNotice(getErrorMessage(error))
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-wrap">
          <Link className="brand" to="/" onClick={closeMenu}>
            <span className="brand-mark"><CarFront size={23} /></span>
            <span>Dealer<span className="brand-accent">Review</span></span>
          </Link>
          <button className="mobile-menu-button" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/dealers" onClick={closeMenu}>Dealerships</NavLink>
            <NavLink to="/about" onClick={closeMenu}>About</NavLink>
            <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
            <div className="nav-account">
              {user ? (
                <>
                  <span className="welcome-user">Hi, {user.username}</span>
                  <button className="button button-outline button-small" type="button" onClick={handleSignOut}>Log out</button>
                </>
              ) : (
                <>
                  <NavLink className="nav-login" to="/login" onClick={closeMenu}>Log in</NavLink>
                  <Link className="button button-primary button-small" to="/register" onClick={closeMenu}>Create account</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>
      {notice && <div className="notice notice-error global-notice" role="alert">{notice}</div>}
    </>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" to="/">
            <span className="brand-mark"><CarFront size={22} /></span>
            <span>Dealer<span className="brand-accent">Review</span></span>
          </Link>
          <p>Real experiences. Better car-buying decisions.</p>
        </div>
        <div className="footer-links">
          <strong>Explore</strong>
          <Link to="/dealers">Find a dealership</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div className="footer-contact">
          <strong>Student project demo</strong>
          <span>Contact details are not configured for this demonstration.</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© DealerReview. Capstone project demonstration.</span>
        <span>Reviews reflect individual customer experiences.</span>
      </div>
    </footer>
  )
}

function HomePage() {
  const [dealers, setDealers] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dealers/')
      .then(({ data }) => setDealers(data.slice(0, 3)))
      .catch((requestError) => setError(getErrorMessage(requestError)))
  }, [])

  return (
    <>
      <section className="home-hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> A smarter way to shop local</div>
            <h1>Find a dealer<br />you can <span>trust.</span></h1>
            <p>Honest reviews from real customers help you feel confident before you walk through the door.</p>
            <div className="hero-actions">
              <Link to="/dealers" className="button button-primary button-large">Explore dealerships <ArrowRight size={17} /></Link>
              <Link to="/about" className="button button-quiet button-large">How it works</Link>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><ShieldCheck size={18} /></span>
              <span><strong>Customer-first reviews</strong><small>Independent opinions, shared by drivers</small></span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Illustration of a car on the road">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-sun" />
            <div className="hero-road" />
            <div className="hero-car"><CarFront size={170} strokeWidth={1.05} /></div>
            <div className="hero-review-card">
              <div className="mini-review-stars"><MessageCircle size={13} /> COMMUNITY REVIEWS</div>
              <strong>Real customer voices</strong>
              <span>Explore local dealership experiences</span>
            </div>
            <div className="hero-location"><MapPin size={14} /> Your next great drive</div>
          </div>
        </div>
        <div className="hero-bottom">
          <span>MAKE YOUR NEXT MOVE WITH CONFIDENCE</span>
          <div className="hero-bottom-rule" />
          <span>SEARCH · COMPARE · REVIEW</span>
        </div>
      </section>

      <section className="benefits section-wrap">
        <div className="benefit-item"><span className="benefit-icon blue"><Search size={20} /></span><div><h3>Search your way</h3><p>Find dealers by name, city, or state.</p></div></div>
        <div className="benefit-item"><span className="benefit-icon gold"><MessageCircle size={20} /></span><div><h3>Hear real stories</h3><p>Learn from customers who have been there.</p></div></div>
        <div className="benefit-item"><span className="benefit-icon green"><CheckCircle2 size={20} /></span><div><h3>Choose with confidence</h3><p>Compare ratings before you visit.</p></div></div>
      </section>

      <section className="section-wrap featured-section">
        <div className="section-heading">
          <div><div className="eyebrow">LOCAL DEALERS, REAL FEEDBACK</div><h2>Start your search</h2><p>Explore dealerships and see what customers have to say.</p></div>
          <Link to="/dealers" className="text-link">Browse all dealers <ArrowRight size={16} /></Link>
        </div>
        {error ? <div className="notice notice-error" role="alert">{error}</div> : null}
        {dealers.length ? (
          <div className="dealer-grid">{dealers.map((dealer) => <DealerCard key={dealer.id} dealer={dealer} />)}</div>
        ) : !error ? <div className="empty-panel">No dealerships are listed yet. Load the sample records from the Django backend to get started.</div> : null}
      </section>

      <section className="join-banner">
        <div className="join-inner">
          <div className="join-icon"><MessageCircle size={22} /></div>
          <div><h2>Already visited a dealership?</h2><p>Your experience could help someone make their next decision.</p></div>
          <Link to="/register" className="button button-white">Share your experience <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  )
}

function DealersPage() {
  const [dealers, setDealers] = useState([])
  const [query, setQuery] = useState('')
  const [state, setState] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get('/dealers/', { params: state ? { state } : {} })
      .then(({ data }) => { if (active) setDealers(data) })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [state])

  const filteredDealers = dealers.filter((dealer) => (
    `${dealer.name} ${dealer.city}`.toLowerCase().includes(query.trim().toLowerCase())
  ))
  function handleStateChange(event) {
    if (event.target.value !== state) {
      setLoading(true)
      setError('')
      setState(event.target.value)
    }
  }

  return (
    <section className="page-section section-wrap">
      <div className="page-heading">
        <div className="eyebrow">YOUR NEXT STOP STARTS HERE</div>
        <h1>Find a dealership</h1>
        <p>Compare local dealerships and read customer experiences before you visit.</p>
      </div>
      <div className="dealer-filters">
        <label className="search-field"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by dealership or city" aria-label="Search by dealership name or city" /></label>
        <label className="state-filter"><span>State</span><select value={state} onChange={handleStateChange}><option value="">All states</option>{states.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      </div>
      <div className="results-caption">{loading ? 'Loading dealerships…' : `${filteredDealers.length} ${filteredDealers.length === 1 ? 'dealership' : 'dealerships'} found`}</div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {loading ? <div className="empty-panel">Loading dealerships from the server…</div> : null}
      {!loading && !error && filteredDealers.length > 0 && <div className="dealer-grid">{filteredDealers.map((dealer) => <DealerCard key={dealer.id} dealer={dealer} />)}</div>}
      {!loading && !error && filteredDealers.length === 0 && <div className="empty-panel"><Search size={24} /><strong>No dealerships match that search.</strong><span>Try a different name, city, or state.</span></div>}
    </section>
  )
}

function DealerDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [dealer, setDealer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const getDealer = useCallback(async () => {
    const { data } = await api.get(`/dealers/${id}/`)
    return data
  }, [id])

  useEffect(() => {
    let active = true
    getDealer()
      .then((data) => {
        if (active) {
          setDealer(data)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setDealer(null)
          setError(getErrorMessage(requestError))
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [getDealer])

  async function submitReview(event) {
    event.preventDefault()
    setNotice('')
    setSubmitting(true)
    try {
      await api.post('/reviews/', { dealer: Number(id), review_text: reviewText, rating })
      setReviewText('')
      setRating(5)
      setNotice('Your review has been submitted.')
      setDealer(await getDealer())
    } catch (requestError) {
      setNotice(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || (dealer && dealer.id !== Number(id))) return <section className="section-wrap page-section"><div className="empty-panel">Loading dealership details…</div></section>
  if (error || !dealer) return <section className="section-wrap page-section"><div className="notice notice-error" role="alert">{error || 'Dealership not found.'}</div><Link className="text-link" to="/dealers">Back to dealerships <ArrowRight size={16} /></Link></section>

  return (
    <section className="section-wrap page-section">
      <Link to="/dealers" className="back-link"><ChevronRight size={16} /> All dealerships</Link>
      <div className="detail-top">
        <div className="detail-icon"><CarFront size={39} /></div>
        <div className="detail-info">
          <div className="eyebrow"><MapPin size={14} /> {dealer.city}, {dealer.state}</div>
          <h1>{dealer.name}</h1>
          <p>{dealer.description}</p>
          <div className="detail-rating"><Stars rating={dealer.average_rating} /><span>{dealer.review_count} customer {dealer.review_count === 1 ? 'review' : 'reviews'}</span></div>
        </div>
      </div>
      <div className="detail-columns">
        <div className="detail-main">
          <div className="detail-section-title"><div><h2>Customer reviews</h2><p>Feedback shared by people who visited this dealership.</p></div></div>
          {dealer.reviews.length ? (
            <div className="review-list">
              {dealer.reviews.map((review) => (
                <article className="review-card" key={review.id}>
                  <div className="review-heading"><div className="review-avatar">{review.reviewer_name.charAt(0).toUpperCase()}</div><div><strong>{review.reviewer_name}</strong><time>{new Date(review.created_at).toLocaleDateString()}</time></div><Stars rating={review.rating} /></div>
                  <p>{review.review_text}</p>
                </article>
              ))}
            </div>
          ) : <div className="empty-panel">No reviews yet. Be the first to share your experience.</div>}
          <div className="review-form-card">
            <h2>Share your experience</h2>
            {user ? (
              <form className="review-form" onSubmit={submitReview}>
                <label className="form-label">Your rating</label>
                <div className="rating-picker" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star size={25} fill={value <= rating ? 'currentColor' : 'none'} /></button>)}
                </div>
                <label className="form-label" htmlFor="review-text">Your review</label>
                <textarea id="review-text" value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Tell other customers about your visit…" rows="4" required minLength="5" maxLength="2000" />
                {notice && <div className={notice.includes('submitted') ? 'notice notice-success' : 'notice notice-error'} role="status">{notice}</div>}
                <button className="button button-primary" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit review'} <ArrowRight size={16} /></button>
              </form>
            ) : (
              <div className="login-prompt"><p>Sign in to share a verified account review.</p><Link className="button button-primary" to="/login">Log in to review <ArrowRight size={16} /></Link></div>
            )}
          </div>
        </div>
        <aside className="dealer-contact-card">
          <h3>Dealership details</h3>
          <div className="contact-detail"><MapPin size={18} /><span>{dealer.address}</span></div>
          <div className="contact-detail"><Phone size={18} /><a href={`tel:${dealer.phone.replace(/[^\d+]/g, '')}`}>{dealer.phone}</a></div>
          <div className="contact-tip"><Clock3 size={17} /><span>Call ahead to confirm availability and hours.</span></div>
        </aside>
      </div>
    </section>
  )
}

function AboutPage() {
  return (
    <section className="section-wrap page-section about-page">
      <div className="page-heading">
        <div className="eyebrow">ABOUT DEALERREVIEW</div>
        <h1>Better decisions<br /><span>start with real stories.</span></h1>
        <p>Buying a car is a big decision. We make it easier to learn about the dealerships in your community through customer experiences.</p>
      </div>
      <div className="about-values">
        <article><span className="benefit-icon blue"><ShieldCheck size={22} /></span><h2>Honest perspectives</h2><p>Reviews give customers a place to share what their dealership visit was really like.</p></article>
        <article><span className="benefit-icon gold"><Search size={22} /></span><h2>Useful discovery</h2><p>Search by dealer, city, and state to narrow down options near you.</p></article>
        <article><span className="benefit-icon green"><Award size={22} /></span><h2>Made for people</h2><p>A straightforward, community-minded resource for your next automotive decision.</p></article>
      </div>
      <div className="about-note"><strong>A student capstone project</strong><p>DealerReview is a learning project demonstrating a React frontend connected to a Django REST API. Sample dealership listings are included to help demonstrate the experience; reviews are submitted by registered users.</p></div>
    </section>
  )
}

function ContactPage() {
  return (
    <section className="section-wrap page-section contact-page">
      <div className="page-heading">
        <div className="eyebrow">WE’RE HERE TO HELP</div>
        <h1>Get in touch</h1>
        <p>Have a question about using DealerReview? We’d be happy to hear from you.</p>
      </div>
      <div className="contact-layout">
        <div className="contact-message">
          <span className="contact-large-icon"><MessageCircle size={28} /></span>
          <h2>Let’s talk</h2>
          <p>This demonstration does not have a configured support inbox or message service. Please contact the project owner through your course’s usual channel.</p>
          <Link className="button button-primary" to="/about">About the project <ArrowRight size={16} /></Link>
        </div>
        <div className="contact-info-card">
          <div className="contact-detail"><MessageCircle size={19} /><div><strong>Project feedback</strong><span>Share feedback with the project owner through your course.</span></div></div>
          <div className="contact-detail"><Clock3 size={19} /><div><strong>Support availability</strong><span>No support inbox or response-time commitment is configured.</span></div></div>
          <div className="contact-detail"><ShieldCheck size={19} /><div><strong>Your privacy</strong><span>Do not share passwords or sensitive information in project feedback.</span></div></div>
        </div>
      </div>
    </section>
  )
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) await signUp(form)
      else await signIn({ username: form.username, password: form.password })
      navigate('/dealers')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-illustration">
        <div className="auth-illustration-inner"><div className="eyebrow">YOUR JOURNEY STARTS HERE</div><h2>Make your next car decision a confident one.</h2><p>Join a community sharing real dealership experiences.</p><div className="auth-illustration-car"><CarFront size={172} strokeWidth={1.1} /></div></div>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-form-card">
          <Link className="back-link" to="/"><ChevronRight size={16} /> Back to home</Link>
          <div className="eyebrow">{isRegister ? 'JOIN THE COMMUNITY' : 'WELCOME BACK'}</div>
          <h1>{isRegister ? 'Create your account' : 'Log in to DealerReview'}</h1>
          <p className="auth-subtitle">{isRegister ? 'Sign up to share your dealership experiences.' : 'Sign in to share and manage your reviews.'}</p>
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="username">Username</label>
            <input id="username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} autoComplete="username" required maxLength="150" />
            {isRegister && <><label htmlFor="email">Email <span>(optional)</span></label><input id="email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} autoComplete="email" /></>}
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete={isRegister ? 'new-password' : 'current-password'} required />
            {isRegister && <span className="form-hint">Use at least 8 characters and avoid a commonly used password.</span>}
            <button type="submit" className="button button-primary auth-submit" disabled={submitting}>{submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'} <ArrowRight size={17} /></button>
          </form>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to DealerReview?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link></p>
        </div>
      </div>
    </section>
  )
}

function AppLayout() {
  const { loading, authError } = useAuth()
  return (
    <>
      <Header />
      {loading && <div className="auth-loading" aria-live="polite">Checking your sign-in…</div>}
      {!loading && authError && <div className="notice notice-error global-notice" role="alert">{authError}</div>}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/dealers" element={<DealersPage />} />
          <Route path="/dealers/:id" element={<DealerDetailPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="*" element={<section className="section-wrap page-section not-found"><h1>Page not found</h1><p>That page isn’t here, but you can explore the dealerships.</p><Link className="button button-primary" to="/dealers">Find a dealership <ArrowRight size={16} /></Link></section>} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppLayout /></AuthProvider></BrowserRouter>
}
