import {suggest} from '../category.js'
import {useLang} from '../context/LangContext.jsx'
export default function Suggestion({f,setF,products}){
  const {t,lang}=useLang()
  const guess=suggest(f.title,products)
  if(!guess || (guess.category===f.category && guess.type===f.type))return null
  const [label,apply]=({en:['Suggested category','Apply'],ta:['பரிந்துரைக்கப்பட்ட வகை','பயன்படுத்து'],si:['යෝජිත වර්ගය','යොදන්න']})[lang]||['Suggested category','Apply']
  return <aside className="suggestion" aria-live="polite"><span>{label} · <strong>{t(guess.type)} / {guess.category}</strong></span>
    <button type="button" onClick={()=>setF(prev=>({...prev,...guess}))}>{apply}</button></aside>
}
