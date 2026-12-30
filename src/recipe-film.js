export const methods=['stir','brush','pour','finish']
export const photoOK=value=>typeof value==='string'&&value.length<=96000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)
export function methodFor({name='',ingredients=[],method}){
 if(methods.includes(method))return method
 const cues=[
  ['finish',/salad|dessert|cake|ice cream|fruit|sushi|sandwich|सलाद|मिठाई|સલાડ|મીઠાઈ/iu],
  ['pour',/\b(tea|chai|coffee|juice|latte|shake|smoothie|lassi|lemonade|drink|espresso)\b|चाय|लस्सी|कॉफी|ચા(?: |$)|લસ્સી|કોફી/iu],
  ['brush',/grill|roast|baked|naan|tikka|kebab|tandoor|toast|pizza|paneer tikka|नान|टिक्का|નાન|ટિક્કા/iu],
  ['stir',/soup|curry|lentil|sauce|risotto|stew|gravy|dal\b|masala|pasta|noodle|khichdi|दाल|सब्ज़ी|करी|સૂપ|દાળ|શાક/iu]
 ]
 for(const text of [name,ingredients.join(' ')]){
  const cue=cues.find(([,pattern])=>pattern.test(text))
  if(cue)return cue[0]
 }
 return 'finish'
}
export const actions={
 stir:['Stir','चलाएँ','હલાવો'],brush:['Brush','ब्रश लगाएँ','બ્રશ ફેરવો'],
 pour:['Pour','उंडेलें','રેડો'],finish:['Finish','सजाएँ','સજાવો']
}
export function recipeSteps(dish){
 const method=methodFor(dish)
 const ingredients=dish.ingredients.slice(0,3).join(' · ')
 return [{art:method,labels:actions[method].map(label=>ingredients?label+' · '+ingredients:label)},
  {art:'serve',labels:['Ready to serve','परोसने के लिए तैयार','પીરસવા માટે તૈયાર']}]
}
export function ingredientNames(dish,stock){
 const names=dish.recipe.map(r=>stock.find(s=>s.id===r.id)?.name)
 const extra=(dish.extraIngredients||'').split(/[,،，]/).map(s=>s.trim())
 return [...new Set([...names,...extra].filter(Boolean))]
}
