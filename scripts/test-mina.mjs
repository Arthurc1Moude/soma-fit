import assert from 'node:assert/strict'
import {render} from '../client/renderer.js'
for(const item of ['$a^2$','$$\\frac{1}{2}$$','\\(a+b\\)','\\[\nx+y\n\\]'])assert.match(render(item),/<math /)
assert.match(render('**hi**'),/<strong>hi/)
assert.match(render('|a|b|\n|-|-|\n|c|d|'),/<table>/)
assert.doesNotMatch(render('<script>hi</script> [click](javascript:alert(1))'),/<script|href=/)
assert.doesNotMatch(render('code \x60$x$\x60'),/<math /)
console.log('Mina Markdown and formulas passed')
