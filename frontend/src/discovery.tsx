import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, ButtonLink, Icon } from './ui/material'
import { Load, PhotoImage, useResource } from './shared'
import { defaultStartingLocation, duration, money, reviewPath, travellersFrom, type Destination, type Results, type Trip } from './model'

export function TravellerPicker({ value, change, capsules = false }: {
  value: number; change: (n: number) => void; capsules?: boolean
}) {
  return <div className={capsules ? 'traveller-picker traveller-picker-capsules' : 'traveller-picker'} role="group" aria-label="Travellers">
    <span>Travellers</span>
    <span className="traveller-stepper">
      <Button variant="icon" aria-label="Remove traveller" disabled={value <= 1} onClick={() => change(value - 1)}><Icon name="remove" /></Button>
      <output aria-live="polite">{value}</output>
      <Button variant="icon" aria-label="Add traveller" disabled={value === 2147483647} onClick={() => change(value + 1)}><Icon name="add" /></Button>
    </span>
  </div>
}

export function StartingLocationPicker({ options, value, change, disabled, allowAny }: {
  options: string[]; value: string; change: (location: string) => void; disabled?: boolean; allowAny?: boolean
}) {
  return <label>Starting location
    <select value={value} disabled={disabled} onChange={(event) => change(event.target.value)}>
      {allowAny && <option value="">Any starting location</option>}
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>
}

function SearchForm({ initial, count, initialLocation = defaultStartingLocation, submit }: {
  initial?: string; count?: number; initialLocation?: string
  submit: (value: string, destination: string, count: number, startingLocation: string) => void
}) {
  const [value, setValue] = useState(initial ?? '')
  const [selected, setSelected] = useState('')
  const [travellers, setTravellers] = useState(count ?? 1)
  const [startingLocation, setStartingLocation] = useState(initialLocation)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(-1)
  const id = useId()
  const resource = useResource<Destination[]>(open ? '/destinations?' + new URLSearchParams({q:value}) : null)
  const locations = useResource<string[]>('/starting-locations')
  const options = [...new Set([...(locations.data ?? []), startingLocation].filter(Boolean))]
  const suggestions = resource.data ?? []
  function pick(destination: Destination) {
    setValue(destination.name); setSelected(destination.slug); setOpen(false); setIndex(-1)
  }
  function onSubmit(event: FormEvent) {
    event.preventDefault()
    setOpen(false)
    submit(value.trim(), selected, travellers, startingLocation)
  }
  return <form className="search-panel" onSubmit={onSubmit} role="search" aria-label="Find travel packages">
    <StartingLocationPicker options={options} value={startingLocation} change={setStartingLocation} allowAny />
    <div className="destination-search">
      <label htmlFor={id}>Destination</label>
      <div className="destination-input"><Icon name="search" /><input id={id} placeholder="Where would you like to go?"
        value={value} role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={open}
        aria-controls={id + '-options'} aria-activedescendant={open && index >= 0 && suggestions[index] ? id + '-' + index : undefined}
        onFocus={() => setOpen(true)}
        onBlur={() => { setOpen(false); setIndex(-1) }}
        onChange={(event) => { setValue(event.target.value); setSelected(''); setOpen(true); setIndex(-1) }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') { setOpen(false); setIndex(-1); return }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            if (suggestions.length) setIndex((previous) => Math.max(0, Math.min(suggestions.length - 1, previous + (event.key === 'ArrowDown' ? 1 : -1))))
          }
          if (event.key === 'Enter' && open && suggestions[index]) {
            event.preventDefault(); pick(suggestions[index])
          }
        }} /></div>
      <ul id={id + '-options'} role="listbox" aria-label="Destination suggestions" hidden={!open} className="suggestions">
        {suggestions.map((item, i) => <li role="option" id={id + '-' + i} aria-selected={i === index}
          key={item.id} onMouseDown={(event) => event.preventDefault()} onClick={() => pick(item)}>
          {item.name}<span>{item.region}</span>
        </li>)}
        {resource.error && <li role="presentation">Suggestions unavailable. You can still search.</li>}
      </ul>
      {open && <span className="sr-only" aria-live="polite">{suggestions.length} suggestions</span>}
    </div>
    <TravellerPicker value={travellers} change={setTravellers} />
    <Button type="submit" className="search-action"><Icon name="search" slot="icon" />Search</Button>
  </form>
}

