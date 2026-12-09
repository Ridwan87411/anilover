import { useState } from 'react'
import Icon from '../common/Icon.jsx'

const petTypes = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Other']

const fileToDataUrl = (file) => new Promise((resolve) => {
  if (!file?.size) return resolve('')
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.readAsDataURL(file)
})

export default function AuthPanel({ mode, setMode, role, setRole, onClose, onLogin }) {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isSignup = mode === 'signup'

  async function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (isSignup && data.get('password') !== data.get('confirmPassword')) {
      setMessage('Passwords do not match. Please try again.')
      return
    }
    const email = data.get('email')
    const credentials = { email, password: data.get('password'), role: role.toUpperCase() }
    const payload = isSignup ? {
      ...credentials,
      name: data.get('name'),
      phone: data.get('phone'),
      role: role.toUpperCase(),
      ...(role === 'buyer' ? { petType: data.get('petType'), careYears: Number(data.get('years')) } : {
        nidNumber: data.get('nidNumber'),
        nidFrontUrl: await fileToDataUrl(data.get('nidFront')),
        nidBackUrl: await fileToDataUrl(data.get('nidBack')),
      }),
    } : credentials
    setSubmitting(true)
    setMessage('')
    try {
      await onLogin(payload, isSignup)
      if (isSignup) {
        setMode('signin')
        setMessage('Your account has been created successfully. Please sign in to continue.')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const switchMode = (nextMode) => { setMode(nextMode); setMessage('') }

  return (
    <div className="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(event) => event.stopPropagation()}>
      <button className="modal-close" type="button" onClick={onClose} aria-label="Close form">×</button>
      <div className="auth-heading"><span className="eyebrow">WELCOME TO THE FAMILY</span><h2 id="auth-title">{isSignup ? 'Create your account' : 'Welcome back'}</h2><p>{isSignup ? 'Tell us how you want to be part of AniLover.' : 'Sign in to continue your pet journey.'}</p></div>
      <div className="auth-tabs" role="tablist" aria-label="Authentication mode"><button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>Sign in</button><button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Sign up</button></div>
      <fieldset className="role-picker"><legend>{isSignup ? 'I want to join as' : 'Continue as'}</legend><label className={role === 'buyer' ? 'selected' : ''}><input type="radio" name="role" value="buyer" checked={role === 'buyer'} onChange={() => setRole('buyer')} /><span className="role-icon"><Icon name="heart" /></span><span><strong>Pet adopter</strong><small>Find a pet to love</small></span></label><label className={role === 'seller' ? 'selected' : ''}><input type="radio" name="role" value="seller" checked={role === 'seller'} onChange={() => setRole('seller')} /><span className="role-icon"><Icon name="paw" /></span><span><strong>Pet seller</strong><small>List pets responsibly</small></span></label></fieldset>
      <form onSubmit={handleSubmit}>
        {isSignup && <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" type="text" placeholder="Your full name" autoComplete="name" required /></div>}
        {isSignup && <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" placeholder="e.g. 01XXXXXXXXX" autoComplete="tel" required /></div>}
        <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></div>
        {isSignup && role === 'buyer' && <div className="experience-grid"><div className="field"><label htmlFor="petType">Pet experience</label><select id="petType" name="petType" defaultValue="" required><option value="" disabled>Select a pet</option>{petTypes.map((pet) => <option key={pet}>{pet}</option>)}</select></div><div className="field"><label htmlFor="years">Years of care</label><input id="years" name="years" type="number" min="0" max="80" placeholder="e.g. 3" required /></div></div>}
        {isSignup && role === 'seller' && <><div className="field"><label htmlFor="nidNumber">National ID number</label><input id="nidNumber" name="nidNumber" type="text" inputMode="numeric" placeholder="Your NID number" required /></div><div className="career-grid upload-grid"><div className="field file-field"><label htmlFor="nidFront">NID front-side image</label><input id="nidFront" name="nidFront" type="file" accept="image/png,image/jpeg,image/webp" required /><small>JPG, PNG or WEBP</small></div><div className="field file-field"><label htmlFor="nidBack">NID back-side image</label><input id="nidBack" name="nidBack" type="file" accept="image/png,image/jpeg,image/webp" required /><small>JPG, PNG or WEBP</small></div></div></>}
        <div className="field"><label htmlFor="password">Password</label><div className="password-input"><input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Minimum 8 characters" minLength="8" autoComplete={isSignup ? 'new-password' : 'current-password'} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}><Icon name={showPassword ? 'eyeOff' : 'eye'} /></button></div></div>
        {isSignup && <div className="field"><label htmlFor="confirmPassword">Confirm password</label><input id="confirmPassword" name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="Enter password again" minLength="8" autoComplete="new-password" required /></div>}
        {!isSignup && <div className="form-row"><label className="remember"><input type="checkbox" /> Remember me</label><button className="text-button" type="button">Forgot password?</button></div>}
        <button className="submit-button" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isSignup ? `Create ${role === 'buyer' ? 'adopter' : 'seller'} account` : 'Sign in'}</button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>
      <p className="terms">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p>
    </div>
  )
}
