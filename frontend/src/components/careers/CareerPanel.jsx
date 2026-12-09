import { useState } from 'react'
import { api } from '../../api.js'

const roles = [
  { id: 'delivery', icon: '🛵', title: 'Delivery Man', text: 'Deliver pets safely to their new homes' },
  { id: 'verification', icon: '🔎', title: 'Verification Officer', text: 'Verify sellers and delivery applicants' },
]

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export default function CareerPanel({ onClose }) {
  const [career, setCareer] = useState('delivery')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSubmitting(true)
    setError('')
    try {
      await api('/applications', { method: 'POST', body: JSON.stringify({ role: career.toUpperCase(), name: data.get('name'), phone: data.get('phone'), email: data.get('email'), nidNumber: data.get('nid'), location: data.get('location'), institution: data.get('institution'), education: data.get('education'), about: data.get('about'), petExperience: data.get('petExperience') || undefined, nidFrontUrl: await fileToDataUrl(data.get('nidFront')), nidBackUrl: await fileToDataUrl(data.get('nidBack')), cvUrl: await fileToDataUrl(data.get('cv')) }) })
      setSubmitted(true)
      event.currentTarget.reset()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="career-card" role="dialog" aria-modal="true" aria-labelledby="career-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" onClick={onClose} aria-label="Close career form">×</button><div className="auth-heading"><span className="eyebrow">BUILD A KINDER FUTURE</span><h2 id="career-title">Careers at AniLover</h2><p>Choose a role and submit your information for verification.</p></div><fieldset className="career-picker"><legend>Which role interests you?</legend>{roles.map((item) => <label key={item.id} className={career === item.id ? 'selected' : ''}><input type="radio" name="career" value={item.id} checked={career === item.id} onChange={() => { setCareer(item.id); setSubmitted(false) }} /><span className="career-emoji">{item.icon}</span><span><strong>{item.title}</strong><small>{item.text}</small></span></label>)}</fieldset><form className="career-form" onSubmit={handleSubmit}><div className="career-grid"><div className="field"><label>Full name</label><input name="name" required /></div><div className="field"><label>Phone number</label><input name="phone" type="tel" required /></div><div className="field"><label>Email address</label><input name="email" type="email" required /></div><div className="field"><label>Current location</label><input name="location" placeholder="Area and city" required /></div><div className="field"><label>National ID number</label><input name="nid" required /></div><div className="field"><label>Education institution</label><input name="institution" required /></div><div className="field"><label>Education level or class</label><input name="education" required /></div>{career === 'delivery' && <div className="field"><label>Pet-handling experience</label><input name="petExperience" placeholder="Pets handled and years" required /></div>}</div><div className="field"><label>Tell us about yourself</label><textarea name="about" rows="3" required /></div><div className="career-grid"><div className="field file-field"><label>NID front-side image</label><input name="nidFront" type="file" accept="image/*" required /></div><div className="field file-field"><label>NID back-side image</label><input name="nidBack" type="file" accept="image/*" required /></div></div><div className="field file-field cv-upload"><label>Upload CV</label><input name="cv" type="file" accept=".pdf,.doc,.docx" required /></div><button className="submit-button" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit application'}</button>{submitted && <p className="form-message">Application submitted to the {career === 'delivery' ? 'Verification Officer' : 'Admin Officer'} queue.</p>}{error && <p className="employee-login-error">{error}</p>}</form></div>
}
