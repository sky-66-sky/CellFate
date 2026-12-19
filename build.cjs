// 只用 Node 内置模块打包。保持运行时资源为本地文件，不请求 CDN。
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^\uFEFF/,'')
let out=read('index.html').replace('<link rel="stylesheet" href="src/ui.css">',()=>'<style>'+read('src/ui.css')+'</style>')
out=out.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 const license=file.startsWith('vendor/')?'/*\n'+read('vendor/LICENSE')+'\n*/\n':''
 return '<script>\n'+license+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>'
})
if(/<(?:script|link)\b[^>]*\s(?:href|src)=(?!"data:)/.test(out))throw Error('仍有未内联的文件')
const target=path.resolve(process.argv[2]||'CellFate-offline.html')
if(target===path.join(__dirname,'index.html'))throw Error('请将离线版与源码入口分开保存。')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,out)
console.log(target,fs.statSync(target).size,'bytes')
