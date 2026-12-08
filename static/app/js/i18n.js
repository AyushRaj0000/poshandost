/* PoshanSetu i18n — Hindi-first. Add a language by adding one object below and one entry in LANGS. */
(function () {
  var LANGS = [
    { code: "hi", label: "हिन्दी", tts: "hi-IN", locale: "hi-IN" },
    { code: "en", label: "English", tts: "en-IN", locale: "en-IN" },
    { code: "mr", label: "मराठी", tts: "mr-IN", locale: "mr-IN" },
    { code: "bn", label: "বাংলা", tts: "bn-IN", locale: "bn-IN" }
  ];

  var T = {
    hi: {
      "app.name": "पोषण सेतु", "app.tag": "हर बच्चा गिना जाए, हर जोखिम समय पर पकड़ा जाए",
      "login.title": "नमस्ते 🙏", "login.sub": "अपने खाते में जाएँ", "login.user": "यूज़रनेम", "login.pass": "पासवर्ड", "login.btn": "अंदर जाएँ",
      "login.err": "यूज़रनेम या पासवर्ड गलत है", "login.net": "पहली बार इंटरनेट से जुड़कर साइन-इन करें", "login.demo": "डेमो: aww1 / demo1234",
      "nav.today": "आज", "nav.children": "बच्चे", "nav.attendance": "हाज़िरी", "nav.dashboard": "सारांश", "nav.settings": "सेटिंग",
      "today.hello": "नमस्ते, {name}", "today.title": "आज के {n} मुख्य कार्य", "today.pending": "{n} बच्चों को देखना बाकी है",
      "today.empty.t": "शाबाश! आज का काम पूरा", "today.empty.d": "आज कोई जोखिम वाला बच्चा बाकी नहीं है।",
      "today.more": "सूची में {n} और बच्चे जोखिम में हैं", "today.okpct": "बच्चे ठीक हैं", "today.done": "{n} मुलाकातें हो चुकीं",
      "level.red": "लाल अलर्ट", "level.yellow": "पीला अलर्ट", "level.green": "सब ठीक",
      "card.reason": "कारण", "card.action": "काम", "card.listen": "सुझाव सुनें", "card.log": "मुलाकात दर्ज करें", "card.open": "प्रोफ़ाइल खोलें",
      "children.title": "बच्चे", "children.search": "नाम से खोजें", "filter.all": "सभी", "children.none": "कोई बच्चा नहीं मिला", "children.add": "बच्चा जोड़ें",
      "att.title": "आज की हाज़िरी", "att.sub": "{p} आए · {a} नहीं आए · {u} बाकी", "att.all": "सबको 'आया' करें", "att.present": "आया", "att.absent": "नहीं आया",
      "p.why": "यह अलर्ट क्यों?", "p.quick": "जल्दी दर्ज करें", "p.measure": "वज़न / बाँह", "p.ration": "राशन", "p.sick": "बीमारी", "p.family": "घर की बात", "p.visit": "घर की मुलाकात",
      "p.growth": "वज़न का इतिहास", "p.att14": "पिछले 14 दिन", "p.rations": "घर ले जाने वाला राशन", "p.visits": "पिछली मुलाकातें", "p.case": "देखभाल की स्थिति",
      "p.mother": "माँ", "p.none": "अभी कुछ दर्ज नहीं", "p.provisional": "फ़ोन पर दर्ज — सिंक होने पर अलर्ट पक्का होगा",
      "m.title": "वज़न और बाँह की माप", "m.weight": "वज़न (किलो)", "m.muac": "बाँह की माप – MUAC (सेमी)", "m.height": "लंबाई (सेमी)", "m.measured": "नापा गया", "m.save": "सुरक्षित करें",
      "m.zone.red": "बहुत कम — आज ही रेफर करें", "m.zone.yellow": "कम — ध्यान रखें", "m.zone.green": "ठीक है",
      "ration.q": "इस महीने का राशन लिया?", "ration.yes": "ले लिया", "ration.no": "नहीं लिया",
      "ill.q": "क्या तकलीफ़ है?", "hh.q": "घर में क्या बदला?",
      "illness.diarrhea": "दस्त", "illness.fever": "बुखार", "illness.vomiting": "उल्टी", "illness.breathing": "साँस की तकलीफ़", "illness.danger": "खतरे का निशान",
      "hh.migration": "पलायन / बाहर गए", "hh.pregnancy": "माँ फिर गर्भवती", "hh.debt": "कर्ज़ / पैसे की तंगी", "hh.water": "पानी की समस्या", "hh.other": "कुछ और",
      "visit.title": "घर की मुलाकात", "visit.step": "सवाल {i} / 3",
      "visit.q1": "क्या बच्चे को उल्टी, दस्त, बुखार या साँस की तकलीफ़ है?",
      "visit.q2": "क्या बच्चे को दिन में 3 बार गाढ़ा दलिया/खिचड़ी अलग से खिलाई जा रही है?",
      "visit.q3": "क्या उबला पानी पिलाया जाता है और खिलाने से पहले हाथ धोए जाते हैं?",
      "visit.which": "कौन-सी तकलीफ़?", "visit.outcome": "आज आपने क्या किया?", "visit.note": "बोलकर नोट लिखें", "visit.save": "मुलाकात दर्ज करें", "visit.next": "आगे",
      "out.counselled": "माँ को समझाया", "out.referred": "रेफर किया", "out.recovered": "बच्चा ठीक हुआ", "out.not_found": "घर पर नहीं मिले",
      "yes": "हाँ", "no": "नहीं",
      "stage.flagged": "चिह्नित", "stage.visited": "देखा गया", "stage.referred": "रेफर", "stage.recovered": "ठीक",
      "esc.aww": "आपके पास", "esc.asha": "आशा दीदी को सूचना", "esc.supervisor": "सुपरवाइज़र को सूचना", "esc.cdpo": "CDPO को सूचना", "case.idle": "{n} दिन से कोई कार्रवाई नहीं",
      "dash.title": "सारांश", "dash.children": "कुल बच्चे", "dash.stages": "देखभाल की कड़ी", "dash.hot": "जोखिम वाले केंद्र", "dash.esc": "आगे बढ़ाने वाले मामले",
      "dash.priority": "लाल अलर्ट वाले बच्चे", "dash.import": "पोषण ट्रैकर CSV जोड़ें", "dash.import.help": "मासिक CSV चुनें; बच्चे माँ की ID और नाम से मिलाए जाते हैं।",
      "dash.choose": "CSV फ़ाइल चुनें", "dash.imp.result": "{c} नए · {m} मिले · {n} माप जुड़े", "dash.recovered": "30 दिन में ठीक हुए", "dash.none": "यहाँ कुछ नहीं",
      "dash.center": "केंद्र", "dash.offline": "ताज़ा आँकड़ों के लिए इंटरनेट चाहिए",
      "sync.online": "जुड़ा हुआ", "sync.offline": "ऑफ़लाइन — बाद में भेजेंगे", "sync.pending": "{n} भेजना बाकी", "sync.done": "सब भेज दिया", "sync.now": "अभी भेजें", "sync.fail": "सर्वर से नहीं जुड़ सका",
      "set.title": "सेटिंग", "set.lang": "भाषा", "set.sync": "डेटा", "set.logout": "बाहर निकलें", "set.install": "होम स्क्रीन पर जोड़ें", "set.about": "पोषण सेतु — AI सहायता करता है, निदान नहीं।", "set.installed": "ऐप इंस्टॉल है", "set.lite": "हल्का मोड (धीमे फ़ोन के लिए)", "set.display": "डिस्प्ले",
      "add.title": "नया बच्चा", "add.name": "बच्चे का नाम", "add.dob": "जन्म तिथि", "add.sex": "लड़की / लड़का", "add.girl": "लड़की", "add.boy": "लड़का", "add.mother": "माँ का नाम", "add.phone": "फ़ोन", "add.save": "जोड़ें",
      "toast.saved": "दर्ज हो गया ✓", "toast.queued": "फ़ोन में सुरक्षित — नेट आने पर भेजेंगे", "toast.voice.none": "इस फ़ोन पर आवाज़ से लिखना नहीं चलता", "toast.tts.none": "आवाज़ उपलब्ध नहीं", "err.generic": "कुछ गड़बड़ हुई, फिर कोशिश करें", "toast.synced": "सब सिंक हो गया ✓",
      "voice.tap": "माइक दबाकर बोलें", "voice.listening": "सुन रहे हैं…",
      "back": "पीछे", "cancel": "रद्द", "close": "बंद करें", "today": "आज",
      "age.mo": "{n} माह", "age.yr": "{n} वर्ष",
      "r.muac_sam": "बाँह की माप {muac} सेमी — बहुत कम", "r.muac_mam": "बाँह की माप {muac} सेमी — कम",
      "r.wfh_sam": "लंबाई के हिसाब से वज़न बहुत कम", "r.wfh_mam": "लंबाई के हिसाब से वज़न कम",
      "r.danger_sign": "खतरे का निशान (साँस की तकलीफ़ / बहुत बीमार)", "r.weight_loss": "{days} दिन में वज़न {grams} ग्राम घटा",
      "r.weight_stagnant": "{days} दिन से वज़न रुका हुआ है", "r.not_weighed": "{days} दिन से वज़न नहीं लिया", "r.never_weighed": "अभी तक वज़न नहीं लिया",
      "r.absent_streak": "{days} दिन से केंद्र नहीं आया", "r.thr_late": "इस महीने का राशन अभी तक नहीं लिया", "r.thr_missed": "पिछले महीने का राशन नहीं लिया",
      "r.diarrhea": "दस्त हुए हैं", "r.illness": "हाल में बीमार रहा ({kind})", "r.household": "घर में बदलाव ({kind})", "r.low_birth_weight": "जन्म के समय वज़न कम था",
      "a.refer_nrc": "ANM को कॉल करें, आज ही NRC / PHC रेफर करें", "a.refer_phc_now": "तुरंत PHC ले जाएँ — खतरे का निशान है",
      "a.ors_and_feed": "ORS दें, थोड़ा-थोड़ा गाढ़ा दलिया / THR खिलाएँ", "a.deliver_ration": "राशन घर पहुँचाएँ, खिचड़ी दिन में 3 बार खिलाएँ",
      "a.feed_counsel_reweigh": "माँ को खिलाने का तरीका समझाएँ, 14 दिन में दोबारा वज़न लें", "a.visit_absent": "घर जाकर पता करें कि बच्चा क्यों नहीं आ रहा",
      "a.weigh_child": "बच्चे का वज़न और बाँह की माप लें", "a.home_visit": "घर जाकर बच्चे को देखें", "a.routine": "सामान्य निगरानी जारी रखें"
    },

    en: {
      "app.name": "PoshanSetu", "app.tag": "Every child counted, every risk caught early",
      "login.title": "Welcome 🙏", "login.sub": "Sign in to continue", "login.user": "Username", "login.pass": "Password", "login.btn": "Sign in",
      "login.err": "Wrong username or password", "login.net": "Connect to the internet for the first sign-in", "login.demo": "Demo: aww1 / demo1234",
      "nav.today": "Today", "nav.children": "Children", "nav.attendance": "Attendance", "nav.dashboard": "Overview", "nav.settings": "Settings",
      "today.hello": "Hello, {name}", "today.title": "Today's top {n} visits", "today.pending": "{n} children need a visit",
      "today.empty.t": "All done — well done!", "today.empty.d": "No at-risk child is waiting for a visit today.",
      "today.more": "{n} more at-risk children in the list", "today.okpct": "children doing well", "today.done": "{n} visits done",
      "level.red": "RED alert", "level.yellow": "YELLOW alert", "level.green": "On track",
      "card.reason": "Why", "card.action": "Do this", "card.listen": "Listen", "card.log": "Log visit", "card.open": "Open profile",
      "children.title": "Children", "children.search": "Search by name", "filter.all": "All", "children.none": "No children found", "children.add": "Add child",
      "att.title": "Today's attendance", "att.sub": "{p} present · {a} absent · {u} not marked", "att.all": "Mark all present", "att.present": "Present", "att.absent": "Absent",
      "p.why": "Why this alert?", "p.quick": "Quick entry", "p.measure": "Weight / MUAC", "p.ration": "Ration", "p.sick": "Illness", "p.family": "Family", "p.visit": "Home visit",
      "p.growth": "Weight history", "p.att14": "Last 14 days", "p.rations": "Take-home ration", "p.visits": "Past visits", "p.case": "Care progress",
      "p.mother": "Mother", "p.none": "Nothing recorded yet", "p.provisional": "Saved on phone — alert is confirmed after sync",
      "m.title": "Weight & arm band", "m.weight": "Weight (kg)", "m.muac": "Arm band – MUAC (cm)", "m.height": "Height (cm)", "m.measured": "Measured", "m.save": "Save",
      "m.zone.red": "Severe — refer today", "m.zone.yellow": "Moderate — watch closely", "m.zone.green": "Healthy",
      "ration.q": "Collected this month's ration?", "ration.yes": "Collected", "ration.no": "Not collected",
      "ill.q": "What is wrong?", "hh.q": "What changed at home?",
      "illness.diarrhea": "Loose stools", "illness.fever": "Fever", "illness.vomiting": "Vomiting", "illness.breathing": "Breathing trouble", "illness.danger": "Danger sign",
      "hh.migration": "Family migrated", "hh.pregnancy": "Mother pregnant again", "hh.debt": "Debt / money trouble", "hh.water": "Water problem", "hh.other": "Something else",
      "visit.title": "Home visit", "visit.step": "Question {i} / 3",
      "visit.q1": "Does the child have vomiting, loose stools, fever or trouble breathing?",
      "visit.q2": "Is the child fed thick porridge / khichdi 3 times a day, separately?",
      "visit.q3": "Is boiled water given and are hands washed before feeding?",
      "visit.which": "Which problem?", "visit.outcome": "What did you do today?", "visit.note": "Speak a note", "visit.save": "Save visit", "visit.next": "Next",
      "out.counselled": "Counselled mother", "out.referred": "Referred", "out.recovered": "Child recovered", "out.not_found": "Not at home",
      "yes": "Yes", "no": "No",
      "stage.flagged": "Flagged", "stage.visited": "Visited", "stage.referred": "Referred", "stage.recovered": "Recovered",
      "esc.aww": "With you", "esc.asha": "Escalated to ASHA", "esc.supervisor": "Escalated to Supervisor", "esc.cdpo": "Escalated to CDPO", "case.idle": "No action for {n} days",
      "dash.title": "Overview", "dash.children": "Total children", "dash.stages": "Care loop", "dash.hot": "Hotspot centres", "dash.esc": "Needs escalation",
      "dash.priority": "Red-alert children", "dash.import": "Import Poshan Tracker CSV", "dash.import.help": "Upload the monthly CSV; children are matched by Mother ID and name.",
      "dash.choose": "Choose CSV file", "dash.imp.result": "{c} new · {m} matched · {n} measurements added", "dash.recovered": "Recovered in 30 days", "dash.none": "Nothing here",
      "dash.center": "Centre", "dash.offline": "Internet needed for fresh numbers",
      "sync.online": "Online", "sync.offline": "Offline — will send later", "sync.pending": "{n} waiting to send", "sync.done": "All sent", "sync.now": "Send now", "sync.fail": "Could not reach server",
      "set.title": "Settings", "set.lang": "Language", "set.sync": "Data", "set.logout": "Sign out", "set.install": "Add to home screen", "set.about": "PoshanSetu — AI assists, it never diagnoses.", "set.installed": "App is installed", "set.lite": "Light mode (for slow phones)", "set.display": "Display",
      "add.title": "New child", "add.name": "Child's name", "add.dob": "Date of birth", "add.sex": "Girl / Boy", "add.girl": "Girl", "add.boy": "Boy", "add.mother": "Mother's name", "add.phone": "Phone", "add.save": "Add",
      "toast.saved": "Saved ✓", "toast.queued": "Saved on phone — will sync", "toast.voice.none": "Voice input is not supported on this phone", "toast.tts.none": "Audio not available", "err.generic": "Something went wrong, try again", "toast.synced": "Everything synced ✓",
      "voice.tap": "Tap the mic and speak", "voice.listening": "Listening…",
      "back": "Back", "cancel": "Cancel", "close": "Close", "today": "Today",
      "age.mo": "{n} mo", "age.yr": "{n} yr",
      "r.muac_sam": "Arm band {muac} cm — very low", "r.muac_mam": "Arm band {muac} cm — low",
      "r.wfh_sam": "Weight very low for height", "r.wfh_mam": "Weight low for height",
      "r.danger_sign": "Danger sign (breathing trouble / very sick)", "r.weight_loss": "Lost {grams} g in {days} days",
      "r.weight_stagnant": "Weight stuck for {days} days", "r.not_weighed": "Not weighed for {days} days", "r.never_weighed": "Not weighed yet",
      "r.absent_streak": "Absent from centre for {days} days", "r.thr_late": "This month's ration not collected yet", "r.thr_missed": "Last month's ration not collected",
      "r.diarrhea": "Had loose stools", "r.illness": "Recently ill ({kind})", "r.household": "Change at home ({kind})", "r.low_birth_weight": "Low birth weight",
      "a.refer_nrc": "Call the ANM, refer to NRC / PHC today", "a.refer_phc_now": "Take to PHC immediately — danger sign",
      "a.ors_and_feed": "Give ORS, feed thick porridge / THR in small amounts", "a.deliver_ration": "Deliver the ration, feed khichdi 3 times a day",
      "a.feed_counsel_reweigh": "Counsel mother on feeding, re-weigh in 14 days", "a.visit_absent": "Visit home and find out why the child is not coming",
      "a.weigh_child": "Weigh the child and measure the arm band", "a.home_visit": "Visit the child at home", "a.routine": "Continue routine monitoring"
    },

    mr: {
      "app.name": "पोषण सेतू", "app.tag": "प्रत्येक बालक मोजले जावे, प्रत्येक धोका वेळेत ओळखला जावा",
      "login.title": "नमस्कार 🙏", "login.sub": "पुढे जाण्यासाठी साइन-इन करा", "login.user": "युजरनेम", "login.pass": "पासवर्ड", "login.btn": "आत जा",
      "login.err": "युजरनेम किंवा पासवर्ड चुकीचा आहे", "login.net": "पहिल्यांदा साइन-इन करण्यासाठी इंटरनेट लागेल", "login.demo": "डेमो: aww1 / demo1234",
      "nav.today": "आज", "nav.children": "मुले", "nav.attendance": "हजेरी", "nav.dashboard": "आढावा", "nav.settings": "सेटिंग",
      "today.hello": "नमस्कार, {name}", "today.title": "आजची {n} महत्त्वाची कामे", "today.pending": "{n} मुलांना भेटायचे बाकी",
      "today.empty.t": "शाब्बास! आजचे काम पूर्ण", "today.empty.d": "आज कोणतेही धोकादायक मूल भेटीसाठी बाकी नाही.",
      "today.more": "यादीत आणखी {n} मुले धोक्यात आहेत", "today.okpct": "मुले ठीक आहेत", "today.done": "{n} भेटी पूर्ण",
      "level.red": "लाल अलर्ट", "level.yellow": "पिवळा अलर्ट", "level.green": "सर्व ठीक",
      "card.reason": "कारण", "card.action": "काम", "card.listen": "सूचना ऐका", "card.log": "भेट नोंदवा", "card.open": "प्रोफाइल उघडा",
      "children.title": "मुले", "children.search": "नावाने शोधा", "filter.all": "सर्व", "children.none": "कोणतेही मूल सापडले नाही", "children.add": "मूल जोडा",
      "att.title": "आजची हजेरी", "att.sub": "{p} आले · {a} आले नाहीत · {u} बाकी", "att.all": "सर्वांना 'आले' करा", "att.present": "आले", "att.absent": "आले नाही",
      "p.why": "हा अलर्ट का?", "p.quick": "पटकन नोंद", "p.measure": "वजन / दंड", "p.ration": "रेशन", "p.sick": "आजार", "p.family": "घरची बाब", "p.visit": "घरभेट",
      "p.growth": "वजनाचा इतिहास", "p.att14": "मागील 14 दिवस", "p.rations": "घरी नेण्याचे रेशन", "p.visits": "मागील भेटी", "p.case": "काळजीची स्थिती",
      "p.mother": "आई", "p.none": "अजून काही नोंद नाही", "p.provisional": "फोनवर नोंद — सिंक झाल्यावर अलर्ट पक्का होईल",
      "m.title": "वजन आणि दंडाचे माप", "m.weight": "वजन (किलो)", "m.muac": "दंडाचे माप – MUAC (सेमी)", "m.height": "उंची (सेमी)", "m.measured": "मोजले", "m.save": "जतन करा",
      "m.zone.red": "खूप कमी — आजच रेफर करा", "m.zone.yellow": "कमी — लक्ष ठेवा", "m.zone.green": "ठीक आहे",
      "ration.q": "या महिन्याचे रेशन घेतले?", "ration.yes": "घेतले", "ration.no": "घेतले नाही",
      "ill.q": "काय त्रास आहे?", "hh.q": "घरात काय बदलले?",
      "illness.diarrhea": "जुलाब", "illness.fever": "ताप", "illness.vomiting": "उलट्या", "illness.breathing": "श्वास घेण्यास त्रास", "illness.danger": "धोक्याचे चिन्ह",
      "hh.migration": "स्थलांतर", "hh.pregnancy": "आई पुन्हा गरोदर", "hh.debt": "कर्ज / पैशाची अडचण", "hh.water": "पाण्याची अडचण", "hh.other": "इतर",
      "visit.title": "घरभेट", "visit.step": "प्रश्न {i} / 3",
      "visit.q1": "मुलाला उलट्या, जुलाब, ताप किंवा श्वासाचा त्रास आहे का?",
      "visit.q2": "मुलाला दिवसातून 3 वेळा घट्ट दलिया/खिचडी वेगळी खाऊ घातली जाते का?",
      "visit.q3": "उकळलेले पाणी दिले जाते का आणि भरवण्यापूर्वी हात धुतले जातात का?",
      "visit.which": "कोणता त्रास?", "visit.outcome": "आज तुम्ही काय केले?", "visit.note": "बोलून नोंद करा", "visit.save": "भेट नोंदवा", "visit.next": "पुढे",
      "out.counselled": "आईला समजावले", "out.referred": "रेफर केले", "out.recovered": "मूल बरे झाले", "out.not_found": "घरी भेटले नाही",
      "yes": "हो", "no": "नाही",
      "stage.flagged": "चिन्हांकित", "stage.visited": "भेट झाली", "stage.referred": "रेफर", "stage.recovered": "बरे",
      "esc.aww": "तुमच्याकडे", "esc.asha": "आशा ताईंना कळवले", "esc.supervisor": "पर्यवेक्षिकेला कळवले", "esc.cdpo": "CDPO ला कळवले", "case.idle": "{n} दिवस कोणतीही कार्यवाही नाही",
      "dash.title": "आढावा", "dash.children": "एकूण मुले", "dash.stages": "काळजीची साखळी", "dash.hot": "धोक्याची केंद्रे", "dash.esc": "वरच्या स्तरावर न्यायची प्रकरणे",
      "dash.priority": "लाल अलर्ट असलेली मुले", "dash.import": "पोषण ट्रॅकर CSV आणा", "dash.import.help": "मासिक CSV निवडा; मुले आईची ID आणि नावावरून जुळवली जातात.",
      "dash.choose": "CSV फाइल निवडा", "dash.imp.result": "{c} नवीन · {m} जुळले · {n} मापे जोडली", "dash.recovered": "30 दिवसांत बरे झाले", "dash.none": "येथे काही नाही",
      "dash.center": "केंद्र", "dash.offline": "ताज्या आकड्यांसाठी इंटरनेट हवे",
      "sync.online": "जोडलेले", "sync.offline": "ऑफलाइन — नंतर पाठवू", "sync.pending": "{n} पाठवायचे बाकी", "sync.done": "सर्व पाठवले", "sync.now": "आता पाठवा", "sync.fail": "सर्व्हरशी संपर्क झाला नाही",
      "set.title": "सेटिंग", "set.lang": "भाषा", "set.sync": "डेटा", "set.logout": "बाहेर पडा", "set.install": "होम स्क्रीनवर जोडा", "set.about": "पोषण सेतू — AI मदत करतो, निदान करत नाही.", "set.installed": "अ‍ॅप इन्स्टॉल आहे", "set.lite": "हलका मोड (हळू फोनसाठी)", "set.display": "डिस्प्ले",
      "add.title": "नवीन मूल", "add.name": "मुलाचे नाव", "add.dob": "जन्मतारीख", "add.sex": "मुलगी / मुलगा", "add.girl": "मुलगी", "add.boy": "मुलगा", "add.mother": "आईचे नाव", "add.phone": "फोन", "add.save": "जोडा",
      "toast.saved": "नोंद झाली ✓", "toast.queued": "फोनमध्ये जतन — नेट आल्यावर पाठवू", "toast.voice.none": "या फोनवर बोलून लिहिता येत नाही", "toast.tts.none": "आवाज उपलब्ध नाही", "err.generic": "काहीतरी चुकले, पुन्हा प्रयत्न करा", "toast.synced": "सर्व सिंक झाले ✓",
      "voice.tap": "माइक दाबून बोला", "voice.listening": "ऐकत आहे…",
      "back": "मागे", "cancel": "रद्द", "close": "बंद करा", "today": "आज",
      "age.mo": "{n} महिने", "age.yr": "{n} वर्ष",
      "r.muac_sam": "दंडाचे माप {muac} सेमी — खूप कमी", "r.muac_mam": "दंडाचे माप {muac} सेमी — कमी",
      "r.wfh_sam": "उंचीच्या मानाने वजन खूप कमी", "r.wfh_mam": "उंचीच्या मानाने वजन कमी",
      "r.danger_sign": "धोक्याचे चिन्ह (श्वासाचा त्रास / खूप आजारी)", "r.weight_loss": "{days} दिवसांत वजन {grams} ग्रॅम घटले",
      "r.weight_stagnant": "{days} दिवसांपासून वजन वाढले नाही", "r.not_weighed": "{days} दिवसांपासून वजन घेतले नाही", "r.never_weighed": "अजून वजन घेतले नाही",
      "r.absent_streak": "{days} दिवसांपासून केंद्रात आले नाही", "r.thr_late": "या महिन्याचे रेशन अजून घेतले नाही", "r.thr_missed": "मागच्या महिन्याचे रेशन घेतले नाही",
      "r.diarrhea": "जुलाब झाले आहेत", "r.illness": "अलीकडे आजारी ({kind})", "r.household": "घरात बदल ({kind})", "r.low_birth_weight": "जन्मावेळी वजन कमी होते",
      "a.refer_nrc": "ANM ला फोन करा, आजच NRC / PHC ला रेफर करा", "a.refer_phc_now": "लगेच PHC ला न्या — धोक्याचे चिन्ह आहे",
      "a.ors_and_feed": "ORS द्या, थोडे थोडे घट्ट दलिया / THR भरवा", "a.deliver_ration": "रेशन घरी पोहोचवा, खिचडी दिवसातून 3 वेळा भरवा",
      "a.feed_counsel_reweigh": "आईला भरवण्याची पद्धत समजावा, 14 दिवसांत पुन्हा वजन घ्या", "a.visit_absent": "घरी जाऊन मूल का येत नाही ते पहा",
      "a.weigh_child": "मुलाचे वजन आणि दंडाचे माप घ्या", "a.home_visit": "घरी जाऊन मुलाला पहा", "a.routine": "नेहमीची देखरेख सुरू ठेवा"
    },

    bn: {
      "app.name": "পুষ্টি সেতু", "app.tag": "প্রতিটি শিশু গোনা হোক, প্রতিটি ঝুঁকি সময়মতো ধরা পড়ুক",
      "login.title": "নমস্কার 🙏", "login.sub": "চালিয়ে যেতে সাইন-ইন করুন", "login.user": "ইউজারনেম", "login.pass": "পাসওয়ার্ড", "login.btn": "ভিতরে যান",
      "login.err": "ইউজারনেম বা পাসওয়ার্ড ভুল", "login.net": "প্রথমবার সাইন-ইনের জন্য ইন্টারনেট লাগবে", "login.demo": "ডেমো: aww1 / demo1234",
      "nav.today": "আজ", "nav.children": "শিশু", "nav.attendance": "হাজিরা", "nav.dashboard": "সারসংক্ষেপ", "nav.settings": "সেটিং",
      "today.hello": "নমস্কার, {name}", "today.title": "আজকের {n}টি গুরুত্বপূর্ণ কাজ", "today.pending": "{n}টি শিশুকে দেখতে বাকি",
      "today.empty.t": "সাবাস! আজকের কাজ শেষ", "today.empty.d": "আজ ঝুঁকিপূর্ণ কোনো শিশু দেখতে বাকি নেই।",
      "today.more": "তালিকায় আরও {n}টি শিশু ঝুঁকিতে", "today.okpct": "শিশু ভালো আছে", "today.done": "{n}টি পরিদর্শন সম্পন্ন",
      "level.red": "লাল সতর্কতা", "level.yellow": "হলুদ সতর্কতা", "level.green": "সব ঠিক",
      "card.reason": "কারণ", "card.action": "কাজ", "card.listen": "পরামর্শ শুনুন", "card.log": "পরিদর্শন লিখুন", "card.open": "প্রোফাইল খুলুন",
      "children.title": "শিশু", "children.search": "নাম দিয়ে খুঁজুন", "filter.all": "সব", "children.none": "কোনো শিশু পাওয়া যায়নি", "children.add": "শিশু যোগ করুন",
      "att.title": "আজকের হাজিরা", "att.sub": "{p} এসেছে · {a} আসেনি · {u} বাকি", "att.all": "সবাইকে 'এসেছে' করুন", "att.present": "এসেছে", "att.absent": "আসেনি",
      "p.why": "এই সতর্কতা কেন?", "p.quick": "দ্রুত লিখুন", "p.measure": "ওজন / বাহু", "p.ration": "রেশন", "p.sick": "অসুখ", "p.family": "বাড়ির কথা", "p.visit": "বাড়ি পরিদর্শন",
      "p.growth": "ওজনের ইতিহাস", "p.att14": "গত ১৪ দিন", "p.rations": "বাড়ি নেওয়ার রেশন", "p.visits": "আগের পরিদর্শন", "p.case": "যত্নের অবস্থা",
      "p.mother": "মা", "p.none": "এখনো কিছু লেখা নেই", "p.provisional": "ফোনে লেখা — সিঙ্ক হলে সতর্কতা নিশ্চিত হবে",
      "m.title": "ওজন ও বাহুর মাপ", "m.weight": "ওজন (কেজি)", "m.muac": "বাহুর মাপ – MUAC (সেমি)", "m.height": "উচ্চতা (সেমি)", "m.measured": "মাপা হয়েছে", "m.save": "সংরক্ষণ করুন",
      "m.zone.red": "খুব কম — আজই রেফার করুন", "m.zone.yellow": "কম — নজর রাখুন", "m.zone.green": "ঠিক আছে",
      "ration.q": "এই মাসের রেশন নিয়েছে?", "ration.yes": "নিয়েছে", "ration.no": "নেয়নি",
      "ill.q": "কী সমস্যা?", "hh.q": "বাড়িতে কী বদলেছে?",
      "illness.diarrhea": "পাতলা পায়খানা", "illness.fever": "জ্বর", "illness.vomiting": "বমি", "illness.breathing": "শ্বাসকষ্ট", "illness.danger": "বিপদের লক্ষণ",
      "hh.migration": "পরিবার অন্যত্র গেছে", "hh.pregnancy": "মা আবার অন্তঃসত্ত্বা", "hh.debt": "ঋণ / টাকার অভাব", "hh.water": "পানির সমস্যা", "hh.other": "অন্য কিছু",
      "visit.title": "বাড়ি পরিদর্শন", "visit.step": "প্রশ্ন {i} / ৩",
      "visit.q1": "শিশুর কি বমি, পাতলা পায়খানা, জ্বর বা শ্বাসকষ্ট আছে?",
      "visit.q2": "শিশুকে কি দিনে ৩ বার আলাদা করে ঘন দলিয়া/খিচুড়ি খাওয়ানো হয়?",
      "visit.q3": "ফোটানো পানি দেওয়া হয় এবং খাওয়ানোর আগে হাত ধোয়া হয় কি?",
      "visit.which": "কোন সমস্যা?", "visit.outcome": "আজ আপনি কী করলেন?", "visit.note": "বলে নোট লিখুন", "visit.save": "পরিদর্শন সংরক্ষণ", "visit.next": "পরের",
      "out.counselled": "মাকে বোঝালাম", "out.referred": "রেফার করলাম", "out.recovered": "শিশু সুস্থ", "out.not_found": "বাড়িতে পাইনি",
      "yes": "হ্যাঁ", "no": "না",
      "stage.flagged": "চিহ্নিত", "stage.visited": "দেখা হয়েছে", "stage.referred": "রেফার", "stage.recovered": "সুস্থ",
      "esc.aww": "আপনার কাছে", "esc.asha": "আশা দিদিকে জানানো হয়েছে", "esc.supervisor": "সুপারভাইজারকে জানানো হয়েছে", "esc.cdpo": "CDPO-কে জানানো হয়েছে", "case.idle": "{n} দিন কোনো পদক্ষেপ নেই",
      "dash.title": "সারসংক্ষেপ", "dash.children": "মোট শিশু", "dash.stages": "যত্নের ধাপ", "dash.hot": "ঝুঁকিপূর্ণ কেন্দ্র", "dash.esc": "উপরে পাঠানোর মামলা",
      "dash.priority": "লাল সতর্কতার শিশু", "dash.import": "পোষণ ট্র্যাকার CSV আনুন", "dash.import.help": "মাসিক CSV বেছে নিন; মায়ের ID ও নাম মিলিয়ে শিশু শনাক্ত হয়।",
      "dash.choose": "CSV ফাইল বাছুন", "dash.imp.result": "{c} নতুন · {m} মিলেছে · {n} মাপ যোগ", "dash.recovered": "৩০ দিনে সুস্থ হয়েছে", "dash.none": "এখানে কিছু নেই",
      "dash.center": "কেন্দ্র", "dash.offline": "নতুন সংখ্যার জন্য ইন্টারনেট দরকার",
      "sync.online": "সংযুক্ত", "sync.offline": "অফলাইন — পরে পাঠানো হবে", "sync.pending": "{n}টি পাঠানো বাকি", "sync.done": "সব পাঠানো হয়েছে", "sync.now": "এখনই পাঠান", "sync.fail": "সার্ভারে পৌঁছানো যায়নি",
      "set.title": "সেটিং", "set.lang": "ভাষা", "set.sync": "ডেটা", "set.logout": "বেরিয়ে যান", "set.install": "হোম স্ক্রিনে যোগ করুন", "set.about": "পুষ্টি সেতু — AI সাহায্য করে, রোগ নির্ণয় করে না।", "set.installed": "অ্যাপ ইনস্টল করা আছে", "set.lite": "হালকা মোড (ধীর ফোনের জন্য)", "set.display": "ডিসপ্লে",
      "add.title": "নতুন শিশু", "add.name": "শিশুর নাম", "add.dob": "জন্মতারিখ", "add.sex": "মেয়ে / ছেলে", "add.girl": "মেয়ে", "add.boy": "ছেলে", "add.mother": "মায়ের নাম", "add.phone": "ফোন", "add.save": "যোগ করুন",
      "toast.saved": "লেখা হয়েছে ✓", "toast.queued": "ফোনে সংরক্ষিত — নেট এলে পাঠানো হবে", "toast.voice.none": "এই ফোনে বলে লেখা যায় না", "toast.tts.none": "অডিও নেই", "err.generic": "কিছু ভুল হয়েছে, আবার চেষ্টা করুন", "toast.synced": "সব সিঙ্ক হয়েছে ✓",
      "voice.tap": "মাইক চেপে বলুন", "voice.listening": "শুনছি…",
      "back": "পিছনে", "cancel": "বাতিল", "close": "বন্ধ করুন", "today": "আজ",
      "age.mo": "{n} মাস", "age.yr": "{n} বছর",
      "r.muac_sam": "বাহুর মাপ {muac} সেমি — খুব কম", "r.muac_mam": "বাহুর মাপ {muac} সেমি — কম",
      "r.wfh_sam": "উচ্চতার তুলনায় ওজন খুব কম", "r.wfh_mam": "উচ্চতার তুলনায় ওজন কম",
      "r.danger_sign": "বিপদের লক্ষণ (শ্বাসকষ্ট / খুব অসুস্থ)", "r.weight_loss": "{days} দিনে ওজন {grams} গ্রাম কমেছে",
      "r.weight_stagnant": "{days} দিন ধরে ওজন বাড়েনি", "r.not_weighed": "{days} দিন ওজন নেওয়া হয়নি", "r.never_weighed": "এখনো ওজন নেওয়া হয়নি",
      "r.absent_streak": "{days} দিন ধরে কেন্দ্রে আসেনি", "r.thr_late": "এই মাসের রেশন এখনো নেয়নি", "r.thr_missed": "গত মাসের রেশন নেয়নি",
      "r.diarrhea": "পাতলা পায়খানা হয়েছে", "r.illness": "সম্প্রতি অসুস্থ ({kind})", "r.household": "বাড়িতে পরিবর্তন ({kind})", "r.low_birth_weight": "জন্মের সময় ওজন কম ছিল",
      "a.refer_nrc": "ANM-কে ফোন করুন, আজই NRC / PHC-তে রেফার করুন", "a.refer_phc_now": "এখনই PHC-তে নিয়ে যান — বিপদের লক্ষণ",
      "a.ors_and_feed": "ORS দিন, অল্প অল্প করে ঘন দলিয়া / THR খাওয়ান", "a.deliver_ration": "রেশন বাড়ি পৌঁছে দিন, দিনে ৩ বার খিচুড়ি খাওয়ান",
      "a.feed_counsel_reweigh": "মাকে খাওয়ানোর নিয়ম বোঝান, ১৪ দিনে আবার ওজন নিন", "a.visit_absent": "বাড়ি গিয়ে জানুন শিশু কেন আসছে না",
      "a.weigh_child": "শিশুর ওজন ও বাহুর মাপ নিন", "a.home_visit": "বাড়ি গিয়ে শিশুকে দেখুন", "a.routine": "নিয়মিত নজরদারি চালিয়ে যান"
    }
  };

  var state = { lang: "hi" };

  function fmt(s, p) {
    if (!p) return s;
    return s.replace(/\{(\w+)\}/g, function (_, k) { return p[k] != null ? p[k] : ""; });
  }
  function t(key, params) {
    var d = T[state.lang] || T.hi;
    var s = d[key];
    if (s == null) s = T.en[key];
    if (s == null) return key;
    return fmt(s, params);
  }
  function setLang(code) {
    if (!T[code]) code = "hi";
    state.lang = code;
    document.documentElement.lang = code;
    try { localStorage.setItem("ps_lang", code); } catch (e) {}
  }
  function getLang() { return state.lang; }
  function langInfo(code) {
    code = code || state.lang;
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }
  function ageText(m) {
    if (m < 24) return t("age.mo", { n: m });
    return t("age.yr", { n: Math.floor(m / 12) });
  }
  function reasonText(r) {
    var p = r.params || {};
    var key = "r." + r.code;
    if (r.code === "not_weighed" && p.days == null) key = "r.never_weighed";
    var params = {};
    for (var k in p) params[k] = p[k];
    if (r.code === "illness" && p.kind) params.kind = t("illness." + p.kind);
    if (r.code === "household" && p.kind) params.kind = t("hh." + p.kind);
    return t(key, params);
  }
  function actionText(code) { return t("a." + code); }

  window.I18N = { LANGS: LANGS, t: t, setLang: setLang, getLang: getLang, langInfo: langInfo, ageText: ageText, reasonText: reasonText, actionText: actionText };
})();
