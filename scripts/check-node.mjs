const [major,minor,patch] = process.versions.node.split('.').map(Number)
const atLeast = (m,p)=>minor>m || (minor===m && patch>=p)
const supported = (major===22 && atLeast(23,5)) || (major===24 && atLeast(22,3)) ||
  major>26 || (major===26 && atLeast(13,1))
if (!supported) {
  console.error('Node '+process.version+' is incompatible with Payload 3.96.0. Install Node 24.24.0 or a newer 24.x. With nvm, run "nvm install 24" and "nvm use 24", then run "npm run setup".')
  process.exit(1)
}
