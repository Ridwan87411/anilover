import Brand from '../common/Brand.jsx'

export default function MarketplaceHeader({ user, favoritesCount, view, onChangeView, onOpenAccount, onLogout }) {
  const initials = user.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'AL'
  return <header className="market-header"><Brand link={false} /><nav aria-label="Buyer navigation"><button className={view === 'all' ? 'market-nav-active' : ''} type="button" onClick={() => onChangeView('all')}>All pets</button><button className={view === 'favorites' ? 'market-nav-active' : ''} type="button" onClick={() => onChangeView('favorites')}>Favorites <span className="nav-count">{favoritesCount}</span></button></nav><div className="buyer-profile">{user.photo ? <span className="header-photo"><img src={user.photo} alt="" /></span> : <span>{initials}</span>}<button className="account-trigger" type="button" onClick={onOpenAccount} aria-label="Open my account"><strong>{user.name}</strong><small>My account</small></button><button className="logout-button" type="button" onClick={onLogout}>Log out</button></div></header>
}
