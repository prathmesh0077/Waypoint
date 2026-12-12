import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiProblem } from './lib/api'
import { Button, ButtonLink, Icon } from './ui/material'
import { ErrorNotice, json, Load, PhotoImage, StatusLabel, useResource } from './shared'
import { useSession } from './session'
import { StartingLocationPicker, TravellerPicker } from './discovery'
import { date, money, travellersFrom, type Account, type Booking, type Payment } from './model'

export function Login({ register = false }: { register?: boolean }) {
  const { account, setAccount } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const candidate: unknown = location.state?.next
  const travellerNext = typeof candidate === 'string' &&
    /^\/(?:book|account|bookings(?:\/[\w-]+)?)(?:[?#]|$)/.test(candidate) ? candidate : '/'
  const nextFor = (role: Account['role']) => role === 'ADMIN' ? '/admin' : travellerNext
  if (account) return <Navigate to={nextFor(account.role)} replace />
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const values = new FormData(event.currentTarget)
    const credentials = { email: String(values.get('email')).trim(), password: values.get('password') }
    setPending(true); setError(undefined)
    try {
      if (register) await api('/auth/register',json('POST',{...credentials,displayName:values.get('name')}))
      const result = await api<Account>('/auth/login',json('POST',credentials))
      setAccount(result); navigate(nextFor(result.role),{ replace: true })
    } catch (reason) { setError((reason as Error).message) }
    finally { setPending(false) }
  }
  return <div className="container section page"><div className="narrow">
    <h1>{register ? 'Create your account' : 'Sign in to Waypoint'}</h1>
    <form className="form-stack" onSubmit={submit}>
      {register && <label>Full name<input name="name" required maxLength={120} autoComplete="name" /></label>}
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={register ? 12 : undefined} maxLength={72}
        autoComplete={register ? 'new-password' : 'current-password'} /></label>
      {register && <p className="meta">Use at least 12 characters.</p>}
      <ErrorNotice message={error} />
      <div><Button type="submit" disabled={pending}>{pending ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</Button></div>
    </form>
    <p>{register ? 'Already have an account? ' : 'New to Waypoint? '}
      <Link to={register ? '/login' : '/register'} state={{ next: travellerNext }}>{register ? 'Sign in' : 'Create an account'}</Link></p>
  </div></div>
}

type Review = {
  packageName: string; destination: string; travellers: number; price: number; total: number; terms?: string
  startingLocations: string[]
}

export function ReviewBooking() {
  const [params] = useSearchParams()
  const slug = params.get('slug') ?? ''
  const [count, setCount] = useState(travellersFrom(params))
  const [selectedLocation, setSelectedLocation] = useState(params.get('startingLocation'))
  const { account } = useSession()
  const quote = useResource<Review>(slug ? '/bookings/review?' + new URLSearchParams({slug,travellers:String(count)}) : null)
  const options = quote.data?.startingLocations ?? []
  const startingLocation = selectedLocation && options.includes(selectedLocation) ? selectedLocation : options[0]
  const backParams = new URLSearchParams({ travellers: String(count) })
  if (startingLocation) backParams.set('startingLocation',startingLocation)
  const [error,setError] = useState<string>()
  const [pending,setPending] = useState(false)
  const key = useRef<string | null>(null)
  const navigate = useNavigate()
  async function create() {
    if (!quote.data || !startingLocation || pending) return
    setPending(true); setError(undefined)
    try {
      if (!key.current) key.current = crypto.randomUUID()
      const booking = await api<Booking>('/bookings',json('POST',{
        slug, travellers: count, startingLocation, expectedPrice: quote.data.price, idempotencyKey: key.current,
      }))
      navigate('/bookings/' + booking.reference,{replace:true})
    } catch (reason) {
      setError((reason as Error).message)
      if (reason instanceof ApiProblem && ['PRICE_CHANGED','STARTING_LOCATION_UNAVAILABLE'].includes(reason.code)) {
        key.current = null
        quote.refresh()
      }
    } finally { setPending(false) }
  }
  return <div className="container section page"><div className="narrow">
    <Link to={slug ? '/packages/' + slug + '?' + backParams : '/packages'}>Back to package</Link>
    <h1>Review your booking</h1>
    <TravellerPicker capsules value={count} change={(value) => {
      if (pending) return
      key.current = null; setCount(value); setError(undefined)
    }} />
    <Load resource={quote}>
      {quote.data && <>
        <h2>{quote.data.packageName}</h2><p>{quote.data.destination}</p>
        {selectedLocation && !options.includes(selectedLocation) &&
          <p className="notice">Your previous starting location is unavailable. Check the available options.</p>}
        <StartingLocationPicker options={options} value={startingLocation} disabled={pending} change={(value) => {
          key.current = null
          setSelectedLocation(value)
          setError(undefined)
        }} />
        <dl className="facts"><div><dt>Traveller</dt><dd>{account?.displayName}</dd></div>
          <div><dt>Email</dt><dd>{account?.email}</dd></div>
          <div><dt>Price per person</dt><dd>{money(quote.data.price)}</dd></div>
          <div className="fact-total"><dt>Total payable</dt><dd>{money(quote.data.total)}</dd></div>
        </dl>
        {quote.data.terms && <p>{quote.data.terms}</p>}
        <p>Save your booking to get a reference. After you pay through Google Forms, an administrator will verify the payment.</p>
        <Button variant="filled" onClick={create} disabled={pending}>{pending ? 'Saving…' : 'Save booking and continue'}</Button>
      </>}
    </Load>
    <ErrorNotice message={error} />
  </div></div>
}

export function BookingList() {
  const list = useResource<Booking[]>('/bookings')
  return <div className="container section page">
    <h1>My bookings</h1>
    <Load resource={list}>
      {list.data?.length === 0 && <div className="empty"><Icon name="luggage" size={40} /><h2>No bookings yet</h2>
        <ButtonLink variant="filled" to="/packages">Browse packages</ButtonLink></div>}
      <div className="booking-list">{list.data?.map((item) => <article className="booking-row" key={item.reference}>
        <PhotoImage src={item.imageUrl} alt="" />
        <div><h2><Link to={'/bookings/' + item.reference}>{item.packageName}</Link></h2>
          <p>{item.destination} · {item.travellers} travellers · {money(item.total)}</p>
          {item.startingLocation && <p className="meta">Starts in {item.startingLocation}</p>}
          <p className="meta">{item.reference} · {date(item.createdAt)}</p></div>
        <StatusLabel status={item.status} />
      </article>)}</div>
    </Load>
  </div>
}

export function BookingFacts({ booking }: { booking: Booking }) {
  return <dl className="facts">
    <div><dt>Booking reference</dt><dd>{booking.reference}</dd></div>
    <div><dt>Created</dt><dd>{date(booking.createdAt)}</dd></div>
    <div><dt>Customer</dt><dd>{booking.customerName}</dd></div>
    <div><dt>Email</dt><dd>{booking.customerEmail}</dd></div>
    <div><dt>Travellers</dt><dd>{booking.travellers}</dd></div>
    {booking.startingLocation && <div><dt>Starting location</dt><dd>{booking.startingLocation}</dd></div>}
    <div><dt>Price per person</dt><dd>{money(booking.price)}</dd></div>
    <div className="fact-total"><dt>Total</dt><dd>{money(booking.total)}</dd></div>
  </dl>
}

function PaymentPanel({ reference }: { reference: string }) {
  const link = useResource<Payment>('/bookings/' + reference + '/payment-link')
  const [copy, setCopy] = useState('')
  return <section className="payment-panel">
    <h2>Continue to payment</h2>
    <div className="actions"><code>{reference}</code><Button aria-label="Copy booking reference" variant="text" onClick={async () => {
      try { await navigator.clipboard.writeText(reference); setCopy('Reference copied.') }
      catch { setCopy('Select the reference and copy it manually.') }
    }}><Icon name="content_copy" slot="icon" />Copy</Button></div>
    <span role="status">{copy}</span>
    <Load resource={link}>
      {link.data?.url ? <><p>{link.data.prefilled ? 'Check the prefilled booking reference in the form.' : 'Enter the booking reference in the payment form.'} Your booking stays pending until the payment has been verified.</p>
        {link.data.contactPrefilled && <p className="meta">Your profile contact number will be included in the Google Form link.</p>}
        {link.data.contactFieldConfigured && !link.data.contactPrefilled &&
          <p className="meta"><Link to="/account" state={{ returnReference: reference }}>Add a contact number</Link> to prefill the Contact field.</p>}
        <a className="filled-link" href={link.data.url} target="_blank" rel="noopener noreferrer">Continue to payment <Icon name="open_in_new" /><span className="sr-only">(opens in a new tab)</span></a></>
        : link.data && <p>Online payment has not been configured. Keep your reference and check this booking again later.</p>}
    </Load>
  </section>
}

export function BookingDetail() {
  const { reference } = useParams()
  const resource = useResource<Booking>('/bookings/' + reference)
  const booking = resource.data
  return <div className="container section page"><div className="narrow">
    <Link to="/bookings">Back to My bookings</Link>
    <Load resource={resource}>{booking && <>
      <h1>{booking.packageName}</h1><p>{booking.destination}</p>
      <StatusLabel status={booking.status} />
      {booking.reason && <p>{booking.reason}</p>}
      <BookingFacts booking={booking} />
      {booking.terms && <p>{booking.terms}</p>}
      {booking.status === 'PENDING_PAYMENT' && <PaymentPanel reference={booking.reference} />}
    </>}</Load>
  </div></div>
}

export function AccountPage() {
  const { account, setAccount } = useSession()
  const [contact, setContact] = useState(account?.contactNumber ?? '')
  const [error, setError] = useState<string>()
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState(false)
  const reference: unknown = useLocation().state?.returnReference
  const returnPath = typeof reference === 'string' && /^WP-[A-F0-9]+$/.test(reference)
    ? '/bookings/' + reference : '/bookings'

  async function saveContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true); setSaved(false); setError(undefined)
    try {
      const updated = await api<Account>('/auth/me/contact',json('PATCH',{contactNumber:contact}))
      setAccount(updated)
      setContact(updated.contactNumber ?? '')
      setSaved(true)
    } catch (reason) { setError((reason as Error).message) }
    finally { setPending(false) }
  }

  return <div className="container section page"><div className="narrow">
    <h1>Your account</h1>
    <dl className="facts"><div><dt>Name</dt><dd>{account?.displayName}</dd></div><div><dt>Email</dt><dd>{account?.email}</dd></div></dl>
    <form className="form-stack" onSubmit={saveContact}>
      <label>Contact number (optional)<input name="contactNumber" type="tel" autoComplete="tel" value={contact}
        maxLength={40} aria-describedby="contact-help" onChange={(event) => {
          setContact(event.target.value); setSaved(false); setError(undefined)
        }} disabled={pending} /></label>
      <p id="contact-help" className="meta">Used to prefill the Contact field when you open the Google payment form. Leave it blank to remove it.</p>
      <ErrorNotice message={error} />
      {saved && <p role="status">Contact number saved.</p>}
      <div className="actions">
        <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save contact number'}</Button>
        <ButtonLink to={returnPath} variant="outlined">{returnPath === '/bookings' ? 'View my bookings' : 'Back to booking'}</ButtonLink>
      </div>
    </form>
  </div></div>
}
