import {spawn} from 'node:child_process'
const services=[
 ['server',['--watch','src/index.js']],
 ['client',['node_modules/vite/bin/vite.js','--strictPort']],
 ['cms',['node_modules/next/dist/bin/next','dev','--webpack','-H','127.0.0.1','-p','3000']]
]
const children=services.map(([cwd,args])=>spawn(process.execPath,args,{cwd,stdio:'inherit'}))
let stopping=false
function stop(){
 if(stopping) return
 stopping=true
 children.forEach(child=>child.kill('SIGTERM'))
}
for(const child of children) child.on('exit',code=>{if(!stopping){process.exitCode=code??1;stop()}})
process.on('SIGINT',stop)
process.on('SIGTERM',stop)
