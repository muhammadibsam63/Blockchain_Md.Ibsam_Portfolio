import { Component } from 'react'

/** Keeps one failing subtree (usually WebGL) from blanking the whole page. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('[boundary]', this.props.label || 'component', error)
  }

  render() {
    if (this.state.failed) {
      return typeof this.props.fallback === 'function'
        ? this.props.fallback()
        : this.props.fallback || null
    }
    return this.props.children
  }
}
