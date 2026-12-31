// Site ke pakke shabd: "English|हिन्दी". Doctor, dawa aur patient ke naam (database ka data) nahi badalte.
const LINES = `
Home|होम
Specialities|विभाग
Doctors|डॉक्टर
Doctor|डॉक्टर
Health Checkup|हेल्थ चेकअप
Medicines|दवाइयाँ
Medicine|दवा
More|और
Login|लॉगिन
Logout|लॉगआउट
Book Appointment|अपॉइंटमेंट बुक करें
Book appointment|अपॉइंटमेंट बुक करें
Find a Doctor|डॉक्टर खोजें
Book|बुक करें
My bookings|मेरी बुकिंग
Call|कॉल
Search|खोजें
About and Certificates|हमारे बारे में और सर्टिफिकेट
Contact and Map|संपर्क और नक्शा
Patient Care|मरीज़ देखभाल
Medicine Membership|दवा मेंबरशिप
Membership|मेंबरशिप
Medicine membership|दवा मेंबरशिप
Medicine Reminder|दवा रिमाइंडर
Health Blog|हेल्थ ब्लॉग
Token Display|टोकन स्क्रीन
Photo Gallery|फ़ोटो गैलरी
Doctor Timing|डॉक्टर का समय
My Appointments|मेरी अपॉइंटमेंट
Profile and Family|प्रोफ़ाइल और परिवार
Profile|प्रोफ़ाइल
My Patients|मेरे मरीज़
Patients|मरीज़
Patient|मरीज़
Admin|एडमिन
Super Admin|सुपर एडमिन
Super|सुपर
Inventory|स्टॉक
Stock|स्टॉक
Bookings|बुकिंग
Install as app|ऐप की तरह इंस्टॉल करें
Phone me app: browser menu me "Add to Home screen" dabayein.|फ़ोन में ऐप: ब्राउज़र मेन्यू में "Add to Home screen" दबाएँ।
General Medicine|सामान्य चिकित्सा
Dental Care|दाँतों की देखभाल
Dermatology|त्वचा रोग
Child Care|बच्चों की देखभाल
Eye Care|आँखों की देखभाल
Physiotherapy|फ़िज़ियोथेरेपी
Women's Health|महिला स्वास्थ्य
Cardiology|हृदय रोग
General Physician|सामान्य डॉक्टर
Dentist|दाँत के डॉक्टर
Dermatologist|त्वचा के डॉक्टर
Pediatrician|बच्चों के डॉक्टर
Ophthalmologist|आँखों के डॉक्टर
Physiotherapist|फ़िज़ियोथेरेपिस्ट
Gynecologist|स्त्री रोग विशेषज्ञ
Cardiologist|हृदय रोग विशेषज्ञ
Fever, cough, stomach and routine care.|बुखार, खांसी, पेट और सामान्य जाँच।
Tooth pain, cleaning and gum care.|दाँत दर्द, सफ़ाई और मसूड़ों की देखभाल।
Acne, rash and hair fall.|मुँहासे, दाने और बाल झड़ना।
Health care for babies and children.|शिशु और बच्चों का इलाज।
Vision check, redness and irritation.|नज़र की जाँच, लाली और जलन।
Back, neck and joint pain.|कमर, गर्दन और जोड़ों का दर्द।
Care and advice for women.|महिलाओं की देखभाल और सलाह।
BP checks and heart health advice.|बीपी जाँच और दिल की सेहत की सलाह।
Fever and infections|बुखार और संक्रमण
Cough and cold|खांसी और ज़ुकाम
Stomach problems|पेट की दिक्कत
Routine health check|सामान्य स्वास्थ्य जाँच
Teeth cleaning|दाँतों की सफ़ाई
Cavity filling|कैविटी भरना
Gum care|मसूड़ों की देखभाल
Tooth pain advice|दाँत दर्द की सलाह
Acne care|मुँहासों का इलाज
Skin rash and allergy|दाने और एलर्जी
Hair fall consultation|बाल झड़ने की सलाह
Skin check|त्वचा की जाँच
Child fever and cough|बच्चे का बुखार और खांसी
Growth check|विकास की जाँच
Vaccination advice|टीके की सलाह
Nutrition advice|खान-पान की सलाह
Vision test|नज़र की जाँच
Glasses advice|चश्मे की सलाह
Red or itchy eyes|लाल या खुजली वाली आँखें
Screen strain|स्क्रीन से थकान
Back and neck pain|कमर और गर्दन दर्द
Joint stiffness|जोड़ों की जकड़न
Sports injury recovery|खेल की चोट से उबरना
Posture guidance|बैठने-उठने का तरीका
Period problems|माहवारी की दिक्कत
Pregnancy consultation|गर्भावस्था की सलाह
Routine check-up|नियमित जाँच
Hormonal concerns|हार्मोन की दिक्कत
Blood pressure check|ब्लड प्रेशर जाँच
Cholesterol advice|कोलेस्ट्रॉल की सलाह
Heart health review|दिल की सेहत की जाँच
Follow-up care|दोबारा दिखाना
Treatments|इलाज
Questions|सवाल
Treats|इन का इलाज
When should I see a physician?|डॉक्टर को कब दिखाएँ?
For fever, cough, weakness or a routine check. In an emergency call 112.|बुखार, खांसी, कमज़ोरी या जाँच के लिए। इमरजेंसी में 112 पर कॉल करें।
What should I bring?|साथ क्या लाएँ?
Old prescriptions and reports, if you have them.|पुराने पर्चे और रिपोर्ट, अगर हों।
BP readings, ECG and reports, if any.|बीपी की रीडिंग, ईसीजी और रिपोर्ट, अगर हों।
How often should I get a check-up?|जाँच कितने समय में करानी चाहिए?
Many dentists suggest once or twice a year. Your dentist will tell you.|कई डॉक्टर साल में एक-दो बार कहते हैं। आपके डॉक्टर बताएँगे।
Can I eat before the visit?|क्या आने से पहले खा सकते हैं?
Usually yes. Brush before you come.|आमतौर पर हाँ। आने से पहले ब्रश करें।
Should I apply cream before coming?|क्या आने से पहले क्रीम लगाएँ?
It is better to show the skin without new creams.|बिना नई क्रीम के दिखाना बेहतर है।
Will one visit be enough?|क्या एक बार दिखाना काफ़ी होगा?
Some skin concerns need follow-up visits.|त्वचा की कुछ दिक्कतों में दोबारा आना पड़ता है।
Can I book for my child?|क्या बच्चे के लिए बुक कर सकते हैं?
Yes. Add your child under Family in your profile.|हाँ। प्रोफ़ाइल में परिवार में बच्चे को जोड़ें।
What should I carry?|साथ क्या रखें?
The vaccination card and old reports.|टीकाकरण कार्ड और पुरानी रिपोर्ट।
Should I bring my glasses?|क्या चश्मा साथ लाएँ?
Yes, bring your current glasses or lenses.|हाँ, अपना चश्मा या लेंस लाएँ।
Is sudden vision loss urgent?|क्या अचानक दिखना बंद होना इमरजेंसी है?
Yes. Go to a hospital at once or call 112.|हाँ। तुरंत अस्पताल जाएँ या 112 पर कॉल करें।
What should I wear?|क्या पहनें?
Comfortable clothes that let you move.|आरामदायक कपड़े जिनमें हिलना आसान हो।
How many sessions?|कितनी बार आना होगा?
The physiotherapist decides after checking you.|जाँच के बाद फ़िज़ियोथेरेपिस्ट बताएँगे।
Can I see the doctor in private?|क्या डॉक्टर से अकेले में मिल सकते हैं?
Yes, consultation is private.|हाँ, सलाह निजी होती है।
What should I note before the visit?|आने से पहले क्या लिख लें?
Your last period date and any medicines you take.|पिछली माहवारी की तारीख और चल रही दवाइयाँ।
I have chest pain now. Should I book?|अभी सीने में दर्द है, क्या बुक करें?
No. Do not wait. Call 112 right away.|नहीं। इंतज़ार न करें, तुरंत 112 पर कॉल करें।
Care you can book in a few clicks|कुछ क्लिक में इलाज बुक करें
Doctor appointments, medicines and reports from one place.|डॉक्टर अपॉइंटमेंट, दवा और रिपोर्ट एक ही जगह।
One account for your whole family|पूरे परिवार के लिए एक अकाउंट
Book for parents and children from your own login.|अपने लॉगिन से माता-पिता और बच्चों के लिए बुक करें।
Add family|परिवार जोड़ें
Health checkup packages|हेल्थ चेकअप पैकेज
Choose a package and pick your own date and time.|पैकेज चुनें, तारीख और समय अपनी पसंद का।
See packages|पैकेज देखें
available today|आज उपलब्ध
By speciality|विभाग के अनुसार
Order Medicines|दवा मंगाएँ
Home delivery|घर पर डिलीवरी
Choose a package|पैकेज चुनें
Emergency|इमरजेंसी
Call 112|112 पर कॉल करें
Any doctor|कोई भी डॉक्टर
Date|तारीख
Find slots|समय देखें
Our Specialities|हमारे विभाग
Choose a department to see treatments and doctors|इलाज और डॉक्टर देखने के लिए विभाग चुनें
View department →|विभाग देखें →
Our Doctors|हमारे डॉक्टर
See who is free today|देखें आज कौन उपलब्ध है
All doctors|सभी डॉक्टर
Loading doctors. The first load can take a minute.|डॉक्टर लोड हो रहे हैं। पहली बार एक मिनट लग सकता है।
consultation|परामर्श शुल्क
No ratings yet|अभी कोई रेटिंग नहीं
Why choose us|हमें क्यों चुनें
Book in a minute|एक मिनट में बुकिंग
Pick a free slot without waiting on a phone call.|फ़ोन पर इंतज़ार किए बिना खाली समय चुनें।
Choose your doctor|अपना डॉक्टर चुनें
See timing, fee and ratings before you book.|बुक करने से पहले समय, फ़ीस और रेटिंग देखें।
Records in one place|सारे रिकॉर्ड एक जगह
Prescriptions and reports stay in your account.|पर्चे और रिपोर्ट आपके अकाउंट में रहते हैं।
For the whole family|पूरे परिवार के लिए
One login for parents and children.|माता-पिता और बच्चों के लिए एक लॉगिन।
Book in 3 easy steps|3 आसान कदमों में बुकिंग
Create your account|अकाउंट बनाएँ
Sign up once as a patient.|मरीज़ के रूप में एक बार साइन अप करें।
Choose doctor and time|डॉक्टर और समय चुनें
Pick a free slot that suits you.|अपनी सुविधा का खाली समय चुनें।
Visit with your token|टोकन लेकर आएँ
See your place in the line online.|लाइन में अपनी जगह ऑनलाइन देखें।
Health Checkup Packages|हेल्थ चेकअप पैकेज
Sample packages for demonstration|दिखाने के लिए नमूना पैकेज
Sample packages for demonstration. Your doctor can advise which tests you need.|दिखाने के लिए नमूना पैकेज। कौन सी जाँच चाहिए, डॉक्टर बताएँगे।
Book package|पैकेज बुक करें
Our Facilities|हमारी सुविधाएँ
Pharmacy|दवा की दुकान
Order medicines online.|ऑनलाइन दवा मंगाएँ।
Packages you can book.|बुक करने लायक पैकेज।
Online Reports|ऑनलाइन रिपोर्ट
See them after login.|लॉगिन के बाद देखें।
24x7 Emergency|24x7 इमरजेंसी
Call 112 at any time.|कभी भी 112 पर कॉल करें।
Ambulance|एम्बुलेंस
Government ambulance: call 108.|सरकारी एम्बुलेंस: 108 पर कॉल करें।
Wheelchair and Parking|व्हीलचेयर और पार्किंग
Sample: please confirm with the clinic.|नमूना: कृपया क्लिनिक से पूछ लें।
Not sure which doctor? Tap your problem|कौन सा डॉक्टर? अपनी दिक्कत चुनें
Fever|बुखार
Cough or cold|खांसी या ज़ुकाम
Headache|सिर दर्द
Stomach pain|पेट दर्द
Tooth pain|दाँत दर्द
Bleeding gums|मसूड़ों से खून
Skin rash|त्वचा पर दाने
Acne|मुँहासे
Hair fall|बाल झड़ना
Child is unwell|बच्चा बीमार है
Eye redness|आँख लाल होना
Back or joint pain|कमर या जोड़ दर्द
Period problem|माहवारी की दिक्कत
High BP|हाई बीपी
Chest pain or breathing trouble|सीने में दर्द या साँस की तकलीफ़
Suggested department:|सुझाया गया विभाग:
This can be an emergency. Do not wait for a booking.|यह इमरजेंसी हो सकती है। बुकिंग का इंतज़ार न करें।
Call 112 now|अभी 112 पर कॉल करें
This is only a guide, not medical advice.|यह सिर्फ़ मार्गदर्शन है, डॉक्टरी सलाह नहीं।
Patient Reviews|मरीज़ों की राय
Sample|नमूना
Common Questions|आम सवाल
How do I book?|बुक कैसे करें?
Login as Patient, then choose a doctor, service, date and time.|मरीज़ के रूप में लॉगिन करें, फिर डॉक्टर, सेवा, तारीख और समय चुनें।
Can I book for my parents?|क्या माता-पिता के लिए बुक कर सकते हैं?
Yes. Add them under Family in your profile.|हाँ। प्रोफ़ाइल में परिवार में उन्हें जोड़ें।
Can I cancel?|क्या रद्द कर सकते हैं?
Yes, from My Appointments.|हाँ, "मेरी अपॉइंटमेंट" से।
How do I pay for medicines?|दवा का भुगतान कैसे करें?
Cash on delivery, or the demo online payment.|डिलीवरी पर नकद, या डेमो ऑनलाइन भुगतान।
Request a call back|कॉल बैक माँगें
Your name|आपका नाम
10-digit phone|10 अंकों का फ़ोन नंबर
Phone number|फ़ोन नंबर
Any speciality|कोई भी विभाग
Call me back|मुझे कॉल करें
Sending...|भेज रहे हैं...
Loading...|लोड हो रहा है...
Close|बंद करें
Save|सेव करें
Cancel|रद्द करें
Delete|हटाएँ
Remove|हटाएँ
Edit|बदलें
Add|जोड़ें
Send|भेजें
Submit|भेजें
Confirm|पक्का करें
Approve|मंज़ूर करें
Reject|नामंज़ूर करें
pending|बाकी
confirmed|पक्की
completed|पूरी
cancelled|रद्द
approved|मंज़ूर
rejected|नामंज़ूर
placed|ऑर्डर हुआ
packed|पैक हुआ
delivered|पहुँच गया
Book an Appointment|अपॉइंटमेंट बुक करें
Service|सेवा
Time|समय
Appointment for|किसके लिए
Myself|खुद के लिए
+ Add a family member|+ परिवार का सदस्य जोड़ें
Choose doctor|डॉक्टर चुनें
Choose service|सेवा चुनें
Pick a date|तारीख चुनें
Today|आज
Pick a time|समय चुनें
Select a doctor and date to see the time slots.|समय देखने के लिए डॉक्टर और तारीख चुनें।
The doctor is on leave that day. Choose another date.|उस दिन डॉक्टर छुट्टी पर हैं। दूसरी तारीख चुनें।
The doctor is on leave that day.|उस दिन डॉक्टर छुट्टी पर हैं।
Morning|सुबह
Evening|शाम
Payment|भुगतान
Pay at clinic|क्लिनिक पर भुगतान
Pay online (Demo)|ऑनलाइन भुगतान (डेमो)
Confirm Booking|बुकिंग पक्की करें
Booking...|बुक हो रही है...
Booking request sent|बुकिंग भेज दी गई
Your token|आपका टोकन
Token|टोकन
Download PDF slip|पर्ची डाउनलोड करें
Add to calendar|कैलेंडर में जोड़ें
DEMO — no real money|डेमो — असली पैसा नहीं
Test successful payment|सफल भुगतान आज़माएँ
Test failed payment|असफल भुगतान आज़माएँ
Demo payment failed. Try again.|डेमो भुगतान नहीं हुआ। दोबारा कोशिश करें।
Processing...|हो रहा है...
No appointments yet.|अभी कोई अपॉइंटमेंट नहीं।
Book one|बुक करें
patient(s) before you|मरीज़ आपसे पहले
demo paid|डेमो भुगतान
Calendar|कैलेंडर
Reschedule|समय बदलें
WhatsApp|व्हाट्सऐप
Slip|पर्ची
Prescription|पर्चा
Book again|दोबारा बुक करें
New date|नई तारीख
After a change the clinic confirms it again.|बदलने के बाद क्लिनिक दोबारा पक्का करेगा।
Show at reception|रिसेप्शन पर दिखाएँ
Rate your visit:|अपनी विज़िट को रेट करें:
Your rating:|आपकी रेटिंग:
Comment (optional, shown without your name)|टिप्पणी (वैकल्पिक, बिना नाम के दिखेगी)
Online Medicine Store|ऑनलाइन दवा दुकान
Search medicines...|दवा खोजें...
All categories|सभी श्रेणियाँ
All medicines|सभी दवाइयाँ
Can order online|ऑनलाइन मिलने वाली
Needs prescription|पर्चा ज़रूरी
Name A-Z|नाम के क्रम से
Price: low to high|दाम: कम से ज़्यादा
Price: high to low|दाम: ज़्यादा से कम
Order online|ऑनलाइन मंगाएँ
Out of stock|स्टॉक ख़त्म
Prescription needed|पर्चा ज़रूरी
Upload prescription or visit store|पर्चा अपलोड करें या दुकान पर आएँ
No medicine matches these filters.|इस फ़िल्टर में कोई दवा नहीं।
Set a medicine reminder|दवा रिमाइंडर लगाएँ
Upload prescription|पर्चा अपलोड करें
For medicines that need a prescription. The pharmacy checks it and replies.|पर्चे वाली दवा के लिए। दुकान जाँच कर जवाब देगी।
Note (optional)|नोट (वैकल्पिक)
Send prescription|पर्चा भेजें
Login to upload|अपलोड के लिए लॉगिन करें
Your Cart|आपका कार्ट
Phone|फ़ोन
Full delivery address|पूरा पता
Use my location|मेरी लोकेशन लें
✓ Location added|✓ लोकेशन जुड़ गई
Finding...|खोज रहे हैं...
Check my location on map|नक्शे पर लोकेशन देखें
Cash on delivery|डिलीवरी पर नकद
Online (Demo)|ऑनलाइन (डेमो)
Place Order|ऑर्डर करें
Placing...|ऑर्डर हो रहा है...
Login to order|ऑर्डर के लिए लॉगिन करें
My Orders|मेरे ऑर्डर
Order again|दोबारा मंगाएँ
Sample plans for demonstration. Discount applies to online medicine orders.|दिखाने के लिए नमूना प्लान। छूट ऑनलाइन दवा ऑर्डर पर।
Join|जुड़ें
Active|चालू
Login as patient|मरीज़ लॉगिन करें
Adds a daily alarm to your phone calendar. Follow your doctor's advice for dose and time.|फ़ोन के कैलेंडर में रोज़ का अलार्म जुड़ेगा। खुराक और समय डॉक्टर के अनुसार रखें।
Medicine name|दवा का नाम
For how many days|कितने दिन तक
Start date|शुरू की तारीख
File downloaded. Open it to add the reminder to your calendar.|फ़ाइल डाउनलोड हो गई। कैलेंडर में जोड़ने के लिए खोलें।
Health Tips|सेहत के सुझाव
Stay hydrated|पानी पीते रहें
Drink water regularly through the day.|दिन भर नियमित पानी पिएँ।
Sleep well|अच्छी नींद लें
Most adults need 7 to 9 hours of sleep.|ज़्यादातर बड़ों को 7 से 9 घंटे की नींद चाहिए।
Stay active|सक्रिय रहें
Aim for about 150 minutes of moderate activity a week.|हफ़्ते में लगभग 150 मिनट हल्की कसरत करें।
Read health blog|हेल्थ ब्लॉग पढ़ें
BMI Calculator|BMI कैलकुलेटर
Height (cm)|लंबाई (सेमी)
Weight (kg)|वज़न (किलो)
Underweight range|कम वज़न
Normal range|सामान्य वज़न
Overweight range|ज़्यादा वज़न
Obesity range|मोटापा
For adults only. BMI is a rough guide, not a diagnosis. Please ask a doctor.|सिर्फ़ बड़ों के लिए। BMI एक अंदाज़ा है, जाँच नहीं। डॉक्टर से पूछें।
My Reports|मेरी रिपोर्ट
to see your reports.|अपनी रिपोर्ट देखने के लिए।
No reports yet.|अभी कोई रिपोर्ट नहीं।
No articles yet. The clinic will add them soon.|अभी कोई लेख नहीं। क्लिनिक जल्द जोड़ेगा।
No patients in the queue right now.|अभी लाइन में कोई मरीज़ नहीं।
Next token|अगला टोकन
Full screen|पूरी स्क्रीन
Find Us|हमें ढूँढें
Get Directions|रास्ता देखें
Contact & Support|संपर्क और सहायता
Your email|आपका ईमेल
How can we help?|हम कैसे मदद करें?
Registration details|पंजीकरण की जानकारी
Hospital registration no.:|अस्पताल पंजीकरण संख्या:
GST number:|GST नंबर:
Empanelment|मान्यता
To be updated|जल्द जोड़ा जाएगा
Registered Pharmacist|पंजीकृत फ़ार्मासिस्ट
The certificate will be added after renewal.|नवीनीकरण के बाद सर्टिफ़िकेट जोड़ा जाएगा।
Verify on UP Pharmacy Council website|UP फ़ार्मेसी काउंसिल की साइट पर जाँचें
My Profile|मेरी प्रोफ़ाइल
Family Members|परिवार के सदस्य
No members yet. Add one to book for them.|अभी कोई सदस्य नहीं। बुक करने के लिए जोड़ें।
Full name|पूरा नाम
Pincode|पिनकोड
Name|नाम
Age|उम्र
Relation|रिश्ता
Add member|सदस्य जोड़ें
Mother|माँ
Father|पिता
Spouse|पति/पत्नी
Child|बच्चा
Brother|भाई
Sister|बहन
Grandparent|दादा/नानी
Other|अन्य
Welcome back|वापसी पर स्वागत है
Create account|अकाउंट बनाएँ
Staff login|स्टाफ़ लॉगिन
Patient login|मरीज़ लॉगिन
Patient sign up|मरीज़ साइन अप
Doctor login|डॉक्टर लॉगिन
Admin login|एडमिन लॉगिन
Super Admin login|सुपर एडमिन लॉगिन
Email|ईमेल
Password|पासवर्ड
Confirm password|पासवर्ड दोबारा
Date of birth|जन्म तारीख
Show password|पासवर्ड दिखाएँ
Hide password|पासवर्ड छिपाएँ
Caps Lock is on.|Caps Lock चालू है।
Sign in|लॉगिन करें
Sign up|साइन अप करें
Please wait...|रुकिए...
New patient? Create an account|नए मरीज़? अकाउंट बनाएँ
Already registered? Sign in|पहले से अकाउंट है? लॉगिन करें
Your health,|आपकी सेहत,
one login away.|एक लॉगिन दूर।
Easy booking|आसान बुकिंग
Choose a doctor and a free slot|डॉक्टर और खाली समय चुनें
Your records|आपके रिकॉर्ड
Prescriptions and reports|पर्चे और रिपोर्ट
Private and secure|निजी और सुरक्षित
Passwords are stored hashed|पासवर्ड सुरक्षित रूप में रखे जाते हैं
Emergency help|इमरजेंसी मदद
For a serious emergency, call first. Do not wait for a message reply.|गंभीर इमरजेंसी में पहले कॉल करें, मैसेज के जवाब का इंतज़ार न करें।
Call ambulance 108|एम्बुलेंस 108 पर कॉल करें
Send my location on WhatsApp|WhatsApp पर मेरी लोकेशन भेजें
Help · English / Hindi|मदद · English / हिन्दी
Hello! Pick a question or type one.|नमस्ते! सवाल चुनें या लिखें।
Type your question|अपना सवाल लिखें
Timings|समय
Contact|संपर्क
Chat|चैट
Contact Us|संपर्क करें
Services|सेवाएँ
Account|अकाउंट
Login / Sign up|लॉगिन / साइन अप
Need to see a doctor?|डॉक्टर को दिखाना है?
Back to top|ऊपर जाएँ
Emergency: 24x7|इमरजेंसी: 24x7
Search doctor, speciality or medicine|डॉक्टर, विभाग या दवा खोजें
No results. Try another word.|कुछ नहीं मिला। दूसरा शब्द लिखें।
Search by name or speciality|नाम या विभाग से खोजें
View profile|प्रोफ़ाइल देखें
Share on WhatsApp|WhatsApp पर भेजें
Copy link|लिंक कॉपी करें
● No slot today|● आज समय खाली नहीं
No doctor added for this department yet. Use the call back form.|इस विभाग में अभी डॉक्टर नहीं जोड़े गए। कॉल बैक फ़ॉर्म भरें।
Page not found|पेज नहीं मिला
Go to Home|होम पर जाएँ
Open my page|मेरा पेज खोलें
This page is for another login type|यह पेज दूसरे लॉगिन के लिए है
Admin Dashboard|एडमिन डैशबोर्ड
Doctor Dashboard|डॉक्टर डैशबोर्ड
Inventory Dashboard|स्टॉक डैशबोर्ड
Super Admin Panel|सुपर एडमिन पैनल
Daily Report|दिन की रिपोर्ट
Download PDF|PDF डाउनलोड करें
Bookings by date|तारीख के अनुसार बुकिंग
Search patient name|मरीज़ का नाम खोजें
Status|स्थिति
Action|कार्रवाई
No bookings yet.|अभी कोई बुकिंग नहीं।
Call Back Requests|कॉल बैक अनुरोध
No requests yet.|अभी कोई अनुरोध नहीं।
Mark as called|कॉल हो गई
called|कॉल हो गई
Services and Packages|सेवाएँ और पैकेज
Service name|सेवा का नाम
Short description|छोटा विवरण
Consultation|परामर्श
Health package|हेल्थ पैकेज
Edit price|दाम बदलें
Uploaded Prescriptions|अपलोड किए पर्चे
No prescriptions yet.|अभी कोई पर्चा नहीं।
View photo|फ़ोटो देखें
Title|शीर्षक
Write the article|लेख लिखें
Publish|प्रकाशित करें
Today's patients|आज के मरीज़
Waiting for confirm|पक्का होना बाकी
Completed|पूरी हुई
All|सभी
No appointments.|कोई अपॉइंटमेंट नहीं।
Write prescription|पर्चा लिखें
Edit prescription|पर्चा बदलें
Diagnosis|बीमारी
Medicines (one per line)|दवाइयाँ (हर लाइन में एक)
Advice|सलाह
Save and complete|सेव करके पूरा करें
My leave days|मेरी छुट्टियाँ
Patients cannot book you on these dates.|इन तारीखों पर मरीज़ बुक नहीं कर पाएँगे।
Add leave|छुट्टी जोड़ें
Weekly off|साप्ताहिक छुट्टी
Tap the days you do not sit.|जिस दिन नहीं बैठते, उस दिन को दबाएँ।
Medicines|दवाइयाँ
Low stock|कम स्टॉक
Expiring in 60 days|60 दिन में एक्सपायर
Pending orders|बाकी ऑर्डर
Category|श्रेणी
Add Medicine|दवा जोड़ें
Expiry|एक्सपायरी
Orders|ऑर्डर
Packed|पैक हो गया
Delivered|पहुँचा दिया
Add Patient Report|मरीज़ की रिपोर्ट जोड़ें
Add Report|रिपोर्ट जोड़ें
Enquiries|पूछताछ
All users|सभी यूज़र
Add account|अकाउंट जोड़ें
Login history|लॉगिन इतिहास
Website details|वेबसाइट की जानकारी
Photo Gallery|फ़ोटो गैलरी
See all photos|सभी फ़ोटो देखें
Reception|रिसेप्शन
Consultation room|डॉक्टर का कमरा
Pharmacy counter|दवा काउंटर
Waiting area|वेटिंग एरिया
Our building|हमारी इमारत
Our team|हमारी टीम
Day-wise timing of each doctor. Booking is closed on off days.|हर डॉक्टर का दिन के अनुसार समय। छुट्टी वाले दिन बुकिंग बंद।
Off|छुट्टी
Leave|अवकाश
Sun|रवि
Mon|सोम
Tue|मंगल
Wed|बुध
Thu|गुरु
Fri|शुक्र
Sat|शनि
years|साल
/ year|/ साल
(Directions)|(रास्ता)
OPD:|OPD समय:
login|लॉगिन
accounts are created by the clinic. There is no sign up.|के अकाउंट क्लिनिक बनाता है। यहाँ साइन अप नहीं है।
· Emergency 24x7|· इमरजेंसी 24x7
/ Specialities /|/ विभाग /
Sample profile.|नमूना प्रोफ़ाइल।
at|को
Booking Check|बुकिंग जाँच
Welcome,|स्वागत है,
Expired|एक्सपायर हो चुकी
Expiring within 60 days|60 दिन में एक्सपायर
Fees of confirmed and completed bookings: ₹|पक्की और पूरी बुकिंग की फ़ीस: ₹
Price ₹|दाम ₹
Price|दाम
low|कम
out|ख़त्म
expired|एक्सपायर
soon|जल्द
COD|नकद
No messages yet.|अभी कोई संदेश नहीं।
Patient email|मरीज़ का ईमेल
Report title|रिपोर्ट का नाम
Notes|नोट
patient|मरीज़
doctor|डॉक्टर
admin|एडमिन
superadmin|सुपर एडमिन
Bookings and services|बुकिंग और सेवाएँ
Inventory and orders|स्टॉक और ऑर्डर
Role|भूमिका
DOB|जन्म तारीख
Last login|आख़िरी लॉगिन
Block|बंद करें
Unblock|चालू करें
New password|नया पासवर्ड
Search name, email or role|नाम, ईमेल या भूमिका खोजें
`;

