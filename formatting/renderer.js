import MarkdownIt from 'markdown-it'
import katex from 'katex'
const md=new MarkdownIt({html:false,breaks:true})
md.disable('image')
md.validateLink=url=>/^https?:\/\//i.test(url)
const delimiters=[['$$','$$'],['\\[','\\]'],['\\(','\\)'],['$','$']]
md.inline.ruler.before('escape','formula',(s,silent)=>{
 const start=s.pos
 if(s.src[start]!=='$'&&s.src[start]!=='\\')return false
 const pair=delimiters.find(([left])=>s.src.startsWith(left,start))
 if(!pair)return false
 const [left,right]=pair,from=start+left.length
 if(left==='$'&&/\s/.test(s.src[from]))return false
 let end=s.src.indexOf(right,from)
 while(end>=0&&s.src[end-1]==='\\')end=s.src.indexOf(right,end+right.length)
 if(end<=from||end+right.length>s.posMax||end-from>4096)return false
 if(left==='$'&&(/\s/.test(s.src[end-1])||/\d/.test(s.src[end+1])))return false
 if(!silent){
  const token=s.push('formula','math',0)
  token.content=s.src.slice(from,end)
  token.markup=left
 }
 s.pos=end+right.length
 return true
})
md.renderer.rules.formula=(tokens,i)=>{
 const t=tokens[i],displayMode=['$$','\\['].includes(t.markup)
 try{
  const math=katex.renderToString(t.content,{output:'mathml',displayMode,trust:false,strict:'ignore',maxExpand:300,maxSize:10})
  return '<span class="'+(displayMode?'displayMath':'inlineMath')+'">'+math+'</span>'
 }catch{return md.utils.escapeHtml(t.content)}
}
export function render(text){
 try{return md.render(text)}catch{return md.utils.escapeHtml(text)}
}
