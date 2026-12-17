import {useLang} from '../context/LangContext.jsx'
import './account-help.css'

const prompts={
  en:'Having trouble registering or signing in? Call our team.',
  ta:'பதிவு செய்யவோ உள்நுழையவோ சிரமமா? எங்களை அழைக்கவும்.',
  si:'ලියාපදිංචි වීමට හෝ පිවිසීමට අපහසුද? අපට අමතන්න.'
}

export default function AccountHelp(){
  const {lang}=useLang()
  return <aside className="account-help">
    <span>{prompts[lang]||prompts.en}</span>
    <a href="tel:+94704566278">070 456 6278</a>
    <a href="https://wa.me/94704566278" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
  </aside>
}
