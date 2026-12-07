import { expect } from 'chai'
import { CfbMenu } from '../index.js'
import { fixture, cleanup, defineOnce } from 'cfb-testing-utils'

defineOnce(CfbMenu.elementName, CfbMenu)

afterEach(cleanup)

describe('<cfb-menu>', () => {
  it('moves light DOM children into the dropdown', async () => {
    const el = await fixture(`
      <cfb-menu>
        <button data-action="edit">Edit</button>
        <button data-action="remove">Remove</button>
      </cfb-menu>
    `)
    const dropdown = el.querySelector('.cfb-card__dropdown')
    expect(dropdown.querySelector('[data-action="edit"]')).to.not.be.null
    expect(dropdown.querySelector('[data-action="remove"]')).to.not.be.null
    expect(dropdown.children.length).to.equal(2)
  })

  it('opens and closes on toggle (aria-expanded / hidden)', async () => {
    const el = await fixture('<cfb-menu><button>One</button></cfb-menu>')
    const toggle = el.querySelector('.cfb-card__menu')
    const dropdown = el.querySelector('.cfb-card__dropdown')

    expect(dropdown.hidden).to.be.true
    expect(toggle.getAttribute('aria-expanded')).to.equal('false')

    toggle.click()
    expect(dropdown.hidden).to.be.false
    expect(toggle.getAttribute('aria-expanded')).to.equal('true')

    toggle.click()
    expect(dropdown.hidden).to.be.true
    expect(toggle.getAttribute('aria-expanded')).to.equal('false')
  })
})