export function TripCard({ trip, count, startingLocation }: { trip: Trip; count?: number; startingLocation?: string }) {
  const eligible = count === undefined || count >= trip.minimum
  const detailParams = new URLSearchParams()
  if (count) detailParams.set('travellers',String(count))
  if (startingLocation) detailParams.set('startingLocation',startingLocation)
  const detailPath = '/packages/' + trip.slug + (detailParams.size ? '?' + detailParams : '')
  return <article className="trip-card">
    <Link className="trip-photo" to={detailPath} aria-label={trip.name}>
      <PhotoImage src={trip.imageUrl} alt="" />
    </Link>
    <div className="trip-content">
      <p className="meta">{trip.destination} · {duration(trip)}</p>
      <h3>{trip.name}</h3>
      <p>{trip.summary}</p>
      {trip.inclusions[0] && <p className="meta">Includes {trip.inclusions[0][0].toLowerCase() + trip.inclusions[0].slice(1)}</p>}
      <p className="meta trip-group-size"><Icon name="group" size={18} /><span>Minimum {trip.minimum} travellers</span></p>
      <p className="price"><strong>{money(trip.price)}</strong> <span>per person</span>
        {count !== undefined && eligible && <span className="group-total">{money(trip.price * count)} total</span>}
      </p>
      <div className="actions">
        <ButtonLink to={detailPath} variant="text">View details</ButtonLink>
        {eligible ? <ButtonLink to={reviewPath(trip.slug,count ?? trip.minimum,startingLocation)} variant="filled">Book now</ButtonLink>
          : <span className="meta">Increase group size to book</span>}
      </div>
    </div>
  </article>
}

const destinationOrder = ['ganpatipule', 'kolhapur', 'amba-ghat', 'dajipur']

