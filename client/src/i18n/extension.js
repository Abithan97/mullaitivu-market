// Interface strings stay available even when external translation services are offline.
const rows=`
aiScoreLabel|AI generation score|AI உருவாக்க மதிப்பெண்|AI නිර්මාණ ලකුණු
consentVision|Send the first photo to Google Gemini to check visible damage and read the code. Results are public. Google may use free-tier photos to improve products. Exclude personal data.|சேதம் மற்றும் குறியீட்டைச் சரிபார்க்க முதல் படத்தை Google Gemini க்கு அனுப்பு. முடிவுகள் பொதுவானவை. இலவசச் சேவையின் படங்களை Google மேம்பாட்டுக்குப் பயன்படுத்தலாம். தனிப்பட்ட தகவல்களை நீக்கவும்.|හානි සහ කේතය පරීක්ෂා කිරීමට පළමු ඡායාරූපය Google Gemini වෙත යවන්න. ප්‍රතිඵල ප්‍රසිද්ධයි. නොමිලේ යවන ඡායාරූප Google විසින් වැඩිදියුණු කිරීම් සඳහා භාවිත කළ හැක. පෞද්ගලික තොරතුරු ඉවත් කරන්න.
visibleDamage|Possible visible damage. Ask the seller for details.|சேதம் இருக்கலாம். விற்பனையாளரிடம் கேட்கவும்.|හානි තිබිය හැක. විකුණුම්කරුගෙන් විමසන්න.
noDamage|No obvious surface damage detected.|வெளிப்படையான சேதம் தெரியவில்லை.|පැහැදිලි මතුපිට හානියක් හඳුනාගෙන නැත.
unclearView|Cannot assess the product from this photo.|இந்தப் படத்தில் பொருளை மதிப்பிட முடியவில்லை.|මෙම ඡායාරූපයෙන් ඇගයිය නොහැක.
readCode|The code read by AI matches. Check the photo yourself.|AI வாசித்த குறியீடு பொருந்துகிறது. படத்தையும் சரிபார்க்கவும்.|AI කියවූ කේතය ගැළපේ. ඡායාරූපයද බලන්න.
unreadCode|Code missing, unreadable or different. Check manually.|குறியீட்டை வாசிக்க முடியவில்லை அல்லது பொருந்தவில்லை. நேரடியாகச் சரிபார்க்கவும்.|කේතය කියවිය නොහැක හෝ නොගැළපේ. පරීක්ෂා කරන්න.
reviewHint|You can rate this item after the seller marks your order delivered.|விற்பனையாளர் வழங்கியதாகக் குறித்த பின் மதிப்பிடலாம்.|විකුණුම්කරු භාර දුන් බව සඳහන් කළ පසු ඇගයිය හැක.
sellerQuestions|Buyer price questions appear here. Reply with a unit price. For orders at a different price, send a quote under Buying requests.|விலை விசாரணைகளுக்கு அலகு விலையுடன் பதிலளிக்கவும். மாற்று விலைக்கு கொள்வனவுத் தேவைகளில் சலுகை அனுப்பவும்.|මිල විමසීම් සඳහා ඒකක මිල දෙන්න. වෙනත් මිලකට ඇණවුම් සඳහා ඉල්ලීම් හරහා මිල යවන්න.
buyerQuestions|Choose Ask for a price on a product. Replies are estimates. Use Buying requests to order at an agreed price.|பொருளில் விலை கேட்கவும். பதில் ஒரு மதிப்பீடு. ஒப்புக்கொண்ட விலைக்கு கொள்வனவுத் தேவைகளைப் பயன்படுத்தவும்.|භාණ්ඩයක මිල විමසන්න. පිළිතුරු ඇස්තමේන්තු පමණි. එකඟ මිලකට ඉල්ලීම් භාවිත කරන්න.
reply|Send price|விலையை அனுப்பு|මිල යවන්න
priceRequired|Enter a valid unit price.|சரியான அலகு விலை தேவை.|වලංගු ඒකක මිලක් දෙන්න.
notices|Alerts|அறிவிப்புகள்|දැනුම්දීම්
noAlerts|No alerts yet|அறிவிப்புகள் இல்லை|දැනුම්දීම් නැත
readAll|Mark all as read|அனைத்தையும் படித்ததாகக் குறி|සියල්ල කියවූ ලෙස සලකන්න
matchAlert|Possible match for your request|உங்கள் தேவைக்குப் பொருந்தக்கூடிய பொருள்|ඉල්ලීමට ගැළපිය හැකි භාණ්ඩයක්
offerAlert|New quotation|புதிய விலைச் சலுகை|නව මිලක්
questionAlert|New price enquiry|புதிய விலை விசாரணை|නව මිල විමසීමක්
replyAlert|Price enquiry answered|விலை விசாரணைக்குப் பதில்|මිල විමසීමට පිළිතුරක්
openCam|Take a photo|படம் எடு|ඡායාරූපයක් ගන්න
snap|Capture|படம்பிடி|ඡායාරූපය ගන්න
writeCode|Write this code on paper and include it beside the product. Save within 5 minutes.|இந்தக் குறியீட்டைக் காகிதத்தில் எழுதி பொருளருகே வைத்துப் படம் எடுக்கவும். 5 நிமிடங்களில் சேமிக்கவும்.|කේතය කඩදාසියක ලියා භාණ්ඩය අසල තබා ඡායාරූපය ගන්න. විනාඩි 5ක් තුළ සුරකින්න.
submitBy|Save before|இந்த நேரத்திற்குள் சேமிக்கவும்|පෙර සුරකින්න
cameraError|Allow camera access on HTTPS or localhost, or choose a photo below.|கேமரா அனுமதி வழங்கவும் அல்லது படத்தைத் தேர்ந்தெடுக்கவும்.|කැමරාවට අවසර දෙන්න හෝ පින්තූරයක් තෝරන්න.
finishCam|Take the photo or close the camera before saving.|படம் எடுக்கவும் அல்லது கேமராவை மூடவும்.|ඡායාරූපය ගන්න හෝ කැමරාව වසන්න.
retake|Code expired or used. Remove the first photo and retake it.|குறியீடு முடிந்தது. முதல் படத்தை நீக்கி மீண்டும் எடுக்கவும்.|කේතය අවලංගුයි. පළමු ඡායාරූපය ඉවත් කර නැවත ගන්න.
duplicateSet|Remove duplicate photos.|ஒரே படத்தை மீண்டும் சேர்க்க வேண்டாம்.|එකම ඡායාරූපය දෙවරක් ඇතුළත් නොකරන්න.
smallPhoto|Low resolution. Try a larger image.|தெளிவு குறைவு. பெரிய படத்தைப் பயன்படுத்தவும்.|විභේදනය අඩුයි. විශාල රූපයක් ගන්න.
exposure|Check lighting before saving.|வெளிச்சத்தைச் சரிபார்க்கவும்.|ආලෝකය පරීක්ෂා කරන්න.
lowDetail|Limited detail. Check the focus.|படத்தின் தெளிவைச் சரிபார்க்கவும்.|නාභිගත කිරීම පරීක්ෂා කරන්න.
received|Photo received|படம் பெறப்பட்டது|ඡායාරූපය ලැබුණි
compareCode|Check the handwritten code in the photo against|படத்தில் எழுதிய குறியீட்டை ஒப்பிடவும்|ඡායාරූපයේ ලියූ කේතය සසඳන්න
reused|Identical file found in another listing.|இதே படம் இன்னொரு பதிவிலும் உள்ளது.|මෙම ගොනුව වෙනත් දැන්වීමකද ඇත.
consentAI|Send these photos to Sightengine for AI detection and show results publicly. Avoid personal details.|AI சோதனைக்காகப் படங்களை Sightengine க்கு அனுப்பி முடிவைப் பொதுவில் காட்டு. தனிப்பட்ட தகவல்களைத் தவிர்க்கவும்.|AI පරීක්ෂාවට ඡායාරූප Sightengine වෙත යවා ප්‍රතිඵල ප්‍රසිද්ධ කරන්න. පුද්ගලික තොරතුරු ඉවත් කරන්න.
unchecked|No AI image check|AI படச் சோதனை செய்யவில்லை|AI පරීක්ෂාව කර නැත
scanFailed|AI check unavailable|AI சோதனை கிடைக்கவில்லை|AI පරීක්ෂාව නොමැත
checkAI|Possible AI generation. Ask for another photo.|AI மூலம் உருவாக்கியிருக்கலாம். வேறு படம் கேட்கவும்.|AI මගින් නිර්මාණය වූවක් විය හැක. තවත් ඡායාරූපයක් ඉල්ලන්න.
noStrongSignal|No strong AI signal detected.|வலுவான AI அறிகுறி இல்லை.|ප්‍රබල AI ලකුණු හමු නොවීය.
photoLimits|These checks cannot confirm capture time, authenticity or food safety.|இவை படம் எடுத்த நேரம், உண்மைத் தன்மை அல்லது உணவுப் பாதுகாப்பை உறுதிப்படுத்தாது.|මෙයින් ගත් වේලාව, සත්‍යතාව හෝ ආහාර සුරක්ෂිතතාව තහවුරු නොවේ.
profile|My profile|என் சுயவிவரம்|මගේ පැතිකඩ
avatar|Profile photo (up to 5 MB)|சுயவிவரப் படம் (5 MB வரை)|පැතිකඩ ඡායාරූපය (5 MB දක්වා)
bio|About your business|உங்கள் தொழில் பற்றி|ඔබේ ව්‍යාපාරය ගැන
publicInfo|Buyers see your name, town, photo and introduction. Leave out private details.|பெயர், ஊர், படம், அறிமுகம் ஆகியவை வாங்குபவர்களுக்குத் தெரியும். தனிப்பட்ட தகவல்களைத் தவிர்க்கவும்.|ගැනුම්කරුවන්ට නම, නගරය, ඡායාරූපය සහ හැඳින්වීම පෙනේ. පුද්ගලික තොරතුරු ඇතුළත් නොකරන්න.
saved|Changes saved|மாற்றங்கள் சேமிக்கப்பட்டன|වෙනස්කම් සුරකින ලදී
sales|Sales overview|விற்பனைச் சுருக்கம்|විකුණුම් සාරාංශය
deliveredValue|Delivered goods · demo|வழங்கிய பொருட்கள் · மாதிரி|භාරදුන් භාණ්ඩ · ආදර්ශය
pendingValue|Pending goods value|நிலுவையிலுள்ள பொருட்களின் மதிப்பு|ඉතිරි ඇණවුම් වටිනාකම
liveStock|Active products|விற்பனையிலுள்ள பொருட்கள்|සක්‍රිය නිෂ්පාදන
byMonth|Sales by order month|மாதாந்த விற்பனை|මාසික විකුණුම්
best|Top products|அதிகம் விற்ற பொருட்கள்|වැඩියෙන්ම අලෙවි වූ භාණ්ඩ
soldUnits|Units sold|விற்ற அளவு|අලෙවි කළ ප්‍රමාණය
freshness|Freshness & storage|புதுமையும் சேமிப்பும்|නැවුම් බව සහ ගබඩා කිරීම
harvested|Caught or harvested|பிடித்த அல்லது அறுவடை செய்த நேரம்|ඇල්ලූ හෝ අස්වනු නෙළූ වේලාව
cutoff|Order by|ஆர்டர் செய்ய இறுதி நேரம்|ඇණවුම් කළ හැකි අවසන් වේලාව
storage|Storage|சேமிப்பு முறை|ගබඩා ක්‍රමය
ambient|Room temperature|அறை வெப்பநிலை|කාමර උෂ්ණත්වය
iced|On ice|பனிக்கட்டியில்|අයිස් මත
chilled|Chilled|குளிரூட்டியது|ශීත කළ
frozen|Frozen|உறைய வைத்தது|අධිශීත කළ
clockNote|Sri Lanka time. Seller-provided details do not guarantee food safety.|இலங்கை நேரம். விற்பனையாளர் தகவல் உணவுப் பாதுகாப்புக்கான உத்தரவாதமல்ல.|ශ්‍රී ලංකා වේලාව. විකුණුම්කරුගේ තොරතුරු ආහාර සුරක්ෂිතතාව සහතික නොකරයි.
images|Up to 4 photos · JPG, PNG or WebP · 5 MB each|4 படங்கள் வரை · JPG, PNG, WebP · தலா 5 MB|ඡායාරූප 4ක් දක්වා · JPG, PNG, WebP · එකක් 5 MB
replaceSet|New uploads replace all existing photos.|புதிய படங்கள் பழைய படங்கள் அனைத்தையும் மாற்றும்.|නව ඡායාරූප සියලු පැරණි ඒවා වෙනුවට යෙදේ.
removeSet|Remove all photos|எல்லாப் படங்களையும் நீக்கு|සියලු ඡායාරූප ඉවත් කරන්න
noCutoff|No order deadline provided|இறுதி நேரம் குறிப்பிடப்படவில்லை|අවසන් වේලාව සඳහන් කර නැත
expired|Expired|காலாவதியானது|කල් ඉකුත් වී ඇත
endsSoon|Ends within 24 hours|24 மணிநேரத்தில் முடியும்|පැය 24ක් තුළ අවසන් වේ
badDates|Check the harvest time and enter a future order deadline.|அறுவடை நேரத்தைச் சரிபார்த்து எதிர்கால இறுதி நேரத்தை இடவும்.|අස්වනු වේලාව පරීක්‍ෂා කර ඉදිරි අවසන් වේලාවක් දෙන්න.
badStorage|Select a storage method.|சேமிப்பு முறையைத் தெரிவுசெய்க.|ගබඩා ක්‍රමයක් තෝරන්න.
noImage|No photo|படம் இல்லை|ඡායාරූපයක් නැත
viewProduct|View product|பொருளைப் பார்|භාණ්ඩය බලන්න
shareProduct|Share|பகிர்|බෙදාගන්න
copied|Link copied|இணைப்பு நகலெடுக்கப்பட்டது|සබැඳිය පිටපත් විය
copyManually|Copy this link|இந்த இணைப்பை நகலெடுக்கவும்|මෙම සබැඳිය පිටපත් කරන්න
reviews|Buyer reviews|வாங்கியவர்களின் கருத்துகள்|ගැනුම්කරුවන්ගේ අදහස්
verifiedDemo|Verified demo order|சரிபார்த்த மாதிரி ஆர்டர்|තහවුරු කළ ආදර්ශ ඇණවුම
noReviews|No ratings yet|மதிப்பீடு இல்லை|තවම ඇගයීම් නැත
reviewed|Review submitted|கருத்து பதிவானது|අදහස යවන ලදී
review|Review product|பொருளை மதிப்பிடு|භාණ්ඩය ඇගයීම
publicComment|Public comment (optional)|பொதுக் கருத்து (விருப்பம்)|පොදු අදහස (විකල්ප)
rating|Rating|மதிப்பீடு|ඇගයීම
postReview|Publish review|கருத்தைப் பதிவிடு|අදහස පළ කරන්න
invalidReview|Choose 1–5 stars and use up to 600 characters.|1–5 நட்சத்திரங்களைத் தேர்ந்தெடுத்து 600 எழுத்துகள் வரை எழுதுக.|තරු 1–5 අතර තෝරා අකුරු 600ක් දක්වා ලියන්න.
purchaseRequired|Only completed orders can be reviewed.|நிறைவடைந்த ஆர்டர்களை மட்டும் மதிப்பிடலாம்.|සම්පූර්ණ කළ ඇණවුම් පමණක් ඇගයිය හැක.
requirements|Buying requests|கொள்வனவுத் தேவைகள்|මිලදී ගැනීමේ ඉල්ලීම්
buyerIntro|Compare private quotations. A separate checkout keeps your regular cart intact.|தனிப்பட்ட விலைச் சலுகைகளை ஒப்பிடுங்கள். தனியே ஆர்டர் செய்வதால் உங்கள் கூடை மாறாது.|පෞද්ගලික මිල ගණන් සසඳන්න. වෙනම ගෙවීම නිසා ඔබේ කරත්තය වෙනස් නොවේ.
sellerIntro|Offer one product for the full quantity. Only the buyer can see competing quotes.|முழு அளவுக்கும் ஒரு பொருளை வழங்கவும். மற்ற விலைகளை வாங்குபவர் மட்டுமே காணலாம்.|සම්පූර්ණ ප්‍රමාණයට එක් භාණ්ඩයක් ලබා දෙන්න. වෙනත් මිල ගණන් පෙනෙන්නේ ගැනුම්කරුට පමණි.
newRequirement|Request a product|பொருளைக் கோரு|භාණ්ඩයක් ඉල්ලන්න
wanted|Product needed|தேவையான பொருள்|අවශ්‍ය භාණ්ඩය
targetPrice|Target per unit (LKR, optional)|எதிர்பார்க்கும் அலகு விலை (ரூ., விருப்பம்)|අපේක්‍ෂිත ඒකක මිල (රු., විකල්ප)
townOnly|Delivery town only|விநியோக ஊர் மட்டும்|භාරදිය යුතු නගරය පමණි
deadline|Quotes close|விலை கூற இறுதி நேரம்|මිල ගණන් අවසන් වන වේලාව
requiredBy|Needed by|தேவைப்படும் நேரம்|අවශ්‍ය වේලාව
requestNotice|Sri Lanka time. Sellers see this request. Omit phone numbers and street addresses.|இலங்கை நேரம். விற்பனையாளர்கள் இதைக் காண்பார்கள். தொலைபேசி எண், வீட்டு முகவரியை இட வேண்டாம்.|ශ්‍රී ලංකා වේලාව. විකුණුම්කරුවන්ට මෙය පෙනේ. දුරකථන අංක හෝ ලිපින ඇතුළත් නොකරන්න.
postRequest|Post request|கோரிக்கையைப் பதிவிடு|ඉල්ලීම පළ කරන්න
quotations|Quotations|விலைச் சலுகைகள்|මිල ගණන්
matchListing|Matching product|பொருத்தமான பொருள்|ගැළපෙන භාණ්ඩය
unitPrice|Offer (LKR)|சலுகை (ரூ.)|මිල (රු.)
sendOffer|Send quote|விலையை அனுப்பு|මිල යවන්න
withdraw|Withdraw quote|சலுகையை மீளப்பெறு|මිල ඉවත් කරන්න
needStock|Add a listing with the requested unit and quantity|கோரிய அலகிலும் அளவிலும் பொருளைச் சேர்க்கவும்|ඉල්ලූ ඒකකයට හා ප්‍රමාණයට භාණ්ඩයක් එක් කරන්න
checkRequest|Check quantity, price and dates. The deadline must be in the future and no later than delivery.|அளவு, விலை, திகதிகளைச் சரிபார்க்கவும். இறுதி நேரம் இப்போதைக்கும் விநியோகத்துக்கும் இடையில் இருக்க வேண்டும்.|ප්‍රමාණය, මිල සහ දිනයන් පරීක්ෂා කරන්න. අවසන් වේලාව දැන් සහ භාරදීම අතර විය යුතුය.
offerError|Quote unavailable. Refresh the request and check stock.|சலுகை கிடைக்கவில்லை. புதுப்பித்துக் கையிருப்பைச் சரிபார்க்கவும்.|මිල ලබා ගත නොහැක. යාවත්කාලීන කර තොගය බලන්න.
req_open|Open|திறந்துள்ளது|විවෘතයි
req_ordered|Ordered|ஆர்டர் செய்யப்பட்டது|ඇණවුම් කළා
req_closed|Closed|மூடப்பட்டது|වසා ඇත
req_expired|Expired|முடிவடைந்தது|කල් ඉකුත් විය
reloadList|Refresh|புதுப்பி|යාවත්කාලීන කරන්න
noNeeds|No requests here yet.|இன்னும் கோரிக்கைகள் இல்லை.|තවම ඉල්ලීම් නැත.
viewOffer|Review quote|சலுகையைப் பார்|මිල බලන්න
quoteCheckout|Quotation checkout|சலுகை ஆர்டர்|මිල අනුව ගෙවීම
closeRequest|Close request|கோரிக்கையை மூடு|ඉල්ලීම වසන්න
`
const labels=new Map(rows.trim().split('\n').map(row=>{const [key,...translations]=row.split('|');return [key,translations]}))
export const extensionLabel=(lang,key)=>labels.get(key)?.[lang==='ta'?1:lang==='si'?2:0]
