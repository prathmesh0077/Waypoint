export type Account = { id: string; displayName: string; email: string; role: 'USER' | 'ADMIN'; contactNumber?: string }
export type Photo = { url: string; alt: string }
export type Destination = {
  id: string; name: string; slug: string; region: string; summary: string; description?: string
  active: boolean; imageUrl?: string; imageAlt?: string; coverId?: string
}
export type Trip = {
  id: string; name: string; slug: string; destination: string; destinationSlug: string; destinationId: string
  summary: string; description: string; category: string; price: number; minimum: number; days: number; nights: number
  imageUrl?: string; imageAlt?: string; coverId?: string; meals?: string; accommodation?: string; transportation?: string
  instructions?: string; cancellation?: string; highlights: string[]; exclusions: string[]; inclusions: string[]
  itinerary: string[]; gallery: Photo[]; galleryIds: string[]; featured: boolean; published: boolean; archived: boolean
  startingLocations: string[]
}
export type Results = { items: Trip[]; total: number; page: number }
export type Status = 'PENDING_PAYMENT' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED'
export type Payment = {
  reference: string; url?: string; prefilled: boolean; contactFieldConfigured: boolean; contactPrefilled: boolean
}
export type Booking = {
  reference: string; packageName: string; destination: string; travellers: number; price: number; total: number
  startingLocation?: string
  status: Status; reason?: string; terms?: string; createdAt: string; customerName: string; customerEmail: string
  imageUrl?: string; imageAlt?: string; payment?: Payment; transactionReference?: string; notes?: string; verifiedAt?: string
  history?: { newStatus: Status; changedBy: string; reason?: string; createdAt: string }[]
}
export const labels: Record<Status, string> = {
  PENDING_PAYMENT: 'Awaiting payment verification', CONFIRMED: 'Booking confirmed',
  REJECTED: 'Booking rejected', CANCELLED: 'Booking cancelled',
}
export const money = (value: number) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(value)
export const date = (value: string) => new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeZone: 'Asia/Kolkata',
}).format(new Date(value))
export const duration = (trip: Trip) => `${trip.days} ${trip.days === 1 ? 'day' : 'days'}` +
  (trip.nights ? ` · ${trip.nights} ${trip.nights === 1 ? 'night' : 'nights'}` : '')
export const travellersFrom = (params: URLSearchParams) => {
  const count = Number(params.get('travellers'))
  return Number.isSafeInteger(count) && count > 0 && count <= 2147483647 ? count : 1
}
export const defaultStartingLocation = 'Sangli'
export function reviewPath(slug: string, travellers: number, startingLocation?: string) {
  const params = new URLSearchParams({ slug, travellers: String(travellers) })
  if (startingLocation) params.set('startingLocation', startingLocation)
  return '/book?' + params
}