export function Home() {
  const navigate = useNavigate()
  const destinations = useResource<Destination[]>('/destinations')
  const featured = useResource<Results>('/packages?featured=true')
  const carousel = useRef<HTMLDivElement>(null)
  const [scrollBounds, setScrollBounds] = useState({ previous: false, next: false })
  useEffect(() => {
    const element = carousel.current
    if (!element) return
    const sync = () => setScrollBounds({
      previous: element.scrollLeft > 2,
      next: element.scrollWidth - element.clientWidth - element.scrollLeft > 2,
    })
    const observer = new ResizeObserver(sync)
    observer.observe(element)
    sync()
    element.addEventListener('scroll',sync,{passive:true})
    return () => { observer.disconnect(); element.removeEventListener('scroll',sync) }
  }, [destinations.data])
  const ordered = [...destinations.data ?? []].sort((a,b) => {
    const rank = (slug: string) => destinationOrder.includes(slug) ? destinationOrder.indexOf(slug) : 4
    return rank(a.slug) - rank(b.slug)
  })
  function scroll(direction: number) {
    const element = carousel.current
    if (element) element.scrollBy({ left: direction * element.clientWidth * 0.75,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  return <>
    <section className="container hero" aria-labelledby="hero-title">
      <div className="hero-intro">
        <h1 id="hero-title">Somewhere worth going.</h1>
      </div>
      <PhotoImage src="/images/amba-ghat.webp" alt="Sunlit green hills at Amba Ghat in the Western Ghats" eager className="hero-image" sizes="(max-width: 1440px) 100vw, 1440px" />
      <div className="hero-search"><SearchForm submit={(value, destination, travellers, startingLocation) => {
        const query = new URLSearchParams({travellers: String(travellers)})
        if (startingLocation) query.set('startingLocation',startingLocation)
        if (destination) query.set('destination',destination)
        else if (value) query.set('q',value)
        navigate('/packages?' + query)
      }} /></div>
    </section>
    <section className="container section" id="destinations" aria-labelledby="destination-title">
      <div className="section-header"><div><h2 id="destination-title">Find your kind of escape</h2></div>
        <div className="actions carousel-controls" hidden={!scrollBounds.previous && !scrollBounds.next}>
          <Button variant="icon" aria-label="Previous destinations" disabled={!scrollBounds.previous} onClick={() => scroll(-1)}><Icon name="west" /></Button>
          <Button variant="icon" aria-label="Next destinations" disabled={!scrollBounds.next} onClick={() => scroll(1)}><Icon name="east" /></Button>
        </div>
      </div>
      <Load resource={destinations}>
        <div className="destination-strip" ref={carousel} tabIndex={0} aria-label="Destinations" onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); scroll(event.key === 'ArrowRight' ? 1 : -1) }
        }}>
          {ordered.map((item) => <article key={item.id} className="destination-tile">
            <Link to={'/packages?destination=' + item.slug}>
              <PhotoImage src={item.imageUrl} alt={item.imageAlt} sizes="(max-width: 599px) 65vw, 25vw" />
              <h3>{item.name}<Icon name="arrow_outward" /></h3>
            </Link>
            <p>{item.summary}</p>
          </article>)}
        </div>
      </Load>
    </section>
    <section className="section band" aria-labelledby="featured-title"><div className="container">
      <div className="section-header"><h2 id="featured-title">Trips to get you started</h2><Link className="text-action" to="/packages">Browse all packages</Link></div>
      <Load resource={featured}>
        <div className="trip-grid">{featured.data?.items.map((trip) => <TripCard key={trip.id} trip={trip} />)}</div>
        {featured.data?.items.length === 0 && <p>Featured trips will appear here as they are added.</p>}
      </Load>
    </div></section>
    <section className="section container" aria-labelledby="works-title">
      <h2 id="works-title">How Waypoint works</h2>
      <ol className="steps">
        <li><Icon name="explore" /><div><h3>Find a destination</h3><p>Browse the coast, hills, forests and heritage towns.</p></div></li>
        <li><Icon name="group" /><div><h3>Choose a package</h3><p>Check the group minimum, itinerary and full price before booking.</p></div></li>
        <li><Icon name="task_alt" /><div><h3>Pay and get confirmed</h3><p>Follow the payment instructions in Google Forms. An administrator reviews the payment before confirming.</p></div></li>
      </ol>
    </section>
    <section className="band trust"><div className="container">
      <h2>Know what’s included</h2><p>Every package lists its price per traveller and included services. Your booking keeps the original price, and you can follow its status in My bookings.</p>
    </div></section>
  </>
}

const filterKeys = ['destination','minPrice','maxPrice','days','category','travellers','meals','accommodation','transportation']
const sorts = [
  ['', 'Recommended'], ['price-asc','Price: low to high'], ['price-desc','Price: high to low'],
  ['duration-asc','Duration: shortest first'], ['duration-desc','Duration: longest first'], ['newest','Recently added'],
]

function FilterForm({ params, destinations, categories, apply, clear }: {
  params: URLSearchParams; destinations: Destination[]; categories: string[]
  apply: (form: FormData) => void; clear: () => void
}) {
  return <form className="filters" onSubmit={(event) => { event.preventDefault(); apply(new FormData(event.currentTarget)) }}>
    <div className="section-header"><h2>Filters</h2><Button variant="text" onClick={clear}>Clear all</Button></div>
    <label>Destination<select key={destinations.length} name="destination" defaultValue={params.get('destination') ?? ''}>
      <option value="">All destinations</option>{destinations.map((item) => <option value={item.slug} key={item.id}>{item.name}</option>)}
    </select></label>
    <fieldset><legend>Price per person (₹)</legend><div className="form-pair">
      <label>From<input name="minPrice" type="number" min="0" step="0.01" defaultValue={params.get('minPrice') ?? ''} /></label>
      <label>To<input name="maxPrice" type="number" min="0" step="0.01" defaultValue={params.get('maxPrice') ?? ''} /></label>
    </div></fieldset>
    <label>Duration in days<input name="days" min="1" type="number" defaultValue={params.get('days') ?? ''} /></label>
    <label>Category<select key={categories.length} name="category" defaultValue={params.get('category') ?? ''}>
      <option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}
    </select></label>
    <label>Group size<input name="travellers" type="number" min="1" defaultValue={params.get('travellers') ?? ''} /></label>
    <fieldset><legend>Included services</legend>
      {['meals','accommodation','transportation'].map((key) => <label className="check" key={key}>
        <input name={key} type="checkbox" value="true" defaultChecked={params.get(key) === 'true'} />{key[0].toUpperCase() + key.slice(1)}
      </label>)}
    </fieldset>
    <Button type="submit">Apply filters</Button>
  </form>
}

