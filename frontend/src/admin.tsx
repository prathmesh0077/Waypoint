import { useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from './lib/api'
import { BookingFacts } from './customer'
import { date, defaultStartingLocation, duration, labels, money, type Booking, type Destination, type Status, type Trip } from './model'
import { ErrorNotice, json, Load, PhotoImage, StatusLabel, useResource } from './shared'
import { Button, ButtonLink, Icon } from './ui/material'

const adminSections = [['/admin','Overview','space_dashboard'],['/admin/packages','Packages','luggage'],
  ['/admin/destinations','Destinations','place'],['/admin/bookings','Bookings','event_note']]

export function AdminLayout() {
  return <div className="container admin-layout">
    <nav className="admin-nav" aria-label="Administration">{adminSections.map(([to,label,icon]) =>
      <NavLink key={to} to={to} end={to === '/admin'}><Icon name={icon} />{label}</NavLink>)}</nav>
    <div className="admin-content"><Outlet /></div>
  </div>
}

type DashboardData = {
  packages: number; published: number; destinations: number; pending: number; confirmed: number
  value: number; recent: Booking[]; queue: Booking[]
}
export function Dashboard() {
  const summary = useResource<DashboardData>('/admin/dashboard/summary')
  const data = summary.data
  return <div className="page">
    <h1>Administration</h1>
    <div className="actions"><ButtonLink variant="filled" to="/admin/packages/new">Add package</ButtonLink>
      <ButtonLink variant="outlined" to="/admin/destinations?new=1">Add destination</ButtonLink></div>
    <Load resource={summary}>{data && <>
      <dl className="metrics">
        {([['Packages',data.packages],['Published',data.published],['Destinations',data.destinations],
          ['Pending verification',data.pending],['Confirmed',data.confirmed],['Confirmed value',money(data.value)]])
          .map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <section className="detail-section"><h2>Pending verification</h2><BookingTable bookings={data.queue} /></section>
      <section className="detail-section"><h2>Recent bookings</h2><BookingTable bookings={data.recent} /></section>
    </>}</Load>
  </div>
}

function SearchToolbar({ children, submit }: { children: React.ReactNode; submit: (data: FormData) => void }) {
  return <form className="admin-filters" onSubmit={(event) => { event.preventDefault(); submit(new FormData(event.currentTarget)) }}>
    {children}<Button type="submit" variant="outlined">Apply</Button>
  </form>
}

function formParams(form: FormData) {
  return Object.fromEntries([...form.entries()].flatMap(([key,value]) => String(value).trim() ? [[key,String(value).trim()]] : []))
}

export function AdminPackages() {
  const [params,setParams] = useSearchParams()
  const packages = useResource<Trip[]>('/admin/packages?' + params)
  const destinations = useResource<Destination[]>('/admin/destinations')
  const [error,setError] = useState<string>()
  const [working,setWorking] = useState<string>()
  async function change(trip: Trip, archive = false) {
    setError(undefined); setWorking(trip.id)
    try {
      await api('/admin/packages/' + trip.id + (archive ? '/archive' : '/status'), archive
        ? {method:'PATCH'} : json('PATCH',{published:!trip.published}))
      packages.refresh()
    } catch (reason) { setError((reason as Error).message) }
    finally { setWorking(undefined) }
  }
  const archiveDialog = useRef<HTMLDialogElement>(null)
  const [target,setTarget] = useState<Trip>()
  return <div className="page">
    <div className="section-header"><h1>Packages</h1><ButtonLink to="/admin/packages/new" variant="filled">Add package</ButtonLink></div>
    <SearchToolbar key={params.toString()} submit={(data) => setParams(formParams(data))}>
      <label>Search by name<input name="q" type="search" defaultValue={params.get('q') ?? ''} /></label>
      <label>Destination<select name="destination" defaultValue={params.get('destination') ?? ''}>
        <option value="">All destinations</option>{destinations.data?.map((d) => <option key={d.id} value={d.slug}>{d.name}</option>)}
      </select></label>
      <label>Status<select name="state" defaultValue={params.get('state') ?? ''}><option value="">All statuses</option>
        <option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option>
      </select></label>
    </SearchToolbar>
    <ErrorNotice message={error} />
    <Load resource={packages}>
      {packages.data?.length === 0 && <p>No packages match.</p>}
      {packages.data && packages.data.length > 0 && <div className="table-scroll"><table><thead>
        <tr><th scope="col">Package</th><th scope="col">Price/person</th><th scope="col">Group</th><th scope="col">Duration</th>
          <th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
        {packages.data.map((trip) => <tr key={trip.id}>
          <th scope="row"><div className="table-package"><PhotoImage src={trip.imageUrl} alt="" /><Link to={`/admin/packages/${trip.id}/edit`}>{trip.name}</Link></div></th>
          <td>{money(trip.price)}</td><td>{trip.minimum}+</td><td>{duration(trip)}</td>
          <td>{trip.archived ? 'Archived' : trip.published ? 'Published' : 'Draft'}</td><td>{!trip.archived && <div className="actions">
            <Button variant="text" disabled={working === trip.id} onClick={() => change(trip)}>{trip.published ? 'Unpublish' : 'Publish'}</Button>
            <Button variant="text" disabled={working === trip.id} onClick={() => { setTarget(trip); archiveDialog.current?.showModal() }}>Archive</Button>
          </div>}</td>
        </tr>)}</tbody></table></div>}
    </Load>
    <dialog ref={archiveDialog} aria-labelledby="archive-title"><h2 id="archive-title">Archive package?</h2>
      <p>{target?.name} will be removed from public search. Existing bookings keep their details.</p>
      <div className="actions"><Button variant="text" onClick={() => archiveDialog.current?.close()}>Go back</Button>
        <Button variant="filled" onClick={() => { if (target) void change(target,true); archiveDialog.current?.close() }}>Archive package</Button></div>
    </dialog>
  </div>
}

type Uploaded = { id: string; url: string; alt: string }
async function upload(file: File, alt: string) {
  const data = new FormData()
  data.set('file',file); data.set('alt',alt)
  return api<Uploaded>('/admin/media/upload',{method:'POST',body:data})
}

function MediaInput({ label, image, onUpload, onRemove }: {
  label: string; image?: { url?: string; alt?: string }; onUpload: (image: Uploaded) => void; onRemove?: () => void
}) {
  const [file,setFile] = useState<File>()
  const [alt,setAlt] = useState('')
  const [error,setError] = useState<string>()
  const [busy,setBusy] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  async function submit() {
    if (!file || !alt.trim() || busy) return
    setBusy(true); setError(undefined)
    try {
      onUpload(await upload(file,alt.trim()))
      setFile(undefined); setAlt('')
      if (picker.current) picker.current.value = ''
    } catch (reason) { setError((reason as Error).message) }
    finally { setBusy(false) }
  }
  return <div className="media-editor">
    {image?.url && <PhotoImage src={image.url} alt={image.alt} />}
    <label>{label}<input ref={picker} type="file" accept="image/jpeg,image/png" onChange={(e) => setFile(e.target.files?.[0])} /></label>
    <label>Alternative text<input value={alt} maxLength={500} onChange={(e) => setAlt(e.target.value)} /></label>
    <div className="actions">
      <Button variant="outlined" onClick={submit} disabled={!file || !alt.trim() || busy}>{busy ? 'Uploading…' : 'Upload image'}</Button>
      {onRemove && <Button variant="text" onClick={onRemove}>Remove image</Button>}
    </div>
    <ErrorNotice message={error} />
  </div>
}

function RepeatField({ label, name, initial, itemLabel, limit = 50, maxLength = 1000, help }: {
  label: string; name: string; initial?: string[]; itemLabel?: string; limit?: number; maxLength?: number; help?: string
}) {
  const nextId = useRef(initial?.length ?? 0)
  const [items,setItems] = useState(() => initial?.map((value,id) => ({id,value})) ?? [])
  return <fieldset className="repeat"><legend>{label}</legend>
    {help && <p className="meta">{help}</p>}
    {items.map((item,i) => <div key={item.id} className="repeat-row">
      <label><span className="sr-only">{itemLabel ?? label} {i+1}</span><input name={name} defaultValue={item.value} maxLength={maxLength} /></label>
      <Button variant="icon" aria-label={`Remove ${label.toLowerCase()} item ${i+1}`} onClick={() => setItems(items.filter(({id}) => id !== item.id))}><Icon name="remove_circle" /></Button>
    </div>)}
    <Button variant="text" disabled={items.length >= limit} onClick={() => {
      const id = nextId.current++; setItems([...items,{id,value:''}])
    }}><Icon name="add" slot="icon" />{itemLabel ? 'Add ' + itemLabel.toLowerCase() : 'Add item'}</Button>
  </fieldset>
}

function PackageForm({ trip, destinations }: { trip?: Trip; destinations: Destination[] }) {
  const navigate = useNavigate()
  const [cover,setCover] = useState(trip?.coverId ? {id:trip.coverId,url:trip.imageUrl,alt:trip.imageAlt} : undefined)
  const [gallery,setGallery] = useState<Uploaded[]>(trip?.gallery.map((photo,i) => ({...photo,id:trip.galleryIds[i]})) ?? [])
  const [error,setError] = useState<string>()
  const [busy,setBusy] = useState(false)
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(undefined); setBusy(true)
    const form = new FormData(event.currentTarget)
    const rest = formParams(form)
    const payload: Record<string,unknown> = {
      ...rest, price:Number(rest.price), minimum:Number(rest.minimum), days:Number(rest.days), nights:Number(rest.nights),
      published:form.has('published'), featured:form.has('featured'), coverId:cover?.id, gallery:gallery.map((photo) => photo.id),
    }
    for (const name of ['highlights','inclusions','exclusions','itinerary','startingLocations']) {
      payload[name] = form.getAll(name).map((value) => String(value).trim()).filter(Boolean)
    }
    const locations = payload.startingLocations as string[]
    if (locations.length === 0 || new Set(locations.map((location) => location.toLowerCase())).size !== locations.length) {
      setError(locations.length === 0 ? 'Add at least one starting location.' : 'Enter each starting location only once.')
      setBusy(false)
      return
    }
    if (Number(rest.nights) > Number(rest.days)) { setError('Nights cannot exceed days.'); setBusy(false); return }
    try {
      await api('/admin/packages' + (trip ? '/' + trip.id : ''),json(trip ? 'PUT' : 'POST',payload))
      navigate('/admin/packages')
    } catch (reason) { setError((reason as Error).message) }
    finally { setBusy(false) }
  }
  return <form className="form-stack editor" onSubmit={save}>
    <fieldset><legend>Basic information</legend>
      <div className="form-pair">
        <label>Name<input name="name" required maxLength={160} defaultValue={trip?.name} /></label>
        <label>URL slug<input name="slug" required maxLength={140} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={trip?.slug} /></label>
        <label>Destination<select name="destinationId" required defaultValue={trip?.destinationId ?? ''}><option value="">Choose destination</option>
          {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label>Category<input name="category" required maxLength={100} defaultValue={trip?.category} /></label>
      </div>
      <label>Short summary<textarea name="summary" required maxLength={400} defaultValue={trip?.summary} /></label>
      <label>Description<textarea name="description" required maxLength={10000} defaultValue={trip?.description} /></label>
    </fieldset>
    <fieldset><legend>Pricing and group requirements</legend><div className="form-pair">
      <label>Price per person (₹)<input name="price" type="number" required min=".01" max="9999999999.99" step=".01" defaultValue={trip?.price} /></label>
      <label>Minimum travellers<input name="minimum" type="number" required min="1" max="2147483647" defaultValue={trip?.minimum ?? 2} /></label>
      <label>Days<input name="days" type="number" required min="1" max="365" defaultValue={trip?.days ?? 1} /></label>
      <label>Nights<input name="nights" type="number" required min="0" max="365" defaultValue={trip?.nights ?? 0} /></label>
    </div></fieldset>
    <RepeatField label="Eligible starting locations" name="startingLocations" itemLabel="Starting location"
      initial={trip?.startingLocations ?? [defaultStartingLocation]} limit={20} maxLength={120}
      help="Travellers can choose any location below. The first location is selected by default." />
    <fieldset><legend>Media</legend>
      <MediaInput label="Cover photo" image={cover} onUpload={setCover} onRemove={cover ? () => setCover(undefined) : undefined} />
      {!cover && <p className="meta">The destination photo is used when the package has no cover.</p>}
      <div className="gallery editor-gallery">{gallery.map((item) => <div key={item.id}>
        <PhotoImage src={item.url} alt={item.alt} />
        <Button variant="text" onClick={() => setGallery(gallery.filter((photo) => photo.id !== item.id))}>Remove photo</Button>
      </div>)}</div>
      {gallery.length < 12 && <MediaInput label="Gallery photo" onUpload={(photo) => setGallery([...gallery,photo])} />}
    </fieldset>
    <fieldset><legend>Package content</legend>
      {(['highlights','itinerary','inclusions','exclusions'] as const).map((key) =>
        <RepeatField key={key} name={key} label={key[0].toUpperCase()+key.slice(1)} initial={trip?.[key]} />)}
      {([['meals','Meals'],['accommodation','Accommodation'],['transportation','Transportation'],
        ['instructions','Important instructions'],['cancellation','Cancellation terms']] as const).map(([key,label]) =>
        <label key={key}>{label}<textarea name={key} maxLength={2000} defaultValue={trip?.[key]} /></label>)}
    </fieldset>
    <fieldset><legend>Publishing</legend>
      <label className="check"><input type="checkbox" name="published" defaultChecked={trip?.published} disabled={trip?.archived} />Published</label>
      <label className="check"><input type="checkbox" name="featured" defaultChecked={trip?.featured} />Featured on the homepage</label>
    </fieldset>
    <ErrorNotice message={error} />
    <div className="actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save package'}</Button>
      <ButtonLink to="/admin/packages">Cancel</ButtonLink></div>
  </form>
}

export function PackageEditor() {
  const { id } = useParams()
  const trip = useResource<Trip>(id ? '/admin/packages/'+id : null)
  const destinations = useResource<Destination[]>('/admin/destinations')
  return <div className="page"><h1>{id ? 'Edit package' : 'Add a package'}</h1>
    <Load resource={destinations}><Load resource={trip}>{destinations.data && (!id || trip.data) &&
      <PackageForm key={id ?? 'new'} trip={trip.data} destinations={destinations.data} />}</Load></Load>
  </div>
}

function DestinationForm({ item, close, saved }: { item?: Destination; close: () => void; saved: () => void }) {
  const [cover,setCover] = useState(item?.coverId ? {id:item.coverId,url:item.imageUrl,alt:item.imageAlt} : undefined)
  const [error,setError] = useState<string>()
  const [busy,setBusy] = useState(false)
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(undefined)
    const data = new FormData(event.currentTarget)
    try {
      await api('/admin/destinations' + (item ? '/'+item.id : ''),json(item ? 'PUT' : 'POST',{
        ...formParams(data), active:data.has('active'), coverId:cover?.id,
      }))
      saved()
    } catch (reason) { setError((reason as Error).message) }
    finally { setBusy(false) }
  }
  return <form className="form-stack editor" onSubmit={save}>
    <h2>{item ? 'Edit ' + item.name : 'Add a destination'}</h2>
    <div className="form-pair">
      <label>Name<input name="name" maxLength={120} required defaultValue={item?.name} /></label>
      <label>URL slug<input name="slug" maxLength={120} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={item?.slug} /></label>
    </div>
    <label>Region<input name="region" maxLength={120} required defaultValue={item?.region ?? 'Maharashtra'} /></label>
    <label>Summary<textarea name="summary" maxLength={400} required defaultValue={item?.summary} /></label>
    <label>Description<textarea name="description" maxLength={6000} defaultValue={item?.description} /></label>
    <MediaInput label="Destination photo" image={cover ?? (item && {url:item.imageUrl,alt:item.imageAlt})} onUpload={setCover}
      onRemove={cover ? () => setCover(undefined) : undefined} />
    <label className="check"><input type="checkbox" name="active" defaultChecked={item?.active ?? true} />Active</label>
    <ErrorNotice message={error} />
    <div className="actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save destination'}</Button>
      <Button variant="text" onClick={close}>Cancel</Button></div>
  </form>
}

export function AdminDestinations() {
  const list = useResource<Destination[]>('/admin/destinations')
  const [params,setParams] = useSearchParams()
  const edit = params.get('edit')
  const [error,setError] = useState<string>()
  async function status(item: Destination) {
    setError(undefined)
    try {
      await api('/admin/destinations/'+item.id+'/status',json('PATCH',{active:!item.active}))
      list.refresh()
    } catch (reason) { setError((reason as Error).message) }
  }
  const item = list.data?.find((d) => d.id === edit)
  return <div className="page"><div className="section-header"><h1>Destinations</h1>
    <Button variant="filled" onClick={() => setParams({new:'1'})}>Add destination</Button></div>
    <ErrorNotice message={error} />
    <Load resource={list}>
      {(item || params.has('new')) && <DestinationForm key={item?.id ?? 'new'} item={item}
        close={() => setParams({})} saved={() => { setParams({}); list.refresh() }} />}
      <div className="table-scroll"><table><thead><tr><th scope="col">Destination</th><th scope="col">Region</th>
        <th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>
        {list.data?.map((d) => <tr key={d.id}><th scope="row">{d.name}</th><td>{d.region}</td>
          <td>{d.active ? 'Active' : 'Inactive'}</td><td><div className="actions">
            <Button variant="text" onClick={() => setParams({edit:d.id})}>Edit</Button>
            <ButtonLink to={'/admin/packages?destination='+d.slug}>View packages</ButtonLink>
            <Button variant="text" onClick={() => status(d)}>{d.active ? 'Deactivate' : 'Activate'}</Button>
          </div></td></tr>)}
      </tbody></table></div>
    </Load>
  </div>
}

function BookingTable({ bookings }: { bookings: Booking[] }) {
  if (!bookings.length) return <p>No bookings to display.</p>
  return <div className="table-scroll"><table><thead><tr><th scope="col">Booking</th>
    <th scope="col">Customer</th><th scope="col">Travellers</th><th scope="col">Expected payment</th>
    <th scope="col">Created</th><th scope="col">Status</th></tr></thead><tbody>
    {bookings.map((b) => <tr key={b.reference}>
      <th scope="row"><Link to={'/admin/bookings/'+b.reference}>{b.reference}</Link><div className="meta">{b.packageName}</div></th>
      <td>{b.customerName}<div className="meta">{b.customerEmail}</div></td>
      <td>{b.travellers}</td><td>{money(b.total)}</td><td>{date(b.createdAt)}</td><td><StatusLabel status={b.status} /></td>
    </tr>)}
  </tbody></table></div>
}

export function AdminBookings() {
  const [params,setParams] = useSearchParams()
  const bookings = useResource<Booking[]>('/admin/bookings?' + params)
  const destinations = useResource<Destination[]>('/admin/destinations')
  const packages = useResource<Trip[]>('/admin/packages')
  return <div className="page"><h1>Bookings</h1>
    <SearchToolbar key={params.toString()} submit={(data) => setParams(formParams(data))}>
      <label>Reference, name or email<input name="q" type="search" defaultValue={params.get('q') ?? ''} /></label>
      <label>Status<select name="status" defaultValue={params.get('status') ?? ''}>
        <option value="">All statuses</option>{Object.entries(labels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Destination<select name="destinationId" defaultValue={params.get('destinationId') ?? ''}>
        <option value="">All destinations</option>{destinations.data?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      <label>Package<select name="packageId" defaultValue={params.get('packageId') ?? ''}>
        <option value="">All packages</option>{packages.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <label>Sort<select name="oldest" defaultValue={params.get('oldest') ?? ''}><option value="">Newest first</option><option value="true">Oldest first</option></select></label>
    </SearchToolbar>
    <Load resource={bookings}>{bookings.data && <BookingTable bookings={bookings.data} />}</Load>
  </div>
}

export function AdminBookingDetail() {
  const { reference } = useParams()
  const resource = useResource<Booking>('/admin/bookings/' + reference)
  const [next,setNext] = useState<Status>()
  const dialog = useRef<HTMLDialogElement>(null)
  const [error,setError] = useState<string>()
  const [busy,setBusy] = useState(false)
  const booking = resource.data
  const permitted: Status[] = booking?.status === 'PENDING_PAYMENT' ? ['CONFIRMED','REJECTED','CANCELLED']
    : booking?.status === 'CONFIRMED' ? ['CANCELLED'] : []
  const actions: Partial<Record<Status,string>> = {CONFIRMED:'Confirm booking',REJECTED:'Reject booking',CANCELLED:'Cancel booking'}
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(undefined); setBusy(true)
    const form = new FormData(event.currentTarget)
    try {
      await api('/admin/bookings/'+reference+'/status',json('PATCH',{
        status:next, verified:form.has('verified'), reason:form.get('reason'), transactionReference:form.get('transactionReference'), notes:form.get('notes'),
      }))
      dialog.current?.close(); resource.refresh()
    } catch (reason) { setError((reason as Error).message) }
    finally { setBusy(false) }
  }
  return <div className="page"><Link to="/admin/bookings">Back to bookings</Link>
    <Load resource={resource}>{booking && <>
      <h1>{booking.packageName}</h1><p>{booking.destination}</p><StatusLabel status={booking.status} />
      <BookingFacts booking={booking} />
      {booking.transactionReference && <p>Transaction reference · {booking.transactionReference}</p>}
      {booking.notes && <p>Verification notes · {booking.notes}</p>}
      {booking.verifiedAt && <p>Verified on {date(booking.verifiedAt)}</p>}
      <div className="actions">{permitted.map((action) => <Button key={action} variant={action === 'CONFIRMED' ? 'filled' : 'outlined'}
        onClick={() => { setNext(action); setError(undefined); dialog.current?.showModal() }}>{actions[action]}</Button>)}</div>
      <section className="detail-section"><h2>Status history</h2>
        <ol className="timeline">{booking.history?.map((item,i) => <li key={i}><StatusLabel status={item.newStatus} />
          <p>{item.changedBy} · {date(item.createdAt)}</p>{item.reason && <p>{item.reason}</p>}</li>)}</ol>
      </section>
    </>}</Load>
    <dialog ref={dialog} aria-labelledby="status-title" onClose={() => setNext(undefined)}>
      {next && <form className="form-stack" onSubmit={save}>
        <h2 id="status-title">{actions[next]}</h2>
        {next === 'CONFIRMED' ? <>
          <p>Compare the booking reference, receipt, actual payment received and expected total of {money(booking?.total ?? 0)}.</p>
          <label className="check"><input type="checkbox" name="verified" required />I verified the receipt and received amount.</label>
          <label>Transaction reference<input name="transactionReference" maxLength={150} /></label>
          <label>Verification notes<textarea name="notes" maxLength={2000} /></label>
        </> : <>
          <p>{next === 'CANCELLED' ? 'Handle any applicable refund separately.' : 'The customer will see the updated status.'}</p>
          <label>Reason<textarea name="reason" maxLength={1000} required={booking?.status === 'CONFIRMED'} /></label>
        </>}
        <ErrorNotice message={error} />
        <div className="actions"><Button variant="text" onClick={() => dialog.current?.close()}>Go back</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : actions[next]}</Button></div>
      </form>}
    </dialog>
  </div>
}
