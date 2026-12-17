import jwt from 'jsonwebtoken'
import User from '../models/User.js'
export async function requireAuth(req, res, next) {
  res.set('Cache-Control','private, no-store')
  let claims
  try {
    claims = jwt.verify((req.headers.authorization || '').replace(/^Bearer /,''), process.env.JWT_SECRET, { algorithms:['HS256'] })
  } catch { return res.status(401).json({message:'sessionExpired'}) }
  try {
    const account = await User.findById(claims.id).select('role sessionVersion name')
    if(!account || claims.version !== (account.sessionVersion||0))return res.status(401).json({message:'sessionExpired'})
    req.user = {id:account.id,role:account.role,name:account.name}
    next()
  } catch(err){next(err)}
}
export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: 'This account cannot do that' })

// Public catalogue reads may include a profile only after full session verification.
export function catalogueViewer(req,res,next){
  res.vary('Authorization')
  res.set('Cache-Control','private, no-store')
  if(!req.headers.authorization)return next()
  return requireAuth(req,res,next)
}
