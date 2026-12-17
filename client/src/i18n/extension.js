// Interface strings stay available even when external translation services are offline.
const rows=`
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
