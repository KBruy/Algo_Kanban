import { Component } from 'react';

// Gdy children się wywali, pokazuje fallback zamiast pustej strony.
// Musi być klasą, bo React nie ma do tego hooka
export class ErrorFallback extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
