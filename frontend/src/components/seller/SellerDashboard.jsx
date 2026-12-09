import { useEffect, useState } from 'react'
import Brand from '../common/Brand.jsx'
import { SiteFooter, TermsSection } from '../common/LegalFooter.jsx'
import { api } from '../../api.js'

const petTypes = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Other']
const photoViews = [['front', 'Front view'], ['back', 'Back view'], ['left', 'Left side'], ['right', 'Right side']]

const mapPet = (pet) => ({ ...pet, price: Number(pet.price), skill: pet.skills, sellerLocation: pet.pickupLocation, image: pet.imageUrl, images: (pet.imageUrls || []).map((url, index) => ({ view: photoViews[index]?.[0] || `view-${index}`, label: photoViews[index]?.[1] || `View ${index + 1}`, url })) })
const mapSellerOrder = (order) => ({ ...order, notificationId: order.id, pet: mapPet(order.listing), buyerEmail: order.buyer?.email, customerName: order.customerName, phone: order.phone, location: order.deliveryAddress, payment: order.paymentMethod, total: Number(order.total), createdAt: new Date(order.createdAt).toLocaleString(), read: false })

function imageToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(file)
  })
}

function SellerAccount({ user, listingCount, onSave, onClose }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(user)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const initials = draft.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SL'

  async function choosePhoto(event) {
    const file = event.target.files?.[0]
    if (file) {
      const photo = await imageToDataUrl(file)
      setDraft((current) => ({ ...current, photo }))
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    try {
      const saved = await onSave(draft)
      setDraft(saved)
      setEditing(false)
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return <div className="account-backdrop" onClick={onClose}><section className="account-modal seller-account-modal" role="dialog" aria-modal="true" aria-labelledby="seller-account-title" onClick={(event) => event.stopPropagation()}><button className="pet-modal-close" type="button" onClick={onClose} aria-label="Close seller account">×</button><div className="account-cover"></div><form onSubmit={saveProfile}><div className="profile-photo-wrap"><div className="profile-photo">{draft.photo ? <img src={draft.photo} alt={`${draft.name} profile`} /> : <span>{initials}</span>}</div>{editing && <label className="photo-upload">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} /></label>}</div><div className="account-title-row"><div><span className="eyebrow">SELLER PROFILE</span><h2 id="seller-account-title">My seller account</h2><p>Your identity, contact information and listing summary.</p></div>{!editing && <button className="account-edit-button" type="button" onClick={() => setEditing(true)}>Edit profile</button>}</div><div className="seller-profile-summary"><div><span>Account type</span><strong>Verified seller access</strong></div><div><span>Published listings</span><strong>{listingCount}</strong></div><div><span>Account email</span><strong>{draft.email}</strong></div></div><div className="account-fields"><label>Full name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} disabled={!editing} required /></label><label>Phone number<input type="tel" value={draft.phone || ''} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} disabled={!editing} placeholder="Not provided" /></label><label>Email address<input type="email" value={draft.email} disabled /></label><label className="address-field">Shop, pickup or contact address<textarea rows="3" value={draft.address || ''} onChange={(event) => setDraft({ ...draft, address: event.target.value })} disabled={!editing} placeholder="Add your area, city or full address" /></label></div>{editing && <><div className="account-form-actions"><button type="button" onClick={() => { setDraft(user); setEditing(false); setSaveError('') }}>Cancel</button><button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>{saveError && <p className="form-message">{saveError}</p>}</>}</form></section></div>
}

