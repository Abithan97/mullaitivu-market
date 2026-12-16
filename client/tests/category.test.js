import {test} from 'node:test'
import assert from 'node:assert/strict'
import {suggest} from '../src/category.js'
for(const [title,category] of [['Fresh prawns 10kg','prawn'],['Garden tomatos','tomato'],['புதிய மீன்','fish'],['இன்றைய வாழைப்பழம்','banana'],['නැවුම් කෙසෙල්','banana'],['Prawns and bananas',null],['Mixed harvest',null],[' ',null]]){
  test(title||'empty',()=>assert.equal(suggest(title)?.category??null,category))
}
