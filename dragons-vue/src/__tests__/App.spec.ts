import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import App from '../App.vue'
import router from '../router'

describe('App', () => {
  it('renders the navigation menu', () => {
    const wrapper = mount(App, { global: { plugins: [router] } })
    const links = wrapper.findAll('nav a').map((link) => [link.text(), link.attributes('href')])

    expect(links).toEqual([
      ['Home', '/'],
      ['Posts', '/posts'],
      ['Quick Test', '/quick-test'],
      ['Work Log', '/work-log'],
      ['Dragons', '/dragons'],
    ])
  })
})