export function Packages() {
  const [params, setParams] = useSearchParams()
  const query = params.toString()
  const trips = useResource<Results>('/packages?' + query)
  const destinations = useResource<Destination[]>('/destinations')
  const categories = useResource<string[]>('/package-categories')
  const dialog = useRef<HTMLDialogElement>(null)
  const selected = destinations.data?.find((d) => d.slug === params.get('destination'))
  const count = params.has('travellers') ? travellersFrom(params) : undefined
  const startingLocation = params.get('startingLocation') ?? ''
  function update(change: (next: URLSearchParams) => void, resetPage = true) {
    const next = new URLSearchParams(params)
    if (resetPage) next.delete('page')
    change(next); setParams(next)
  }
  const filterProps = {
    params, destinations: destinations.data ?? [], categories: categories.data ?? [],
    apply: (form: FormData) => { update((next) => filterKeys.forEach((key) => {
      const value = form.get(key)?.toString()
      if (value) next.set(key, value); else next.delete(key)
    })); dialog.current?.close() },
    clear: () => { update((next) => [...filterKeys,'startingLocation'].forEach((key) => next.delete(key))); dialog.current?.close() },
  }
  return <div className="container section page">
    <h1>{selected ? `Trips to ${selected.name}` : 'Find a travel package'}</h1>
    <SearchForm key={query + selected?.name} initial={selected?.name ?? params.get('q') ?? ''} count={count}
      initialLocation={startingLocation} submit={(value, destination, travellers, location) => update((next) => {
        next.delete('destination'); next.delete('q')
        if (location) next.set('startingLocation',location); else next.delete('startingLocation')
        if (destination || (selected && value === selected.name)) next.set('destination',destination || selected!.slug)
        else if (value) next.set('q',value)
        next.set('travellers', String(travellers))
      })} />
    <div className="results-layout">
      <aside className="desktop-filters"><FilterForm key={query} {...filterProps} /></aside>
      <section aria-label="Package results">
        <div className="results-toolbar">
          <p aria-live="polite">{trips.data ? `${trips.data.total} ${trips.data.total === 1 ? 'package' : 'packages'}` : 'Packages'}
            {count !== undefined && ` · ${count} ${count === 1 ? 'traveller' : 'travellers'}`}</p>
          <div className="actions">
            <Button variant="outlined" className="open-filters" onClick={() => dialog.current?.showModal()}><Icon name="tune" slot="icon" />Filters</Button>
            <label className="sort">Sort<select value={params.get('sort') ?? ''} onChange={(e) => update((next) => {
              if (e.target.value) next.set('sort',e.target.value); else next.delete('sort')
            })}>{sorts.map(([value,label]) => <option key={label} value={value}>{label}</option>)}</select></label>
          </div>
        </div>
        <div className="quick-filters" aria-label="Quick filters">
          {(['meals','accommodation','transportation'] as const).map((key) => {
            const active = params.get(key) === 'true'
            return <md-filter-chip key={key} label={key[0].toUpperCase() + key.slice(1)} selected={active}
              onClick={() => update((next) => active ? next.delete(key) : next.set(key,'true'))} />
          })}
        </div>
        <dialog ref={dialog} className="filter-dialog" aria-label="Package filters">
          <div className="dialog-close"><Button variant="icon" aria-label="Close filters" onClick={() => dialog.current?.close()}><Icon name="close" /></Button></div>
          <FilterForm key={query} {...filterProps} />
        </dialog>
        <Load resource={trips}>
          {trips.data?.items.length === 0 && <div className="empty">
            <Icon name="search_off" size={40} /><h2>No packages match</h2>
            <p>{count === 1 ? 'Packages may require two or more travellers. Try clearing the group size to browse all packages.' : 'Try a different destination or remove a filter.'}</p>
            <Button variant="filled" onClick={() => setParams({})}>Clear search and filters</Button>
          </div>}
          <div className="trip-grid results-grid">{trips.data?.items.map((trip) =>
            <TripCard key={trip.id} trip={trip} count={count}
              startingLocation={trip.startingLocations.find((location) => location.toLowerCase() === startingLocation.toLowerCase())} />)}</div>
          {trips.data && trips.data.total > 12 && <div className="actions pagination">
            <Button variant="outlined" disabled={trips.data.page === 0}
              onClick={() => update((next) => next.set('page',String(trips.data!.page-1)),false)}>Previous page</Button>
            <Button variant="outlined" disabled={trips.data.total <= (trips.data.page+1)*12}
              onClick={() => update((next) => next.set('page',String(trips.data!.page+1)),false)}>Next page</Button>
          </div>}
        </Load>
      </section>
    </div>
  </div>
}

