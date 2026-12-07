import { expect } from 'chai'
import { CfbTag } from '../index.js'
import { fixture, cleanup, defineOnce, waitForEvent } from 'cfb-testing-utils'

defineOnce('cfb-tag', CfbTag)

afterEach(cleanup)

describe('<cfb-tag>', () => {
  it('renders label text from data-label', async () => {
    const el = await fixture('<cfb-tag data-label="Keynote"></cfb-tag>')
    expect(el.textContent.trim()).to.equal('Keynote')
  })

  it('adds cfb-tag--blue when data-color="blue"', async () => {
    const el = await fixture('<cfb-tag data-label="Talk" data-color="blue"></cfb-tag>')
    expect(el.querySelector('.cfb-tag').classList.contains('cfb-tag--blue')).to.be.true
  })

  it('does not add a colour modifier for an unknown colour', async () => {
    const el = await fixture('<cfb-tag data-label="X" data-color="chartreuse"></cfb-tag>')
    const pill = el.querySelector('.cfb-tag')
    expect(pill.className).to.equal('cfb-tag')
  })

  it('data-removable renders a remove button that dispatches bubbling cfb-dismiss', async () => {
    const el = await fixture(
      '<cfb-tag data-label="Frontend" data-color="green" data-removable></cfb-tag>',
    )
    const remove = el.querySelector('.cfb-tag__remove')
    expect(remove).to.not.be.null

    const dismissed = waitForEvent(el, 'cfb-dismiss')
    remove.click()
    const event = await dismissed

    expect(event.detail.value).to.equal('Frontend')
    expect(event.bubbles).to.be.true
  })

  it('re-renders when data-label changes', async () => {
    const el = await fixture('<cfb-tag data-label="Before"></cfb-tag>')
    el.setAttribute('data-label', 'After')
    expect(el.textContent.trim()).to.equal('After')
  })
})
