export function loadFonts() {
  if (document.querySelector('link[data-fonts]')) return
  const pre = document.createElement('link')
  pre.rel = 'preconnect'
  pre.href = 'https://fonts.gstatic.com'
  pre.crossOrigin = ''
  document.head.appendChild(pre)
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href =
    'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:wght@300;400;500;600&display=swap'
  link.setAttribute('data-fonts', '')
  document.head.appendChild(link)
}