function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="detail-section"><h2>{title}</h2>{children}</section>
}

function TripDetails({ trip, initial, initialLocation }: { trip: Trip; initial?: number; initialLocation: string | null }) {
  const [count, setCount] = useState(initial ?? trip.minimum)
  const [startingLocation, setStartingLocation] = useState(
    trip.startingLocations.find((option) => option === initialLocation) ?? trip.startingLocations[0],
  )
  const eligible = count >= trip.minimum
  return <div className="container section page">
    <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/packages">Packages</Link><Icon name="chevron_right" />{trip.destination}</nav>
    <h1>{trip.name}</h1>
    <p className="intro">{trip.destination} · {duration(trip)} · {trip.category}</p>
    <PhotoImage src={trip.imageUrl} alt={trip.imageAlt} eager className="detail-cover" sizes="(max-width: 1440px) 100vw, 1440px" />
    {trip.gallery.length > 0 && <div className="gallery">{trip.gallery.map((photo) => <PhotoImage key={photo.url} src={photo.url} alt={photo.alt} />)}</div>}
    <div className="detail-layout">
      <div>
        <ContentSection title="About this trip"><p>{trip.description}</p></ContentSection>
        {trip.highlights.length > 0 && <ContentSection title="Highlights"><ul>{trip.highlights.map((item,i) => <li key={i}>{item}</li>)}</ul></ContentSection>}
        {trip.itinerary.length > 0 && <ContentSection title="Itinerary"><ol className="itinerary">{trip.itinerary.map((item,i) =>
          <li key={i}><h3>Day {i+1}</h3><p>{item}</p></li>)}</ol></ContentSection>}
        {trip.inclusions.length > 0 && <ContentSection title="What’s included"><ul>{trip.inclusions.map((item,i) => <li key={i}>{item}</li>)}</ul></ContentSection>}
        {trip.exclusions.length > 0 && <ContentSection title="What’s excluded"><ul>{trip.exclusions.map((item,i) => <li key={i}>{item}</li>)}</ul></ContentSection>}
        {([['Meals',trip.meals],['Accommodation',trip.accommodation],['Transportation',trip.transportation],
          ['Important information',trip.instructions],['Cancellation terms',trip.cancellation]] as const)
          .map(([title,body]) => body && <ContentSection key={title} title={title}><p>{body}</p></ContentSection>)}
      </div>
      <aside className="booking-summary">
        <p className="price"><strong>{money(trip.price)}</strong> per person</p>
        <p>Minimum {trip.minimum} travellers</p>
        <StartingLocationPicker options={trip.startingLocations} value={startingLocation} change={setStartingLocation} />
        <TravellerPicker value={count} change={setCount} />
        {!eligible && <p className="notice">This package requires at least {trip.minimum} travellers.</p>}
        <div className="booking-action"><p>Total <strong>{money(trip.price * count)}</strong></p>
          {eligible ? <ButtonLink variant="filled" to={reviewPath(trip.slug,count,startingLocation)}>Book now</ButtonLink> : <Button disabled>Book now</Button>}
        </div>
      </aside>
    </div>
  </div>
}

export function PackageDetail() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const trip = useResource<Trip>('/packages/' + encodeURIComponent(slug ?? ''))
  return <Load resource={trip}>{trip.data && <TripDetails key={slug} trip={trip.data}
    initial={params.has('travellers') ? travellersFrom(params) : undefined} initialLocation={params.get('startingLocation')} />}</Load>
}
