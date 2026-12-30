"use client"

import * as React from "react"

export class DemoBoundary extends React.Component<{ path: string; children: React.ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(e: Error) {
    return { error: e.message }
  }
  render() {
    if (this.state.error)
      return (
        <div data-demo-error={this.props.path} className="rounded-md border border-destructive p-4 text-sm text-destructive">
          Not rendered: {this.state.error}
        </div>
      )
    return this.props.children
  }
}
