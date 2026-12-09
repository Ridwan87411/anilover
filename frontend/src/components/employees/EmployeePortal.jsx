import { useMemo, useState } from 'react'
import { api } from '../../api.js'
import Brand from '../common/Brand.jsx'
import { SiteFooter, TermsSection } from '../common/LegalFooter.jsx'

const employeeTokenKey = 'anilover_employee_token'
const roleNames = { delivery: 'Delivery Man', verification: 'Verification Officer', admin: 'Admin Officer' }
const mapOrder = (order) => ({ ...order, pet: { ...order.listing, image: order.listing.imageUrl, sellerLocation: order.listing.pickupLocation }, total: Number(order.total), location: order.deliveryAddress, payment: order.paymentMethod, buyerEmail: order.buyer?.email, phone: order.phone, customerName: order.customerName, notificationId: order.id, assignedTo: order.deliveryId })

export default function EmployeePortal({ onClose }) {
  const [role, setRole] = useState('delivery')
  const [entered, setEntered] = useState(false)
  const [token, setToken] = useState('')
  const [applications, setApplications] = useState([])
  const [orders, setOrders] = useState([])
  const [pets, setPets] = useState([])
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [deliveryView, setDeliveryView] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [credentials, setCredentials] = useState({})

  const employeeApi = (path, options = {}) => api(path, { ...options, authToken: token })

  async function loadWorkspace(activeRole, authToken) {
    const request = (path, options = {}) => api(path, { ...options, authToken })
    if (activeRole === 'delivery') {
      const [available, mine] = await Promise.all([request('/orders/available'), request('/orders/delivery-mine')])
      setOrders([...mine.map(mapOrder), ...available.map(mapOrder).filter((item) => !mine.some((owned) => owned.id === item.id))])
    } else {
      const [apps, petRows, orderRows] = await Promise.all([request('/applications'), request('/pets'), activeRole === 'admin' ? request('/orders/admin-all') : Promise.resolve([])])
      setApplications(apps)
      setPets(petRows)
      setOrders(orderRows.map(mapOrder))
    }
  }

  async function loginEmployee(event) {
    event.preventDefault()
    setLoginError('')
    try {
      const result = await api('/auth/login', { method: 'POST', authToken: '', body: JSON.stringify({ email, password, role: role.toUpperCase() }) })
      sessionStorage.setItem(employeeTokenKey, result.accessToken)
      setToken(result.accessToken)
      await loadWorkspace(role, result.accessToken)
      setEntered(true)
    } catch (error) {
      setLoginError(error.message)
    }
  }

  async function updateApplication(id, status) {
    try {
      const result = await employeeApi(`/applications/${id}/review`, { method: 'PATCH', body: JSON.stringify({ status: status.toUpperCase() }) })
      setApplications((current) => current.map((item) => item.id === id ? (result.reviewed || result) : item))
      if (result.temporaryPassword) setCredentials({ id, email: result.employee.email, password: result.temporaryPassword })
    } catch (error) {
      setLoginError(error.message)
    }
  }

  async function acceptDelivery(id) {
    await employeeApi(`/orders/${id}/claim`, { method: 'POST' })
    await loadWorkspace('delivery', token)
  }

  async function cancelDelivery(id) {
    await employeeApi(`/orders/${id}/release`, { method: 'POST' })
    setSelectedOrder(null)
    await loadWorkspace('delivery', token)
  }

  const filteredOrders = useMemo(() => orders.filter((order) => deliveryView === 'all' || (deliveryView === 'available' ? !order.deliveryId : Boolean(order.deliveryId))).sort((a, b) => {
    const aNear = location && `${a.location} ${a.pet.sellerLocation || ''}`.toLowerCase().includes(location.toLowerCase())
    const bNear = location && `${b.location} ${b.pet.sellerLocation || ''}`.toLowerCase().includes(location.toLowerCase())
    return Number(bNear) - Number(aNear)
  }), [orders, location, deliveryView])
  const results = [...applications, ...pets].filter((item) => `${item.name || ''} ${item.nidNumber || ''} ${item.email || ''}`.toLowerCase().includes(search.toLowerCase()))
  const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0)

  if (!entered) return <div className="employee-backdrop" onClick={onClose}><section className="employee-access" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><span className="eyebrow">EMPLOYEE LOGIN</span><h2>Sign in to your portal</h2><p>Use the email and temporary password provided after approval.</p><form onSubmit={loginEmployee}><div className="employee-role-picker">{[['delivery','🛵'],['verification','🔎'],['admin','🛡️']].map(([id,icon]) => <button className={role === id ? 'active' : ''} type="button" key={id} onClick={() => { setRole(id); setLoginError('') }}><span>{icon}</span><strong>{roleNames[id]}</strong></button>)}</div><div className="employee-login-fields"><label>Email address<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required /></label><label>Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required /></label></div>{loginError && <p className="employee-login-error">{loginError}</p>}<button className="submit-button" type="submit">Log in</button></form></section></div>

  return <div className="employee-page"><header className="employee-header"><Brand link={false} /><div><span>{roleNames[role]}</span><button type="button" onClick={() => { sessionStorage.removeItem(employeeTokenKey); onClose() }}>Exit portal</button></div></header><main className="employee-main"><section className="employee-intro"><span className="eyebrow">EMPLOYEE WORKSPACE</span><h1>{role === 'delivery' ? 'Available deliveries' : role === 'verification' ? 'Verification queue' : 'Admin control center'}</h1></section>{loginError && <p className="employee-login-error">{loginError}</p>}
    {role === 'delivery' && <><div className="delivery-tools"><label className="employee-location">Your current area<input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Enter area to sort nearby orders" /></label><div className="delivery-tabs"><button className={deliveryView === 'all' ? 'active' : ''} onClick={() => setDeliveryView('all')}>All <span>{orders.length}</span></button><button className={deliveryView === 'available' ? 'active' : ''} onClick={() => setDeliveryView('available')}>Available <span>{orders.filter((item) => !item.deliveryId).length}</span></button><button className={deliveryView === 'mine' ? 'active' : ''} onClick={() => setDeliveryView('mine')}>Mine <span>{orders.filter((item) => item.deliveryId).length}</span></button></div></div>{filteredOrders.length ? <div className="employee-order-grid">{filteredOrders.map((order) => <article className={order.deliveryId ? 'my-delivery' : ''} key={order.id} role="button" tabIndex="0" onClick={() => setSelectedOrder(order)}><img src={order.pet.image} alt={order.pet.name} /><div><span>{order.deliveryId ? 'Your delivery' : 'Available'}</span><h3>{order.pet.name} × {order.quantity}</h3><p><b>Pickup:</b> {order.pet.sellerLocation}</p><p><b>Deliver:</b> {order.location}</p><small>{order.customerName} · {order.phone}</small><strong>{order.total === 0 ? 'Adoption' : `৳${order.total.toLocaleString()}`}</strong></div><div className="delivery-card-actions">{order.deliveryId ? <button className="cancel-delivery" onClick={(event) => { event.stopPropagation(); cancelDelivery(order.id) }}>Cancel delivery</button> : <button onClick={(event) => { event.stopPropagation(); acceptDelivery(order.id) }}>Choose delivery</button>}<small>Click card for details</small></div></article>)}</div> : <div className="employee-empty-orders"><span>📦</span><h3>No orders in this list</h3></div>}</>}
    {role === 'verification' && <ApplicationTable applications={applications.filter((item) => item.role === 'DELIVERY')} credentials={credentials} onReview={updateApplication} />}
    {role === 'admin' && <><div className="admin-stats"><div><span>Total revenue</span><strong>৳{revenue.toLocaleString()}</strong></div><div><span>Orders</span><strong>{orders.length}</strong></div><div><span>Applications</span><strong>{applications.length}</strong></div><div><span>Pet listings</span><strong>{pets.length}</strong></div></div><section className="admin-approval"><h2>Verification Officer applications</h2><ApplicationTable applications={applications.filter((item) => item.role === 'VERIFICATION')} credentials={credentials} onReview={updateApplication} /></section><section className="admin-search"><h2>Search people and records</h2><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, NID or email" />{search && <div>{results.map((item) => <p key={item.id}><strong>{item.name}</strong><span>{item.role || item.type} · {item.email || ''}</span></p>)}</div>}</section></>}
  </main>{selectedOrder && <DeliveryModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onCancel={selectedOrder.deliveryId ? () => cancelDelivery(selectedOrder.id) : null} />}<TermsSection /><SiteFooter /></div>
}

function ApplicationTable({ applications, credentials, onReview }) {
  return <div className="employee-table"><div className="employee-table-head"><span>Applicant</span><span>Details</span><span>Status / credentials</span><span>Action</span></div>{applications.map((item) => <div className="employee-table-row" key={item.id}><span><strong>{item.name}</strong><small>{item.email}</small></span><span><small>NID {item.nidNumber}</small><small>{item.location} · {item.petExperience}</small></span><span><b>{item.status}</b>{credentials.id === item.id && <small>{credentials.email} / {credentials.password}</small>}</span><span>{item.status === 'PENDING' && <><button onClick={() => onReview(item.id, 'APPROVED')}>Approve</button><button onClick={() => onReview(item.id, 'REJECTED')}>Reject</button></>}</span></div>)}</div>
}

function DeliveryModal({ order, onClose, onCancel }) {
  return <div className="seller-order-backdrop" onClick={onClose}><section className="seller-order-modal delivery-detail-modal" onClick={(event) => event.stopPropagation()}><button className="pet-modal-close" onClick={onClose}>×</button><div className="seller-order-hero"><img src={order.pet.image} alt={order.pet.name} /><div><span className="notification-status">{order.deliveryId ? 'Booked by you' : 'Available delivery'}</span><h2>{order.pet.name} × {order.quantity}</h2><p>Order #{order.id}</p></div></div><div className="seller-order-body"><h3>From · Pickup</h3><div className="seller-detail-grid"><div><span>Pickup address</span><strong>{order.pet.sellerLocation}</strong></div></div><h3>To · Delivery</h3><div className="seller-detail-grid"><div><span>Customer</span><strong>{order.customerName}</strong></div><div><span>Email</span><strong>{order.buyerEmail}</strong></div><div><span>Phone</span><strong>{order.phone}</strong></div><div><span>Address</span><strong>{order.location}</strong></div></div><h3>Payment</h3><div className="seller-detail-grid"><div><span>Method</span><strong>{order.payment}</strong></div><div><span>Total</span><strong>৳{order.total.toLocaleString()}</strong></div></div>{onCancel && <button className="seller-order-done cancel-delivery-modal" onClick={onCancel}>Cancel this delivery</button>}</div></section></div>
}
