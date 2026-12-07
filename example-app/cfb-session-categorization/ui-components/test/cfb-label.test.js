import { expect } from 'chai'
import { CfbLabel } from '../index.js'
import { fixture, cleanup, defineOnce } from 'cfb-testing-utils'

defineOnce(CfbLabel.elementName, CfbLabel)

afterEach(cleanup)

describe('<cfb-label>', () => {
  it('maps Frontend to data-color="green" on the inner cfb-tag', async () => {
    const el = await fixture('<cfb-label data-label="Frontend"></cfb-label>')
    const tag = el.querySelector('cfb-tag')
    expect(tag.getAttribute('data-color')).to.equal('green')
    expect(tag.getAttribute('data-label')).to.equal('Frontend')
  })

  it('maps an unknown label to data-color="blue"', async () => {
    const el = await fixture('<cfb-label data-label="UnknownTopic"></cfb-label>')
    expect(el.querySelector('cfb-tag').getAttribute('data-color')).to.equal('blue')
  })

  it('forwards data-removable to the inner cfb-tag', async () => {
    const el = await fixture('<cfb-label data-label="Backend" data-removable></cfb-label>')
    expect(el.querySelector('cfb-tag').hasAttribute('data-removable')).to.be.true
  })
})
