// Keep the recipient out of the initial markup, including dynamically rendered mobile views.
document.addEventListener('click', event => {
    const link = event.target.closest('a[data-contact]')
    if (!link) return
    event.preventDefault()
    if (!event.isTrusted) return

    const address = [atob('bWlhbnhpdQ=='), atob('bWlhbnhpdS5tZQ==')].join(String.fromCharCode(64))
    if (link.dataset.contact === 'show') link.textContent = address
    window.location.assign(atob('bWFpbHRvOg==') + address)
})
