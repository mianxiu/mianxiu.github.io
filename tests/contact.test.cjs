const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const contact = read('js/contact.js')
const { createHash } = require('node:crypto')
// Tests are served from the same public tree. Keep the expected recipient out of them too.
const recipientHash = 'f9f1477657e4ceed675992b7751d875e6c6566af83ee8ef30c63682a8603176d'

for (const [page, script] of [
    ['index.html', 'js/mobile-app.js'],
    ['diagnostics/ios-first/index.html', 'diagnostics/ios-first/mobile-app.js']
]) {
    const html = read(page)
    const mobile = read(script)
    assert.doesNotMatch(html + mobile, /mailto:|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)
    assert.match(html, /src="\/js\/contact\.js\?v=/)
    assert.match(html, /id="mail">[\s\S]*?<a href="#" data-contact aria-label="发送邮件">/)
    assert.match(mobile, /m-social.*data-contact aria-label="发送邮件"/)
    assert.match(mobile, /m-links.*data-contact="show">发送邮件</)
}

let click
const navigations = []
assert.doesNotMatch(contact, /mianxiu|@|mailto:/i)
vm.runInNewContext(contact, {
    atob,
    document: { addEventListener(type, listener) { assert.equal(type, 'click'); click = listener } },
    window: { location: { assign(url) { navigations.push(url) } } }
})
function activate(link, isTrusted) {
    let prevented = false
    click({
        target: { closest(selector) { assert.equal(selector, 'a[data-contact]'); return link } },
        preventDefault() { prevented = true },
        isTrusted
    })
    assert.equal(prevented, !!link)
}

const icon = { dataset: { contact: '' } }
const label = { dataset: { contact: 'show' }, textContent: '发送邮件' }
activate(null, true)
activate(label, false)
assert.equal(label.textContent, '发送邮件')
assert.deepEqual(navigations, [])
activate(icon, true)
assert.equal(icon.textContent, undefined)
activate(label, true)
const recipient = label.textContent
assert.equal(createHash('sha256').update(recipient).digest('hex'), recipientHash)
assert.deepEqual(navigations, ['mailto:' + recipient, 'mailto:' + recipient])