export const HI = Object.fromEntries(LINES.trim().split('\n').map(line => line.split('|')));

// jin vakyon me number ya naam aata hai
export const PATTERNS = [
  [/^(\d+) years experience$/, m => `${m[1]} साल का अनुभव`],
  [/^(\d+)% off on medicine orders$/, m => `दवा ऑर्डर पर ${m[1]}% छूट`],
  [/^Last seen: (.+) · Waiting: (\d+)$/, m => `आख़िरी देखा: ${m[1]} · इंतज़ार में: ${m[2]}`],
  [/^Born (.+)$/, m => `जन्म ${m[1]}`],
  [/^More about (.+) →$/, m => `${HI[m[1]] || m[1]} के बारे में →`],
  [/^Talk to our (.+) about it\.$/, () => 'इसके लिए हमारे विशेषज्ञ से बात करें।'],
  [/^(.+) \((\d+) left\)$/, m => `${m[1]} (${m[2]} बची)`],
  [/^● Available today (.+)$/, m => `● आज उपलब्ध ${m[1]}`],
  [/^(\d+) doctors?$/, m => `${m[1]} डॉक्टर`],
  [/^Good (Morning|Afternoon|Evening)(.*)$/, m => `${{ Morning: 'सुप्रभात', Afternoon: 'नमस्कार', Evening: 'शुभ संध्या' }[m[1]]}${m[2]}`],
  [/^Cart: (\d+) item\(s\) · (.+)$/, m => `कार्ट: ${m[1]} आइटम · ${m[2]}`],
];
