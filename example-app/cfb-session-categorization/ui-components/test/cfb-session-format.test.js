import { expect } from 'chai'
import { CfbSessionFormat } from '../index.js'
import { fixture, cleanup, defineOnce } from 'cfb-testing-utils'

defineOnce(CfbSessionFormat.elementName, CfbSessionFormat)

afterEach(cleanup)

describe('<cfb-session-format>', () => {
  it('fails form validity when required and empty', async () => {
    const form = await fixture(`
      <form>
        <cfb-session-format name="sessionType" required></cfb-session-format>
      </form>
    `)
    expect(form.checkValidity()).to.be.false
  })

  it('contributes the selected tile value to FormData and becomes valid', async () => {
    const form = await fixture(`
      <form>
        <cfb-session-format name="sessionType" required></cfb-session-format>
      </form>
    `)
    const field = form.querySelector('cfb-session-format')
    field.querySelector('[data-value="Talk"]').click()

    expect(new FormData(form).get('sessionType')).to.equal('Talk')
    expect(form.checkValidity()).to.be.true
  })
})
