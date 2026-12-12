import { expect, it } from 'vitest'
import { duration, money, reviewPath, travellersFrom, type Trip } from '../../src/model'

it('keeps group size in the login return URL', () => {
  expect(reviewPath('coast', 4)).toBe('/book?slug=coast&travellers=4')
  expect(travellersFrom(new URLSearchParams('travellers=0'))).toBe(1)
  expect(travellersFrom(new URLSearchParams('travellers=4'))).toBe(4)
})

it('formats INR and a day trip', () => {
  expect(money(2499)).toBe('₹2,499')
  expect(duration({ days: 1, nights: 0 } as Trip)).toBe('1 day')
})
