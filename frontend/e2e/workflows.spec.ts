import { expect, test, type Page } from '@playwright/test'

async function signInAdmin(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(process.env.WAYPOINT_TEST_ADMIN_EMAIL ?? '')
  await page.getByLabel('Password').fill(process.env.WAYPOINT_TEST_ADMIN_PASSWORD ?? '')
  await page.getByRole('button', {name:'Sign in',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Administration'})).toBeVisible()
}
const screenshot = async (page: Page, name: string) => {
  if (!process.env.WAYPOINT_SCREENSHOTS) return
  const output = process.env.WAYPOINT_SCREENSHOTS
  await page.screenshot({path:`${output}/${name}.png`,fullPage:true})
  if (name.startsWith('home-')) return
  const viewport = page.viewportSize()
  const theme = await page.locator('html').getAttribute('data-theme')
  for (const width of [375,1440]) {
    await page.setViewportSize({width,height:960})
    for (const appearance of ['light','dark']) {
      await page.locator('html').evaluate((html,value) => { html.dataset.theme = value },appearance)
      await page.screenshot({path:`${output}/${name}-${width}-${appearance}.png`,fullPage:true})
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }
  if (viewport) await page.setViewportSize(viewport)
  await page.locator('html').evaluate((html,value) => { html.dataset.theme = value ?? 'light' },theme)
}

test('traveller books, opens the form and sees admin confirmation', async ({ browser, page }) => {
  const user = `travel-${Date.now()}@waypoint.test`
  const password = 'Traveller-test-26!'
  await page.goto('/')
  await expect(page.getByRole('heading',{name:'Somewhere worth going.'})).toBeVisible()
  await page.getByRole('combobox',{name:'Destination'}).fill('Ganpa')
  await page.getByRole('option',{name:/Ganpatipule/}).click()
  await page.getByRole('button',{name:'Add traveller'}).click()
  await page.getByRole('button',{name:'Search',exact:true}).click()
  await expect(page).toHaveURL(/destination=ganpatipule/)
  await page.getByRole('complementary').getByLabel('Category').selectOption('Beach and relaxation')
  await page.getByRole('button',{name:'Apply filters'}).click()
  await expect(page).toHaveURL(/category=Beach/)
  await page.getByRole('link',{name:'View details',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Ganpatipule Coastal Escape',exact:true})).toBeVisible()
  await screenshot(page,'details')
  await page.getByRole('link',{name:'Book now',exact:true}).click()
  await expect(page).toHaveURL(/login/)
  await screenshot(page,'login')
  await page.getByRole('link',{name:'Create an account'}).click()
  await page.getByLabel('Full name').fill('Waypoint traveller')
  await page.getByLabel('Email').fill(user)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button',{name:'Create account'}).click()
  await expect(page.getByRole('heading',{name:'Review your booking'})).toBeVisible()
  await expect(page.getByText('₹4,998',{exact:true})).toBeVisible()
  const travellers = page.getByRole('group',{name:'Travellers'})
  const plus = travellers.getByRole('button',{name:'Add traveller'})
  const minus = travellers.getByRole('button',{name:'Remove traveller'})
  await plus.click()
  await expect(page.getByText('₹7,497',{exact:true})).toBeVisible()
  await minus.click()
  await expect(page.getByText('₹4,998',{exact:true})).toBeVisible()
  await screenshot(page,'review')
  await page.getByRole('button',{name:'Save booking and continue'}).click()
  await expect(page.getByText('Awaiting payment verification',{exact:true})).toBeVisible()
  const reference = page.url().split('/').at(-1)!
  const continueLink = page.getByRole('link',{name:/Continue to payment/})
  await expect(continueLink).toHaveAttribute('href',new RegExp(`entry\\.101=${reference}`))
  const prefill = new URL((await continueLink.getAttribute('href'))!).searchParams
  expect(Object.fromEntries(prefill)).toMatchObject({
    'entry.101': reference, 'entry.102': 'Ganpatipule Coastal Escape', 'entry.103': '2', 'entry.104': '4998.00',
  })
  expect(prefill.has('entry.105')).toBe(false)
  await page.getByRole('link',{name:'Add a contact number'}).click()
  const contact = page.getByRole('textbox',{name:'Contact number (optional)'})
  await contact.fill('+91 00000 00000')
  await page.getByRole('button',{name:'Save contact number'}).click()
  await expect(page.getByText('Contact number saved.')).toBeVisible()
  await page.reload()
  await expect(contact).toHaveValue('+910000000000')
  await page.getByRole('link',{name:'Back to booking'}).click()
  await expect(continueLink).toHaveAttribute('href',/entry\.105=%2B910000000000/)
  await page.context().route('https://docs.google.com/**',route => route.fulfill({ contentType:'text/html', body: '<main>Intercepted Google Forms responder</main>' }))
  const [payment] = await Promise.all([page.waitForEvent('popup'),continueLink.click()])
  await expect(payment.getByText('Intercepted Google Forms responder')).toBeVisible()
  await payment.close()
  await page.goto('/bookings')
  await expect(page.getByText('Awaiting payment verification',{exact:true})).toBeVisible()
  await screenshot(page,'bookings')

  const adminContext = await browser.newContext()
  const admin = await adminContext.newPage()
  await signInAdmin(admin)
  await screenshot(admin,'admin-dashboard')
  await admin.goto('/admin/bookings')
  await admin.getByLabel('Reference, name or email').fill(reference)
  await admin.getByRole('button',{name:'Apply',exact:true}).click()
  await admin.getByRole('link',{name:reference}).click()
  await screenshot(admin,'admin-booking')
  await admin.getByRole('button',{name:'Confirm booking',exact:true}).click()
  const dialog = admin.getByRole('dialog')
  await dialog.getByLabel('I verified the receipt and received amount.').check()
  await dialog.getByLabel('Transaction reference').fill('SYNTHETIC-1')
  await dialog.getByRole('button',{name:'Confirm booking',exact:true}).click()
  await expect(admin.getByText('Booking confirmed',{exact:true}).first()).toBeVisible()
  await adminContext.close()
  await page.reload()
  await expect(page.getByText('Booking confirmed',{exact:true})).toBeVisible()
})

test('admin manages a package and eligible starting locations while bookings retain their choice', async ({ page, browser }) => {
  const slug = `test-trip-${Date.now()}`
  const name = `Test package ${slug}`
  await signInAdmin(page)
  await page.getByRole('link',{name:'Add destination'}).click()
  await page.getByLabel('Name',{exact:true}).fill('Test destination ' + slug)
  await page.getByLabel('URL slug').fill(slug)
  await page.getByLabel('Summary',{exact:true}).fill('A test destination.')
  await page.getByRole('button',{name:'Save destination'}).click()
  await expect(page.getByRole('row').filter({hasText:'Test destination '+slug})).toBeVisible()
  await page.goto('/admin/packages/new')
  await page.getByLabel('Name',{exact:true}).fill(name)
  await page.getByLabel('URL slug').fill(slug)
  await page.getByRole('combobox',{name:'Destination',exact:true}).selectOption({label:'Test destination '+slug})
  await page.getByLabel('Category').fill('Test category')
  await page.getByLabel('Short summary').fill('A test package.')
  await page.getByLabel('Description',{exact:true}).fill('A test package description.')
  await page.getByLabel('Price per person (₹)').fill('100')
  await expect(page.getByLabel('Starting location 1', { exact: true })).toHaveValue('Sangli')
  await page.getByRole('button', { name: 'Add starting location' }).click()
  await page.getByLabel('Starting location 2', { exact: true }).fill('Miraj')
  await page.getByLabel('Cover photo').setInputFiles({
    name:'test.png',mimeType:'image/png',
    buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aK2QAAAAASUVORK5CYII=','base64'),
  })
  const photoEditor = page.locator('.media-editor').first()
  await photoEditor.getByLabel('Alternative text').fill('Test pixel')
  await photoEditor.getByRole('button',{name:'Upload image'}).click()
  await expect(photoEditor.getByRole('img',{name:'Test pixel'})).toBeVisible()
  await page.getByLabel('Published',{exact:true}).check()
  await page.getByRole('button',{name:'Save package'}).click()
  await expect(page.getByRole('link',{name})).toBeVisible()
  await page.goto('/packages/' + slug)
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()
  const travellerContext = await browser.newContext()
  const traveller = await travellerContext.newPage()
  await traveller.goto('/packages?startingLocation=Miraj')
  await traveller.getByRole('article').filter({hasText:name}).getByRole('link',{name:'View details'}).click()
  await expect(traveller.getByRole('combobox',{name:'Starting location'})).toHaveValue('Miraj')
  await traveller.getByRole('link',{name:'Book now',exact:true}).click()
  await traveller.getByRole('link',{name:'Create an account'}).click()
  await traveller.getByLabel('Full name').fill('Starting location traveller')
  await traveller.getByLabel('Email').fill(`starting-location-${Date.now()}@waypoint.test`)
  await traveller.getByLabel('Password').fill('Traveller-test-26!')
  await traveller.getByRole('button',{name:'Create account'}).click()
  const reviewLocation = traveller.getByRole('combobox',{name:'Starting location'})
  await expect(reviewLocation).toHaveValue('Miraj')
  await reviewLocation.selectOption('Sangli')
  await reviewLocation.selectOption('Miraj')
  await traveller.getByRole('button',{name:'Save booking and continue'}).click()
  await expect(traveller.getByText('Miraj',{exact:true})).toBeVisible()
  const reference = traveller.url().split('/').at(-1)
  await page.goto('/admin/packages')
  await page.getByRole('link',{name}).click()
  await screenshot(page,'admin-package-editor')
  await page.getByLabel('Price per person (₹)').fill('125')
  await page.getByRole('button',{name:'Remove eligible starting locations item 2'}).click()
  await page.getByRole('button',{name:'Save package'}).click()
  await expect(page.getByRole('link',{name})).toBeVisible()
  await page.goto('/packages/'+slug)
  await expect(page.getByText('₹125',{exact:true})).toBeVisible()
  await expect(page.getByRole('option',{name:'Miraj'})).toHaveCount(0)
  await page.goto('/admin/bookings/'+reference)
  await expect(page.getByText('Miraj',{exact:true})).toBeVisible()
  await traveller.reload()
  await expect(traveller.getByText('Miraj',{exact:true})).toBeVisible()
  await travellerContext.close()
  await page.goto('/admin/packages')
  await page.getByRole('row').filter({hasText:name}).getByRole('button',{name:'Unpublish'}).click()
  await expect(page.getByRole('row').filter({hasText:name}).getByRole('button',{name:'Publish',exact:true})).toBeVisible()
  await page.goto('/packages/'+slug)
  await expect(page.getByText('The destination or package could not be found.')).toBeVisible()
})

test('public layouts reflow and make only local requests in both themes', async ({ page }) => {
  await page.route('**/*',route => {
    if (new URL(route.request().url()).hostname === 'localhost') return route.continue()
    return route.abort()
  })
  for (const width of [320,375,768,1024,1366,1440,1920]) {
    await page.setViewportSize({ width, height: 960 })
    await page.goto('/')
    await expect(page.getByRole('heading',{name:'Somewhere worth going.'})).toBeVisible()
    await expect(page.locator('.destination-tile').first()).toBeVisible()
    for (const theme of ['light','dark']) {
      const switcher = page.getByRole('button',{name:`Use ${theme} theme`})
      if (await switcher.count()) await switcher.click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      await screenshot(page,`home-${width}-${theme}`)
    }
  }
  await page.goto('/packages?travellers=1')
  await expect(page.getByRole('heading',{name:'No packages match'})).toBeVisible()
  await page.getByRole('button',{name:'Clear search and filters'}).click()
  await expect(page.getByText('4 packages',{exact:true})).toBeVisible()
  await screenshot(page,'results')
  await page.setViewportSize({width:320,height:900})
  for (const [url, selector] of [
    ['/', '.destination-tile'], ['/packages', '.trip-card'],
    ['/packages/ganpatipule-coastal-escape', '.booking-summary'], ['/login', 'input[name=email]'],
  ]) {
    await page.goto(url)
    await expect(page.locator(selector).first()).toBeVisible()
    const width = await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
      return document.documentElement.scrollWidth
    })
    expect(width, url).toBe(320)
  }
})
