'use strict'
// 仅生成静态文件，不执行上传。只写入明确列出的发布文件。
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const out=path.resolve(process.argv[2]||'site')
if(out===__dirname)throw Error('请选择独立的发布目录。')
const file=name=>path.join(out,name)
const targets=['index.html','CellFate.html','.nojekyll','THREE-LICENSE.txt','about.html','media']
const pictures=['cell.jpg','meiosis.jpg','checkpoint.jpg']
if(fs.existsSync(out)&&fs.readdirSync(out).some(x=>!targets.includes(x)))throw Error('目标含其他文件，请使用空目录。')
fs.mkdirSync(out,{recursive:true})
execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),file('CellFate.html')])
const html=fs.readFileSync(file('CellFate.html'),'utf8')
if(!html.includes('<head>'))throw Error('缺少网页头部')
fs.writeFileSync(file('index.html'),html.replace('<head>','<head><meta name="cellfate-web" content="1">'))
fs.writeFileSync(file('.nojekyll'),'')
fs.copyFileSync(path.join(__dirname,'vendor/LICENSE'),file('THREE-LICENSE.txt'))
fs.copyFileSync(path.join(__dirname,'src/about.html'),file('about.html'))
fs.mkdirSync(file('media'),{recursive:true})
for(const name of pictures)fs.copyFileSync(path.join(__dirname,'media',name),file('media/'+name))
console.log('Built',out,targets)
