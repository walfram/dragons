import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ShopPanel from '@/dragons/components/ShopPanel.vue'

const item = { id: 'hpot', name: 'Healing potion', cost: 50 }

const findDialogButton = (label: string): HTMLButtonElement => {
  const button = Array.from(document.body.querySelectorAll('button')).find(
    (candidate) => candidate.textContent?.trim() === label,
  )
  if (!button) {
    throw new Error(`Could not find dialog button "${label}".`)
  }
  return button
}

describe('ShopPanel', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('renders the item name above a footer with its price and buy button', () => {
    const wrapper = mount(ShopPanel, {
      props: { items: [item], disabled: false },
    })

    expect(wrapper.get('.shop-item-name').text()).toBe('Healing potion')
    expect(wrapper.get('.shop-item-footer').text()).toContain('50')
    expect(wrapper.findAll('.shop-item-footer [aria-label="Buy Healing potion"]')).toHaveLength(1)
  })

  it('emits a purchase only after the user confirms', async () => {
    const wrapper = mount(ShopPanel, {
      attachTo: document.body,
      props: { items: [item], disabled: false },
    })

    await wrapper.get('[aria-label="Buy Healing potion"]').trigger('click')
    expect(wrapper.emitted('buy')).toBeUndefined()
    expect(document.body.textContent).toContain('Buy Healing potion for 50 gold?')

    findDialogButton('Confirm').click()
    await nextTick()

    expect(wrapper.emitted('buy')).toEqual([['hpot']])
    wrapper.unmount()
  })

  it('does not emit a purchase when the user cancels', async () => {
    const wrapper = mount(ShopPanel, {
      attachTo: document.body,
      props: { items: [item], disabled: false },
    })

    await wrapper.get('[aria-label="Buy Healing potion"]').trigger('click')
    findDialogButton('Cancel').click()
    await nextTick()

    expect(wrapper.emitted('buy')).toBeUndefined()
    wrapper.unmount()
  })
})
