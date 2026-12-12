import { expect, test, type APIRequestContext } from '@playwright/test'

async function change(request: APIRequestContext, method: string, path: string, data?: unknown) {
  const csrf = await request.get('/api/auth/csrf')
  expect(csrf.ok()).toBeTruthy()
  return request.fetch('/api'+path,{method,data,headers:{'X-CSRF-TOKEN':(await csrf.json()).token}})
}

test('API enforces group size, ownership, authoritative pricing, idempotence and verification rights', async ({ playwright, request, baseURL }) => {
  const packages = '/api/packages?destination=ganpatipule&travellers='
  const solo = await request.get(packages+'1')
  expect((await solo.json()).total).toBe(0)
  const group = await request.get(packages+'2&q=GANPA&minPrice=2400&days=2&meals=true&sort=price-asc')
  const result = await group.json()
  expect(result.items).toHaveLength(1)
  expect(result.items[0].startingLocations).toEqual(['Sangli'])
  const slug: string = result.items[0].slug
  const data = {slug,travellers:2,expectedPrice:2499,idempotencyKey:crypto.randomUUID()}

  expect((await request.post('/api/bookings',{data})).status()).toBe(403)
  expect((await request.get('/api/admin/packages')).status()).toBe(401)
  expect((await change(request,'PATCH','/auth/me/contact',{contactNumber:'1234567'})).status()).toBe(401)
  expect((await change(request,'POST','/bookings',data)).status()).toBe(401)
  const account = {email:`api-${Date.now()}@waypoint.test`,password:'Waypoint-API-test-26!'}
  expect((await change(request,'POST','/auth/register',{...account,displayName:'API traveller',role:'ADMIN'})).status()).toBe(400)
  expect((await change(request,'POST','/auth/register',{...account,displayName:'API traveller'})).status()).toBe(201)
  expect((await change(request,'POST','/auth/login',account)).ok()).toBeTruthy()
  expect((await change(request,'PATCH','/auth/me/contact',{contactNumber:'not a number'})).status()).toBe(400)
  expect((await change(request,'POST','/bookings',{...data,travellers:1})).status()).toBe(400)
  expect((await change(request,'POST','/bookings',{...data,expectedPrice:1})).status()).toBe(409)
  expect((await change(request,'POST','/bookings',{...data,startingLocation:'Mumbai'})).status()).toBe(400)
  const [first,second] = await Promise.all([change(request,'POST','/bookings',data),change(request,'POST','/bookings',data)])
  expect(first.status()).toBe(201)
  expect(second.status()).toBe(201)
  const booking = await first.json()
  expect(booking.startingLocation).toBe('Sangli')
  expect(await second.json()).toMatchObject({reference:booking.reference,total:4998,status:'PENDING_PAYMENT'})
  expect((await change(request,'PATCH',`/admin/bookings/${booking.reference}/status`,{status:'CONFIRMED',verified:true})).status()).toBe(403)

  const other = await playwright.request.newContext({baseURL})
  try {
    const secondAccount = {...account,email:'second-'+account.email}
    expect((await change(other,'POST','/auth/register',{...secondAccount,displayName:'Second account'})).ok()).toBeTruthy()
    expect((await change(other,'POST','/auth/login',secondAccount)).ok()).toBeTruthy()
    expect((await other.get('/api/bookings/'+booking.reference)).status()).toBe(404)
  } finally { await other.dispose() }
})
