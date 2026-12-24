// Language lives in the URL. Scenario hashes and user inputs stay in place.
export let english = new URL(location.href).searchParams.get('lang') === 'en'

export function switcher(dictionary, render) {
  const button = document.getElementById('language')
  const bindings = []
  const bind = (node, attr) => {
    const source = attr ? node.getAttribute(attr) : node.nodeValue
    const key = source.trim().replace(/\s+/g, ' ')
    if (!Object.hasOwn(dictionary, key)) return
    const translated = source.replace(source.trim(), dictionary[key])
    bindings.push(() => {
      const value = english ? translated : source
      if (attr) node.setAttribute(attr, value)
      else node.nodeValue = value
    })
  }
  const texts = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) bind(texts.currentNode)
  for (const attr of ['alt', 'placeholder', 'aria-label', 'title']) {
    for (const element of document.querySelectorAll('[' + attr + ']')) bind(element, attr)
  }
  const links = [...document.querySelectorAll('a[href]')].filter(a =>
    a.origin === location.origin && !a.hash && !a.hasAttribute('download'))
  function apply() {
    const root = document.documentElement
    root.lang = english ? 'en' : 'ar'
    root.dir = english ? 'ltr' : 'rtl'
    button.textContent = english ? 'العربية' : 'English'
    button.lang = english ? 'ar' : 'en'
    for (const link of links) {
      const url = new URL(link.href)
      if (english) url.searchParams.set('lang', 'en')
      else url.searchParams.delete('lang')
      link.href = url.href
    }
    bindings.forEach(update => update())
    render()
  }
  button.onclick = () => {
    english = !english
    const url = new URL(location.href)
    if (english) url.searchParams.set('lang', 'en')
    else url.searchParams.delete('lang')
    history.replaceState(null, '', url)
    apply()
  }
  apply()
}
