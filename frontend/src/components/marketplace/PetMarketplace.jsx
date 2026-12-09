import { useEffect, useMemo, useState } from 'react'
import MarketplaceHeader from './MarketplaceHeader.jsx'
import MarketplaceToolbar from './MarketplaceToolbar.jsx'
import { SiteFooter, TermsSection } from '../common/LegalFooter.jsx'
import { api } from '../../api.js'

const petTemplates = [
  { type: 'Dog', name: 'Golden Retriever', age: '2 years', price: 12500, quality: 'Playful & loyal', skill: 'House trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=700&q=80' },
  { type: 'Cat', name: 'British Shorthair', age: '1.5 years', price: 8000, quality: 'Calm & affectionate', skill: 'Litter trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=700&q=80' },
  { type: 'Rabbit', name: 'Holland Lop', age: '10 months', price: 4500, quality: 'Gentle & social', skill: 'Responds to name', vaccinated: true, image: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=700&q=80' },
  { type: 'Bird', name: 'Parrot', age: '1 year', price: 6200, quality: 'Cheerful & curious', skill: 'Mimics sounds', vaccinated: false, image: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=700&q=80' },
  { type: 'Dog', name: 'Beagle', age: '3 years', price: 15000, quality: 'Brave & friendly', skill: 'Basic commands', vaccinated: true, image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=700&q=80' },
  { type: 'Cat', name: 'Persian Cat', age: '8 months', price: 7000, quality: 'Active & cuddly', skill: 'Litter trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=700&q=80' },
  { type: 'Bird', name: 'Budgerigar', age: '7 months', price: 5200, quality: 'Sweet & talkative', skill: 'Hand trained', vaccinated: false, image: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=700&q=80' },
  { type: 'Fish', name: 'Betta Fish', age: '6 months', price: 1800, quality: 'Peaceful & bright', skill: 'Community friendly', vaccinated: false, image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=700&q=80' },
  { type: 'Dog', name: 'Labrador', age: '2.5 years', price: 11000, quality: 'Gentle & patient', skill: 'Leash trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=700&q=80' },
  { type: 'Cat', name: 'Bengal Cat', age: '2 years', price: 9000, quality: 'Quiet & loving', skill: 'Carrier trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=700&q=80' },
  { type: 'Rabbit', name: 'Angora Rabbit', age: '1 year', price: 5000, quality: 'Soft & friendly', skill: 'Tray trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1591382386627-349b692688ff?auto=format&fit=crop&w=700&q=80' },
  { type: 'Dog', name: 'German Shepherd', age: '4 years', price: 0, quality: 'Protective & kind', skill: 'Guard trained', vaccinated: true, image: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=700&q=80' },
]

const pets = Array.from({ length: 48 }, (_, index) => {
  const pet = petTemplates[index % petTemplates.length]
  const round = Math.floor(index / petTemplates.length)
  return {
    ...pet,
    id: index + 1,
    name: pet.name,
    price: pet.price === 0 ? 0 : pet.price + round * 500,
    stock: index % 7 === 0 ? 0 : (index % 5) + 1,
  }
})

const photoLabels = ['Front view', 'Back view', 'Left side', 'Right side']
const mapPet = (pet) => ({ ...pet, price: Number(pet.price), skill: pet.skills, sellerLocation: pet.pickupLocation, sellerEmail: pet.seller?.email, image: pet.imageUrl, images: (pet.imageUrls || []).map((url, index) => ({ view: `view-${index}`, label: photoLabels[index] || `View ${index + 1}`, url })) })
const mapOrder = (order) => ({ ...order, pet: mapPet(order.listing), total: Number(order.total), quantity: order.quantity, payment: order.paymentMethod, location: order.deliveryAddress, date: new Date(order.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) })

function PetCard({ pet, favorite, onFavorite, onView, onBuy }) {
  return (
    <article className="pet-listing-card">
      <div className="pet-photo-wrap">
        <img src={pet.image} alt={`${pet.name}, a ${pet.type.toLowerCase()}`} loading="lazy" />
        <span className="pet-type-pill">{pet.type}</span>
        <span className={`stock-pill ${pet.stock > 0 ? 'in-stock' : 'sold-out'}`}>{pet.stock > 0 ? `${pet.stock} available` : 'Sold out'}</span>
        <button className={`favorite-button ${favorite ? 'saved' : ''}`} type="button" onClick={() => onFavorite(pet.id)} aria-label={favorite ? `Remove ${pet.name} from favorites` : `Save ${pet.name} to favorites`}>{favorite ? '♥' : '♡'}</button>
      </div>
      <div className="pet-card-content">
        <div className="pet-title-row"><div><h3>{pet.name}</h3><span>{pet.age}</span></div><strong>{pet.price === 0 ? 'Adoption' : `৳${pet.price.toLocaleString()}`}</strong></div>
        <div className="pet-details">
          <p><span>Quality</span>{pet.quality}</p>
          <p><span>Skill</span>{pet.skill || 'No special skill listed'}</p>
        </div>
        <div className="pet-card-footer">
          <span className={pet.vaccinated ? 'vaccine yes' : 'vaccine no'}>{pet.vaccinated ? '✓ Fully vaccinated' : '○ Vaccination pending'}</span>
          <div className="pet-card-actions"><button className="details-button" type="button" onClick={() => onView(pet)}>View details</button><button className="buy-button" type="button" onClick={() => onBuy(pet)} disabled={pet.stock === 0}>{pet.stock === 0 ? 'Sold out' : 'Buy now'}</button></div>
        </div>
      </div>
    </article>
  )
}

function PetDetailsModal({ pet, buying, email, onClose, onBuy, onOrder }) {
  const [confirmed, setConfirmed] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const gallery = pet.images?.length ? pet.images : [{ view: 'front', label: 'Front view', url: pet.image }]
  const [selectedImage, setSelectedImage] = useState(gallery[0].url)
  const petIndex = typeof pet.id === 'number' ? pet.id : [...String(pet.id)].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  const gender = petIndex % 2 === 0 ? 'Female' : 'Male'
  const location = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi'][petIndex % 4]

  async function confirmOrder(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const paymentNames = { bkash: 'bKash', nagad: 'Nagad', bank: 'Bank', cod: 'Cash on delivery' }
    await onOrder({
      pet,
      quantity,
      total: pet.price * quantity,
      customerName: data.get('orderName'),
      phone: data.get('orderPhone'),
      location: data.get('orderLocation'),
      payment: paymentNames[data.get('payment')],
      status: 'Accepted',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    })
    setConfirmed(true)
  }

  return (
    <div className="pet-modal-backdrop" onClick={onClose}>
      <article className="pet-details-modal" role="dialog" aria-modal="true" aria-labelledby="pet-modal-title" onClick={(event) => event.stopPropagation()}>
        <button className="pet-modal-close" type="button" onClick={onClose} aria-label="Close pet details">×</button>
        <div className="pet-modal-image pet-modal-gallery"><img src={selectedImage} alt={`${pet.name} ${pet.type}`} /><span>{pet.type}</span><div className="pet-modal-thumbnails">{gallery.map((photo) => <button className={selectedImage === photo.url ? 'active' : ''} type="button" key={photo.view} onClick={() => setSelectedImage(photo.url)} aria-label={`Show ${photo.label}`}><img src={photo.url} alt={photo.label} /><small>{photo.label}</small></button>)}</div></div>
        <div className="pet-modal-info">
          <span className="eyebrow">{buying ? 'COMPLETE YOUR REQUEST' : 'MEET YOUR NEW FRIEND'}</span>
          <div className="pet-modal-heading"><div><h2 id="pet-modal-title">{pet.name}</h2><p>{pet.type} · {gender} · {pet.age}</p></div><strong>{pet.price === 0 ? 'For adoption' : `৳${pet.price.toLocaleString()}`}</strong></div>
          <p className="pet-description">This {pet.name} is {pet.quality.toLowerCase()} and is looking for a responsible, caring home. The listing has been prepared to help you make a thoughtful decision.</p>
          <div className="full-pet-details">
            <div><span>Age</span><strong>{pet.age}</strong></div>
            <div><span>Gender</span><strong>{gender}</strong></div>
            <div><span>Location</span><strong>{location}</strong></div>
            <div><span>Quality</span><strong>{pet.quality}</strong></div>
            <div><span>Skill</span><strong>{pet.skill}</strong></div>
            <div><span>Vaccination</span><strong className={pet.vaccinated ? 'positive' : 'pending'}>{pet.vaccinated ? 'Fully vaccinated' : 'Pending'}</strong></div>
            <div><span>Health</span><strong>Healthy & active</strong></div>
            <div><span>Availability</span><strong className={pet.stock > 0 ? 'positive' : 'pending'}>{pet.stock > 0 ? `${pet.stock} available` : 'Sold out'}</strong></div>
            <div><span>Listing ID</span><strong>ANI-{String(pet.id).padStart(4, '0')}</strong></div>
          </div>
          <div className="seller-note"><span>✓</span><div><strong>Responsible listing</strong><small>Ask the seller to show original vaccination and health records before payment.</small></div></div>
          {confirmed ? <div className="purchase-success"><span className="success-mark">✓</span><strong>Your order is accepted!</strong><span>A confirmation email is prepared for <b>{email}</b>. Actual Gmail delivery will activate when the backend email service is connected.</span><button type="button" onClick={onClose}>Continue browsing</button></div> : buying ? <form className="checkout-form" onSubmit={confirmOrder}>
            <h3>Delivery information</h3>
            <div className="checkout-grid">
              <label>Full name<input name="orderName" type="text" placeholder="Your full name" autoComplete="name" required /></label>
              <label>Phone number<input name="orderPhone" type="tel" placeholder="01XXXXXXXXX" autoComplete="tel" required /></label>
            </div>
            <label>Delivery location<textarea name="orderLocation" rows="3" placeholder="House, road, area, city and postal code" autoComplete="street-address" required></textarea></label>
            {pet.stock > 1 && <label className="quantity-field">Quantity<select name="quantity" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>{Array.from({ length: pet.stock }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select><small>{pet.stock} currently available</small></label>}
            <fieldset className="payment-options">
              <legend>Choose payment method</legend>
              <label><input type="radio" name="payment" value="bkash" required /><span className="payment-logo bkash">b</span><strong>bKash</strong></label>
              <label><input type="radio" name="payment" value="nagad" /><span className="payment-logo nagad">N</span><strong>Nagad</strong></label>
              <label><input type="radio" name="payment" value="bank" /><span className="payment-logo bank">▦</span><strong>Bank</strong></label>
              <label><input type="radio" name="payment" value="cod" /><span className="payment-logo cod">৳</span><strong>Cash on delivery</strong></label>
            </fieldset>
            <div className="order-summary"><span>{quantity > 1 ? `৳${pet.price.toLocaleString()} × ${quantity}` : 'Total'}</span><strong>{pet.price === 0 ? 'Adoption request' : `৳${(pet.price * quantity).toLocaleString()}`}</strong></div>
            <button className="confirm-order-button" type="submit">Confirm order</button>
          </form> : <div className="pet-modal-actions"><button className="button-secondary" type="button" onClick={onClose}>Keep browsing</button><button className="button-primary" type="button" onClick={() => onBuy(pet)} disabled={pet.stock === 0}>{pet.stock === 0 ? 'Sold out' : pet.price === 0 ? 'Request adoption' : 'Buy now'}</button></div>}
        </div>
      </article>
    </div>
  )
}

function BuyerAccount({ user, orders, onSave, onClose }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(user)
  const [section, setSection] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const initials = draft.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'AL'

  function choosePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setDraft((current) => ({ ...current, photo: reader.result }))
    reader.readAsDataURL(file)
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

  return (
    <div className="account-backdrop" onClick={onClose}>
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title" onClick={(event) => event.stopPropagation()}>
        <button className="pet-modal-close" type="button" onClick={onClose} aria-label="Close account">×</button>
        <div className="account-cover"></div>
        <form onSubmit={saveProfile}>
          <div className="profile-photo-wrap">
            <div className="profile-photo">{draft.photo ? <img src={draft.photo} alt={`${draft.name} profile`} /> : <span>{initials}</span>}</div>
            {editing && <label className="photo-upload">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={choosePhoto} /></label>}
          </div>
          <div className="account-title-row"><div><span className="eyebrow">BUYER PROFILE</span><h2 id="account-title">My account</h2><p>Your AniLover profile, pet-care information and orders.</p></div>{section === 'profile' && !editing && <button className="account-edit-button" type="button" onClick={() => setEditing(true)}>Edit profile</button>}</div>
          <div className="account-tabs"><button className={section === 'profile' ? 'active' : ''} type="button" onClick={() => setSection('profile')}>Profile details</button><button className={section === 'orders' ? 'active' : ''} type="button" onClick={() => { setEditing(false); setSection('orders') }}>My orders <span>{orders.length}</span></button></div>
          {section === 'profile' ? <><div className="account-fields">
            <label>Full name<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} disabled={!editing} required /></label>
            <label>Phone number<input type="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} disabled={!editing} placeholder="Not provided" /></label>
            <label>Email address<input type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} disabled={!editing} required /></label>
            <label>Pet-care experience<input value={draft.petType} onChange={(event) => setDraft({ ...draft, petType: event.target.value })} disabled={!editing} placeholder="e.g. Dog, Cat" /></label>
            <label>Years of experience<input type="number" min="0" value={draft.years} onChange={(event) => setDraft({ ...draft, years: event.target.value })} disabled={!editing} placeholder="Not provided" /></label>
            <label className="address-field">Location or address <span>(optional)</span><textarea rows="3" value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} disabled={!editing} placeholder="Add your area, city or full address" /></label>
          </div>
          {editing && <><div className="account-form-actions"><button type="button" onClick={() => { setDraft(user); setEditing(false); setSaveError('') }}>Cancel</button><button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>{saveError && <p className="form-message">{saveError}</p>}</>}</> : orders.length > 0 ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order.id}>
            <img src={order.pet.image} alt={order.pet.name} />
            <div className="order-main"><div><span className="order-id">#{order.id}</span><span className="order-status">✓ {order.status}</span></div><h3>{order.pet.name}</h3><p>{order.pet.type} · Quantity {order.quantity} · {order.date}</p><small>Deliver to: {order.location}</small></div>
            <div className="order-payment"><span>{order.payment}</span><strong>{order.total === 0 ? 'Adoption' : `৳${order.total.toLocaleString()}`}</strong></div>
          </article>)}</div> : <div className="empty-orders"><span>📦</span><h3>No orders yet</h3><p>Your confirmed pet orders will appear here.</p></div>}
        </form>
      </section>
    </div>
  )
}

export default function PetMarketplace({ user, onUpdateUser, onLogout }) {
  const [allPets, setAllPets] = useState([])
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All')
  const [vaccinatedOnly, setVaccinatedOnly] = useState(false)
  const [favorites, setFavorites] = useState(new Set())
  const [view, setView] = useState('all')
  const [selectedPet, setSelectedPet] = useState(null)
  const [buying, setBuying] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [orders, setOrders] = useState([])

  useEffect(() => {
    if (!accountOpen) return undefined
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
    }
  }, [accountOpen])

  useEffect(() => {
    Promise.all([api('/pets'), api('/orders/mine'), api('/favorites')]).then(([petRows, orderRows, favoriteRows]) => {
      setAllPets(petRows.map(mapPet))
      setOrders(orderRows.map(mapOrder))
      setFavorites(new Set(favoriteRows.map((item) => item.listingId)))
    }).catch(() => {})
  }, [])

  const visiblePets = useMemo(() => allPets.filter((pet) => {
    const matchesSearch = `${pet.name} ${pet.type} ${pet.quality} ${pet.skill}`.toLowerCase().includes(search.toLowerCase())
    const matchesType = type === 'All' || pet.type === type
    const matchesFavorite = view === 'all' || favorites.has(pet.id)
    return matchesSearch && matchesType && (!vaccinatedOnly || pet.vaccinated) && matchesFavorite
  }), [allPets, search, type, vaccinatedOnly, favorites, view])

  async function toggleFavorite(id) {
    const removing = favorites.has(id)
    setFavorites((current) => {
      const next = new Set(current)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
    try {
      await api(`/favorites/${id}`, { method: removing ? 'DELETE' : 'POST' })
    } catch {
      setFavorites((current) => { const next = new Set(current); removing ? next.add(id) : next.delete(id); return next })
    }
  }

  function openPet(pet, purchase = false) {
    setSelectedPet(pet)
    setBuying(purchase)
  }

  async function handleOrder(order) {
    const created = await api('/orders', { method: 'POST', body: JSON.stringify({ listingId: order.pet.id, customerName: order.customerName, phone: order.phone, deliveryAddress: order.location, quantity: order.quantity, paymentMethod: order.payment }) })
    setOrders((current) => [mapOrder(created), ...current])
    setAllPets((current) => current.map((pet) => pet.id === order.pet.id ? { ...pet, stock: pet.stock - order.quantity } : pet))
  }

  return (
    <div className="marketplace-page">
      <MarketplaceHeader user={user} favoritesCount={favorites.size} view={view} onChangeView={setView} onOpenAccount={() => setAccountOpen(true)} onLogout={onLogout} />

      <main className="market-main" id="pets">
        <section className={`market-intro ${view === 'favorites' ? 'favorites-intro' : ''}`}>
          <div><span className="eyebrow">{view === 'favorites' ? 'YOUR SAVED PETS' : 'FIND YOUR NEW BEST FRIEND'}</span><h1>{view === 'favorites' ? <>Pets close to <em>your heart.</em></> : <>Pets waiting for <em>someone like you.</em></>}</h1><p>{view === 'favorites' ? 'Your favorite animals are collected here so you can easily find them again.' : 'Browse trusted listings, learn their personalities, and choose with care.'}</p></div>
          <div className="market-stat"><strong>{view === 'favorites' ? favorites.size : allPets.length}</strong><span>{view === 'favorites' ? 'favorites' : 'lovely pets'}</span><small>{view === 'favorites' ? 'saved by you' : 'ready to meet you'}</small></div>
        </section>

        <MarketplaceToolbar search={search} type={type} vaccinatedOnly={vaccinatedOnly} resultCount={visiblePets.length} onSearch={setSearch} onType={setType} onVaccinatedOnly={setVaccinatedOnly} />

        {visiblePets.length > 0 ? <section className="pet-grid" aria-live="polite">{visiblePets.map((pet) => <PetCard key={pet.id} pet={pet} favorite={favorites.has(pet.id)} onFavorite={toggleFavorite} onView={(item) => openPet(item)} onBuy={(item) => openPet(item, true)} />)}</section> : <div className="empty-pets"><span>{view === 'favorites' ? '♡' : '🐾'}</span><h2>{view === 'favorites' ? 'No favorites yet' : 'No pets found'}</h2><p>{view === 'favorites' ? 'Tap the heart on any pet card to save it here.' : 'Try a different search or filter.'}</p>{view === 'favorites' && <button type="button" onClick={() => setView('all')}>Explore all pets</button>}</div>}
      </main>
      <TermsSection />
      <SiteFooter />
      {selectedPet && <PetDetailsModal pet={selectedPet} buying={buying} email={user.email} onClose={() => setSelectedPet(null)} onBuy={(pet) => openPet(pet, true)} onOrder={handleOrder} />}
      {accountOpen && <BuyerAccount user={user} orders={orders} onSave={onUpdateUser} onClose={() => setAccountOpen(false)} />}
    </div>
  )
}