export default function SellerDashboard({ user, onUpdateUser, onLogout }) {
  const [listings, setListings] = useState([])
  const [message, setMessage] = useState('')
  const [previews, setPreviews] = useState({})
  const [notifications, setNotifications] = useState([])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const initials = user.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SL'

  useEffect(() => {
    Promise.all([api('/pets/mine'), api('/orders/seller')]).then(([pets, orders]) => {
      setListings(pets.map(mapPet))
      setNotifications(orders.map(mapSellerOrder))
    }).catch((error) => setMessage(error.message))
  }, [])

  async function previewImage(event, view) {
    const file = event.target.files?.[0]
    const image = file ? await imageToDataUrl(file) : ''
    setPreviews((current) => ({ ...current, [view]: image }))
  }

  async function createListing(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const images = await Promise.all(photoViews.map(async ([view, label]) => ({ view, label, url: await imageToDataUrl(data.get(`${view}Image`)) })))
    const created = await api('/pets', { method: 'POST', body: JSON.stringify({ type: data.get('type'), name: data.get('name'), age: data.get('age'), price: Number(data.get('price')), quality: data.get('quality'), skills: data.get('skill') || 'No special skill listed', vaccinated: data.get('vaccinated') === 'yes', stock: Number(data.get('stock')), pickupLocation: data.get('sellerLocation'), imageUrls: images.map((photo) => photo.url) }) })
    const listing = mapPet(created)
    setListings((current) => [listing, ...current])
    form.reset()
    setPreviews({})
    setMessage(`${listing.name} is now listed in the buyer marketplace.`)
  }

  async function removeListing(id) {
    await api(`/pets/${id}`, { method: 'DELETE' })
    setListings((current) => current.filter((listing) => listing.id !== id))
  }

  function toggleNotifications() {
    const opened = !notificationsOpen
    setNotificationsOpen(opened)
    if (opened) api('/notifications/read-all', { method: 'PATCH' }).catch(() => {})
    if (opened) setNotifications((current) => current.map((item) => ({ ...item, read: true })))
  }

  const unreadCount = notifications.filter((item) => !item.read).length

  return (
    <div className="seller-page">
      <header className="seller-header"><Brand link={false} /><div className="seller-header-actions"><div className="notification-wrap"><button className="notification-button" type="button" onClick={toggleNotifications} aria-label="Seller notifications">🔔{unreadCount > 0 && <span>{unreadCount}</span>}</button>{notificationsOpen && <div className="notification-panel"><div className="notification-panel-head"><div><strong>Notifications</strong><small>Recent buyer orders</small></div><span>{notifications.length}</span></div>{notifications.length ? <div className="notification-list">{notifications.map((item) => <article key={item.notificationId} role="button" tabIndex="0" onClick={() => { setSelectedNotification(item); setNotificationsOpen(false) }} onKeyDown={(event) => event.key === 'Enter' && setSelectedNotification(item)}><img src={item.pet.image} alt={item.pet.name} /><div><span className="notification-status">New order · {item.status}</span><h3>{item.pet.name}</h3><p>{item.customerName} ordered {item.quantity} item(s)</p><small>{item.phone} · {item.location}</small><div><b>{item.payment}</b><strong>{item.total === 0 ? 'Adoption' : `৳${item.total.toLocaleString()}`}</strong></div><time>{item.createdAt}</time></div></article>)}</div> : <div className="no-notifications"><span>🔔</span><strong>No notifications</strong><small>New buyer orders will appear here.</small></div>}</div>}</div><div className="seller-user"><span>{user.photo ? <img src={user.photo} alt="" /> : initials}</span><button className="seller-account-trigger" type="button" onClick={() => setAccountOpen(true)}><strong>{user.name}</strong><small>View seller account</small></button><button type="button" onClick={onLogout}>Log out</button></div></div></header>
      <main className="seller-main">
        <section className="seller-welcome"><div><span className="eyebrow">SELLER DASHBOARD</span><h1>Create a trusted <em>pet listing.</em></h1><p>Add complete and honest information so buyers can make responsible choices.</p></div><div className="seller-count"><strong>{listings.length}</strong><span>your listings</span></div></section>
        <div className="seller-layout">
          <section className="listing-form-card"><div className="section-heading"><span>🐾</span><div><h2>Create pet card</h2><p>This card will appear in the buyer marketplace.</p></div></div>
            <form onSubmit={createListing}>
              <div className="listing-image-grid">{photoViews.map(([view, label]) => <label className="listing-image-upload" key={view}>{previews[view] ? <img src={previews[view]} alt={`${label} preview`} /> : <span><b>{label}</b><small>JPG, PNG or WEBP</small></span>}<input name={`${view}Image`} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => previewImage(event, view)} required /></label>)}</div>
              <div className="seller-form-grid"><label>Animal type<select name="type" defaultValue="" required><option value="" disabled>Select type</option>{petTypes.map((type) => <option key={type}>{type}</option>)}</select></label><label>Breed or species<input name="name" placeholder="e.g. Golden Retriever" required /></label><label>Age<input name="age" placeholder="e.g. 2 years" required /></label><label>Price (৳)<input name="price" type="number" min="0" placeholder="0 for adoption" required /></label><label>Available quantity<input name="stock" type="number" min="1" max="100" defaultValue="1" required /></label><label>Vaccination<select name="vaccinated" defaultValue="yes"><option value="yes">Fully vaccinated</option><option value="no">Not fully vaccinated</option></select></label><label className="seller-location-field">Exact shop/home pickup location <span>(employees only)</span><input name="sellerLocation" placeholder="House, road, area and city" required /></label><label>Quality or personality<input name="quality" placeholder="e.g. Friendly & playful" required /></label><label>Skills <span>(optional)</span><input name="skill" placeholder="e.g. House trained" /></label></div>
              <button className="create-listing-button" type="submit">Publish pet card</button>{message && <p className="form-message" role="status">{message}</p>}
            </form>
          </section>
          <section className="seller-listings"><div className="section-heading"><span>▦</span><div><h2>Your pet cards</h2><p>Review the listings you have published.</p></div></div>{listings.length ? <div className="seller-card-list">{listings.map((pet) => <article key={pet.id}><img src={pet.image} alt={pet.name} /><div><span>{pet.type}</span><h3>{pet.name}</h3><p>{pet.age} · {pet.stock} available</p><strong>{pet.price === 0 ? 'Adoption' : `৳${pet.price.toLocaleString()}`}</strong></div><button type="button" onClick={() => removeListing(pet.id)}>Remove</button></article>)}</div> : <div className="seller-empty"><span>🐾</span><h3>No listings yet</h3><p>Create your first pet card using the form.</p></div>}</section>
        </div>
      </main>
      <TermsSection />
      <SiteFooter />
      {accountOpen && <SellerAccount user={user} listingCount={listings.length} onSave={onUpdateUser} onClose={() => setAccountOpen(false)} />}
      {selectedNotification && <div className="seller-order-backdrop" onClick={() => setSelectedNotification(null)}><section className="seller-order-modal" role="dialog" aria-modal="true" aria-labelledby="seller-order-title" onClick={(event) => event.stopPropagation()}><button className="pet-modal-close" type="button" onClick={() => setSelectedNotification(null)} aria-label="Close order details">×</button><div className="seller-order-hero"><img src={selectedNotification.pet.image} alt={selectedNotification.pet.name} /><div><span className="notification-status">Order accepted</span><h2 id="seller-order-title">{selectedNotification.pet.name}</h2><p>{selectedNotification.pet.type} · {selectedNotification.pet.age}</p></div></div><div className="seller-order-body"><div className="seller-order-id"><span>Order ID</span><strong>#{selectedNotification.id}</strong><small>{selectedNotification.createdAt}</small></div><h3>Buyer details</h3><div className="seller-detail-grid"><div><span>Name</span><strong>{selectedNotification.customerName}</strong></div><div><span>Email</span><strong>{selectedNotification.buyerEmail}</strong></div><div><span>Phone</span><strong>{selectedNotification.phone}</strong></div><div><span>Delivery address</span><strong>{selectedNotification.location}</strong></div></div><h3>Order details</h3><div className="seller-detail-grid"><div><span>Quantity</span><strong>{selectedNotification.quantity}</strong></div><div><span>Payment</span><strong>{selectedNotification.payment}</strong></div><div><span>Status</span><strong className="positive">{selectedNotification.status}</strong></div><div><span>Total</span><strong>{selectedNotification.total === 0 ? 'Adoption request' : `৳${selectedNotification.total.toLocaleString()}`}</strong></div></div><button className="seller-order-done" type="button" onClick={() => setSelectedNotification(null)}>Done</button></div></section></div>}
    </div>
  )
}
