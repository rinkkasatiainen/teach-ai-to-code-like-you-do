export class Router {
  #routes = []

  get(pathPattern, handler) {
    this.#addRoute('GET', pathPattern, handler)
  }

  post(pathPattern, handler) {
    this.#addRoute('POST', pathPattern, handler)
  }

  put(pathPattern, handler) {
    this.#addRoute('PUT', pathPattern, handler)
  }

  patch(pathPattern, handler) {
    this.#addRoute('PATCH', pathPattern, handler)
  }

  delete(pathPattern, handler) {
    this.#addRoute('DELETE', pathPattern, handler)
  }

  // HEAD is answered by the GET handler; Node drops the body for HEAD.
  resolve(method, pathname) {
    const lookupMethod = method === 'HEAD' ? 'GET' : method
    const matchedRoute = this.#routes.find((route) => {
      if (route.method !== lookupMethod) return false
      return route.regex.test(pathname)
    })

    if (!matchedRoute) {
      const allow = this.allowedMethods(pathname)
      return allow.length > 0
        ? { status: 'method_not_allowed', allow }
        : { status: 'not_found' }
    }

    const match = pathname.match(matchedRoute.regex)
    let params
    try {
      params = Object.fromEntries(
        matchedRoute.keys.map((key, idx) => [key, decodeURIComponent(match[idx + 1])])
      )
    } catch {
      return { status: 'bad_request' }
    }

    return {
      status: 'matched',
      handler: matchedRoute.handler,
      params,
    }
  }

  allowedMethods(pathname) {
    const methods = this.#routes
      .filter((route) => route.regex.test(pathname))
      .map((route) => route.method)
    if (methods.includes('GET')) methods.splice(methods.indexOf('GET') + 1, 0, 'HEAD')
    return methods
  }

  #addRoute(method, pathPattern, handler) {
    const { regex, keys } = toPathRegex(pathPattern)
    this.#routes.push({ method, regex, keys, handler })
  }
}

function toPathRegex(pathPattern) {
  const keys = []
  const escaped = pathPattern
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\/:([a-zA-Z0-9_]+)/g, (_, key) => {
      keys.push(key)
      return '/([^/]+)'
    })
  return { regex: new RegExp(`^${escaped}$`), keys }
}
