const petTypes = ['All', 'Dog', 'Cat', 'Rabbit', 'Bird', 'Fish']

export default function MarketplaceToolbar({ search, type, vaccinatedOnly, resultCount, onSearch, onType, onVaccinatedOnly }) {
  return <section className="market-toolbar" aria-label="Pet filters"><label className="pet-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search by name, type or quality" /></label><label>Pet type<select value={type} onChange={(event) => onType(event.target.value)}>{petTypes.map((item) => <option key={item}>{item}</option>)}</select></label><label className="vaccine-filter"><input type="checkbox" checked={vaccinatedOnly} onChange={(event) => onVaccinatedOnly(event.target.checked)} /><span></span>Fully vaccinated only</label><p><strong>{resultCount}</strong> pets found</p></section>
}
