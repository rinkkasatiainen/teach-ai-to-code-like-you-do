import { expect } from 'chai'
import { Shell } from '../index.js'

function fakeModule(id, order) {
  return {
    async configure() {
      order.push(`configure-start:${id}`)
      await Promise.resolve()
      order.push(`configure-end:${id}`)
    },
    async activate() {
      order.push(`activate:${id}`)
    },
    async run() {
      order.push(`run:${id}`)
    },
  }
}

describe('Shell', () => {
  it('drives both modules through configure → activate → run in order', async () => {
    const order = []
    const shell = new Shell()
    const a = fakeModule('a', order)
    const b = fakeModule('b', order)

    shell.addModule(a)
    shell.addModule(b)

    await shell.configure()
    await shell.activate()
    await shell.run()

    expect(order.filter(s => s.startsWith('configure-start:'))).to.have.members([
      'configure-start:a',
      'configure-start:b',
    ])
    expect(order.filter(s => s.startsWith('configure-end:'))).to.have.members([
      'configure-end:a',
      'configure-end:b',
    ])
    expect(order.filter(s => s.startsWith('activate:'))).to.have.members([
      'activate:a',
      'activate:b',
    ])
    expect(order.filter(s => s.startsWith('run:'))).to.have.members([
      'run:a',
      'run:b',
    ])

    const lastConfigureEnd = Math.max(
      order.indexOf('configure-end:a'),
      order.indexOf('configure-end:b'),
    )
    const firstActivate = Math.min(
      order.indexOf('activate:a'),
      order.indexOf('activate:b'),
    )
    expect(lastConfigureEnd).to.be.lessThan(firstActivate)

    const lastActivate = Math.max(
      order.indexOf('activate:a'),
      order.indexOf('activate:b'),
    )
    const firstRun = Math.min(order.indexOf('run:a'), order.indexOf('run:b'))
    expect(lastActivate).to.be.lessThan(firstRun)
  })

  it('drains modules from queues so a second configure without addModule is a no-op', async () => {
    const order = []
    const shell = new Shell()
    shell.addModule(fakeModule('only', order))

    await shell.configure()
    await shell.configure()

    expect(order.filter(s => s.startsWith('configure-start:'))).to.deep.equal([
      'configure-start:only',
    ])
  })
})
