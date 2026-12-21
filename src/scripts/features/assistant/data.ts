// What the portfolio assistant knows. Kept in step with the sections of the page.
import type { Lang } from '../../../i18n/types';

/** A pair of texts: [English, Azerbaijani]. */
export type Pair = readonly [en: string, az: string];

/** Interface words of the chat panel. */
export const UI: Record<Lang, Record<'fab' | 'title' | 'sub' | 'ph' | 'send' | 'close' | 'reset' | 'q' | 'note' | 'tease' | 'hi', string>> = {
  en: {
    fab: "Ask AI",
    title: "Ali's assistant",
    sub: "Instant answers about Ali",
    ph: "Ask about skills, projects, CV…",
    send: "Send",
    close: "Close",
    reset: "Start over",
    q: "Your question",
    note: "Answers come from this site. A free AI model (Pollinations) handles questions outside it.",
    tease: "👋 Questions about Ali? Ask me.",
    hi: "<p>Hi! I’m Ali’s portfolio assistant.</p><p>Ask me about his experience, projects, skills or how to reach him, or tap a topic below.</p>",
  },
  az: {
    fab: "AI-dan soruş",
    title: "Əlinin köməkçisi",
    sub: "Əli haqqında dərhal cavablar",
    ph: "Bacarıqlar, layihələr, CV…",
    send: "Göndər",
    close: "Bağla",
    reset: "Yenidən başla",
    q: "Sualınız",
    note: "Cavablar bu saytdan götürülür. Saytda olmayan suallara pulsuz AI modeli (Pollinations) cavab verir.",
    tease: "👋 Əli haqqında sualınız var? Soruşun.",
    hi: "<p>Salam! Mən Əlinin portfolio köməkçisiyəm.</p><p>Onun təcrübəsi, layihələri, bacarıqları və əlaqə məlumatları haqqında soruşa və ya aşağıdakı mövzulardan birini seçə bilərsiniz.</p>",
  },
};

/** Quick-reply chips: intent id -> label. */
export const CHIPS: Record<string, Pair> = {
  about: ["Who is Ali?","Əli kimdir?"],
  exp: ["Experience","Təcrübəsi"],
  proj: ["Projects","Layihələri"],
  skills: ["Skills","Bacarıqları"],
  edu: ["Education","Təhsili"],
  certs: ["Certificates","Sertifikatları"],
  langs: ["Languages","Dilləri"],
  contact: ["Contact","Əlaqə"],
  cv: ["Get the CV","CV"],
  hire: ["Open to work?","İşə açıqdır?"],
  why: ["Why Ali?","Niyə Əli?"],
  tour: ["60-second tour","60 saniyəlik tur"],
  weather: ["Weather in Baku","Bakıda hava"],
  time: ["Time in Baku","Bakıda saat"],
  where: ["Where is he based?","Harada yaşayır?"],
  github: ["Latest GitHub repos","Son GitHub repoları"],
  fun: ["Hidden extras","Gizli funksiyalar"],
  help: ["What can you do?","Nə edə bilərsən?"],
  s_python: ["Python?","Python?"],
  s_sql: ["SQL?","SQL?"],
  s_bi: ["BI dashboards?","BI dashboard-lar?"],
  s_ml: ["Machine learning?","Maşın öyrənməsi?"],
  s_web: ["Frontend?","Frontend?"],
  s_backend: ["Backend?","Backend?"],
  p_kadrradar: ["KadrRadar","KadrRadar"],
  p_chat: ["Chat App","Chat App"],
  p_watchparty: ["WatchParty","WatchParty"],
  p_barbershop: ["BarberShop App","BarberShop App"],
  p_emi: ["EMI Designer","EMI Designer"],
  p_magcool: ["MagCool Pro","MagCool Pro"],
  p_weather: ["Weather App","Weather App"],
  p_qa: ["QA & testing","QA və testlər"],
};

export const START: readonly string[] = ["about","exp","proj","skills","contact","cv","hire","tour"];

export interface Role { w: Pair; r: Pair; c: string; d: Pair }
export const EXP: readonly Role[] = [
  {"w":["Jul – Sep 2026","İyul – Sentyabr 2026"],"r":["Data Analyst Intern","Data Analitik (təcrübəçi)"],"c":"BESTCOMP GROUP · “Digital Bridge”, AZCON Holding","d":["T-SQL, Qlik Sense and QlikView dashboards, data validation, statistics","T-SQL, Qlik Sense və QlikView dashboard-ları, data validasiyası, statistika"]},
  {"w":["Mar – Jul 2026","Mart – İyul 2026"],"r":["Python Instructor & Mentor","Python təlimçisi və mentor"],"c":"Data Science Academy","d":["Python and OOP courses, project mentoring, code reviews","Python və OOP kursları, layihə mentorluğu, kod rəyləri"]},
  {"w":["Mar – Jul 2026","Mart – İyul 2026"],"r":["Data Analyst Intern","Data Analitik (təcrübəçi)"],"c":"QSS Analytics","d":["data cleaning in Python, EDA, Tableau reports","Python ilə data təmizləmə, EDA, Tableau hesabatları"]},
  {"w":["Aug – Nov 2025","Avqust – Noyabr 2025"],"r":["Frontend Developer","Frontend Developer"],"c":"SinapsMed","d":["React.js and Next.js modules, SSR, API routes, performance and SEO","React.js və Next.js modulları, SSR, API route-lar, performans və SEO"]},
  {"w":["Feb – Jul 2025","Fevral – İyul 2025"],"r":["Frontend Developer","Frontend Developer"],"c":"MS MMC","d":["TypeScript, Shadcn UI, Tailwind CSS, real-time features with SignalR, Agile","TypeScript, Shadcn UI, Tailwind CSS, SignalR ilə real-time funksiyalar, Agile"]},
];

export interface Degree { w: Pair; r: Pair; c: Pair }
export const EDU: readonly Degree[] = [
  {"w":["2025 – present","2025 – indi"],"r":["Master’s in Data Analytics","Data Analitika üzrə magistratura"],"c":["Azerbaijan State University of Economics (UNEC)","Azərbaycan Dövlət İqtisad Universiteti (UNEC)"]},
  {"w":["2021 – 2025","2021 – 2025"],"r":["Bachelor’s in Information Technology","İnformasiya Texnologiyaları üzrə bakalavr"],"c":["Azerbaijan State Oil and Industry University (ASOIU)","Azərbaycan Dövlət Neft və Sənaye Universiteti (ASOIU)"]},
];

/** [title, issuer] */
export const CERT: readonly Pair[] = [
  ["“Digital Bridge” Summer Internship, Data Analytics","AZCON Holding"],
  ["AI Fundamentals","Google"],
  ["Foundations: Data, Data, Everywhere","Google"],
  ["Machine Learning with Python","IBM"],
  ["Advanced Data Analysis and Collaboration in Qlik Sense","Coursera"],
  ["Software Testing (256 hours)","Algorithmics Global"],
  ["Introduction to SQL","Simplilearn"],
  ["Python – Introduction to Pandas and DataFrames","Skillsoft"],
  ["Full Stack Web Development","MilliSoft"],
  ["IELTS Academic, band 6.0 (B2)","Barattson"],
];

/** [group, tools] per language */
export const SKILL_GROUPS: Record<Lang, readonly Pair[]> = {
  en: [
    ["Data & analytics","SQL (T-SQL, MySQL), Python, pandas, EDA, statistics, scikit-learn, XGBoost"],
    ["BI & visualization","Qlik Sense, QlikView, Tableau, Power BI, Excel"],
    ["Frontend","React.js, Next.js, TypeScript, JavaScript, Tailwind CSS, Shadcn UI, SignalR"],
    ["Backend & real-time","Node.js, Express, FastAPI, Socket.IO, WebRTC, SQLite, REST API"],
    ["Testing & process","functional testing, Selenium, pytest, Postman, Jira, BPMN, business logic analysis, documentation"],
    ["Soft skills","analytical thinking, problem-solving, systems thinking, communication, stress tolerance, willingness to learn"],
  ],
  az: [
    ["Data və analitika","SQL (T-SQL, MySQL), Python, pandas, EDA, statistika, scikit-learn, XGBoost"],
    ["BI və vizuallaşdırma","Qlik Sense, QlikView, Tableau, Power BI, Excel"],
    ["Frontend","React.js, Next.js, TypeScript, JavaScript, Tailwind CSS, Shadcn UI, SignalR"],
    ["Backend və real-time","Node.js, Express, FastAPI, Socket.IO, WebRTC, SQLite, REST API"],
    ["Testləşdirmə və proses","funksional testləşdirmə, Selenium, pytest, Postman, Jira, BPMN, biznes məntiqinin analizi, sənədləşmə"],
    ["Şəxsi keyfiyyətlər","analitik düşüncə, problem həll etmə, sistemli düşüncə, ünsiyyət, stresə davamlılıq, öyrənməyə həvəs"],
  ],
};

/** project id -> [description key in the page dictionary, stack] */
export const PROJECT_FACTS: Record<string, readonly [descKey: string, stack: string | Pair]> = {
  kadrradar: ["krD","Python · FastAPI · scikit-learn · XGBoost · SHAP · pandas · SQLAlchemy · React · Recharts · Tailwind CSS"],
  chat: ["chD","React · Vite · Node.js · Express · Socket.IO · WebRTC · SQLite · Web Push · JWT"],
  watchparty: ["wpD",["React 19 · TypeScript · Vite · Tailwind CSS · Node.js · Express 5 · Socket.IO · WebRTC · Zod · Chrome extension (Manifest V3) · PWA","React 19 · TypeScript · Vite · Tailwind CSS · Node.js · Express 5 · Socket.IO · WebRTC · Zod · Chrome genişlənməsi (Manifest V3) · PWA"]],
  barbershop: ["bbD","React · TypeScript · Tailwind CSS · Framer Motion · Node.js · Express · SQLite · Stripe · Nodemailer"],
  emi: ["emD","Python · Streamlit"],
  magcool: ["mgD",["Python · data analysis · visualization","Python · data analizi · vizuallaşdırma"]],
  weather: ["wtD","Next.js 14 · TypeScript · React Query · Tailwind CSS"],
  final: ["fpD","C# · HTML/CSS · JavaScript"],
  sikayetvar: ["svD","Next.js · TypeScript"],
};

export type StackKind = 'be' | 'fe' | 'db' | 'bi' | 'ops' | 'mob' | 'des';
/** Technologies that are not on the page: [word, display name, closest stack]. */
export type UnknownTech = readonly [word: string, name: string, kind: StackKind];
export const UNKNOWN_TECH: readonly UnknownTech[] = [
  ["java","Java","be"],
  ["php","PHP","be"],
  ["ruby","Ruby","be"],
  ["golang","Go","be"],
  ["django","Django","be"],
  ["flask","Flask","be"],
  ["laravel","Laravel","be"],
  ["spring","Spring","be"],
  ["angular","Angular","fe"],
  ["vue","Vue","fe"],
  ["vue.js","Vue","fe"],
  ["svelte","Svelte","fe"],
  ["jquery","jQuery","fe"],
  ["postgresql","PostgreSQL","db"],
  ["postgres","PostgreSQL","db"],
  ["mongodb","MongoDB","db"],
  ["mongo","MongoDB","db"],
  ["oracle","Oracle","db"],
  ["redis","Redis","db"],
  ["looker","Looker","bi"],
  ["sas","SAS","bi"],
  ["spss","SPSS","bi"],
  ["docker","Docker","ops"],
  ["kubernetes","Kubernetes","ops"],
  ["aws","AWS","ops"],
  ["azure","Azure","ops"],
  ["gcp","Google Cloud","ops"],
  ["kotlin","Kotlin","mob"],
  ["swift","Swift","mob"],
  ["flutter","Flutter","mob"],
  ["dart","Dart","mob"],
  ["react native","React Native","mob"],
  ["unity","Unity","mob"],
  ["figma","Figma","des"],
  ["photoshop","Photoshop","des"],
];
export const STACK_HINT: Record<StackKind, Pair> = {
  be: ["On the backend he works with Node.js/Express and Python FastAPI.","Backend tərəfdə Node.js/Express və Python FastAPI ilə işləyir."],
  fe: ["His frontend stack is React, Next.js and TypeScript.","Frontend-də React, Next.js və TypeScript istifadə edir."],
  db: ["He works with SQL (T-SQL, MySQL) and SQLite.","SQL (T-SQL, MySQL) və SQLite ilə işləyir."],
  bi: ["His BI tools are Qlik Sense, QlikView, Tableau, Power BI and Excel.","BI alətləri: Qlik Sense, QlikView, Tableau, Power BI və Excel."],
  ops: ["His web apps are deployed on Vercel, Render and Streamlit Cloud.","Veb tətbiqləri Vercel, Render və Streamlit Cloud-da yerləşdirilib."],
  mob: ["His focus is data analytics and web development.","Onun əsas sahəsi data analitikası və veb proqramlaşdırmadır."],
  des: ["His focus is data analytics and web development.","Onun əsas sahəsi data analitikası və veb proqramlaşdırmadır."],
};

/**
 * Intents and their keywords. Prefixes: ! strong (4), ~ weak (1), otherwise 2;
 * = whole word only, else word start. On a tie the earlier intent wins, so specific ones come first.
 */
export const INTENTS: readonly (readonly [id: string, keywords: readonly string[]])[] = [
  ["lang",["!switch to english","!switch to azerbaijani","!change language","!change the language","!dili dəyiş","!ingiliscə yaz","!ingilis dilində yaz","!azərbaycanca yaz","!azərbaycan dilində yaz","!english please","!answer in english","!azərbaycanca danış","!ingiliscə danış"]],
  ["who",["!who are you","!what are you","!sən kimsən","!are you ai","!are you a bot","!are you real","!are you a real","!real person","!are you human","!are you a human","!are you a person","!are you a robot","!are you ali","!insansan","!real insan","!sən əlisən","!robotsan","!botsan","!=bot","!кто ты","~chatgpt","~=gpt","~robot"]],
  ["p_kadrradar",["!kadrradar","!kadr radar","!attrition","!işçi ayrıl","~=hr","~employee","~işçi"]],
  ["p_chat",["!chat app","!chat-app","!messenger","!messenjer","~=chat","~=çat","~video call"]],
  ["p_watchparty",["!watchparty","!watch party","!watch-party","!watch together","!birlikdə izlə","!netflix","~sync","~sinxron","~=film","~films","~movie","~youtube","~extension","~genişlənmə"]],
  ["p_barbershop",["!barber","!bərbər","!berber","~booking","~rezervasiya","~stripe"]],
  ["p_emi",["!=emi","!nanokompozit","!nanocomposite","!shielding","~streamlit","~elektromaqnit","~electromagnetic"]],
  ["p_magcool",["!magcool","!mag cool","!maqnit","!magnetic","!refrigerat","!soyuducu","!soyutma","!case study","!hekayə","~=story"]],
  ["p_weather",["!weather app","!hava tətbiq","!openweather","~react query"]],
  ["p_final",["!final project","!final layihə","!c#","!csharp","~asp.net","~.net"]],
  ["p_sikayetvar",["!şikayətvar","!sikayetvar","!şikayət","!complaint"]],
  ["p_qa",["!=qa","!test automation","!selenium","!pytest","!software testing","~testing","~=test","~=tests","~testlər","~testləş","~postman","~cross-browser"]],
  ["s_ml",["!machine learning","!maşın öyrənmə","!=ml","!scikit","!sklearn","!xgboost","!süni intellekt","!artificial intelligence","!data science","!машинн","~shap","~=ai","~=model","~models","~proqnoz","~predict"]],
  ["s_python",["!python","!pandas","!питон","~numpy","~=eda","~exploratory","~data cleaning","~datanın təmizlən"]],
  ["s_sql",["!sql","!t-sql","!tsql","!mysql","~database","~verilənlər bazası","~=query","~queries","~sorğu"]],
  ["s_bi",["!=bi","!power bi","!powerbi","!tableau","!qlik","!dashboard","!дашборд","~visualiz","~vizual","~=report","~reports","~reporting","~hesabat","~excel"]],
  ["s_web",["!react","!next.js","!nextjs","!=next","!typescript","!javascript","!=ts","!=js","!tailwind","!frontend","!front-end","!front end","!фронтенд","~shadcn","~=html","~=css","~=ui","~=ux"]],
  ["s_backend",["!node","!express","!fastapi","!fast api","!backend","!back-end","!back end","!бэкенд","~=api","~rest","~sqlite","~socket","~webrtc","~signalr","~real-time","~realtime"]],
  ["s_stats",["!statistic","!statistik","!статист"]],
  ["cv",["!=cv","!cv-","!resume","!résumé","!rezume","!резюме","~curriculum","~=pdf"]],
  ["why",["!why hire","!why should","!why ali","!niyə əli","!niyə onu","!niyə məhz","!почему","~strength","~güclü tərəf","~üstünlük","~advantage","~best at","~what makes","~soft skill","~character","~xarakter","~qualities","~keyfiyyət"]],
  ["hire",["!open to work","!işə açıq","!available","!availability","!hire","!hiring","!işə götür","!işə qəbul","!vakansiya","!вакан","!нанять","~vakans","~job offer","~iş təklif","~freelance","~remote","~uzaqdan","~relocat","~köç","~salary","~maaş","~зарплат","~work with","~work together","~birlikdə işlə","~əməkdaşlıq","~cooperat","~interview","~müsahibə","~looking for","~iş axtar"]],
  ["contact",["contact","əlaqə","email","e-mail","=mail","poçt","phone","telefon","nömrə","linkedin","whatsapp","контакт","почт","телефон","связ","номер","~gmail","~number","~=call","~zəng","~reach","~get in touch"]],
  ["github",["!github","~=repo","~repos","~repositor","~source code","~=kod","~kodu","~=code","~код","~open source"]],
  ["certs",["certific","sertifikat","сертификат","~course","~kurs","~training","~təlim","~google","~ibm","~coursera","~курс"]],
  ["langs",["languages","ingilis","turkish","türk dili","russian","ielts","язык","говорит","англ","!neçə dil","~language","~dil bilir","~hansı dil","~english","~türkcə","~rus dil","~rusca","~speak","~danışır","~=dil","~dilləri","~dili"]],
  ["edu",["education","təhsil","universit","master","magistr","bachelor","bakalavr","oxuyur","oxuyub","unec","asoiu","образован","университет","graduat","məzun","диплом","!harada oxuyub","!where did he study","!where does he study","~degree","~dərəcə","~study","~studies","~studied","~student","~tələbə","~iqtisad","~neft","~учеб","~учит","~school","~məktəb","~=gpa","~diplom"]],
  ["exp",["experience","təcrübə","career","karyera","intern","işləyib","işləyir","опыт","работа","bestcomp","=qss","sinapsmed","ms mmc","data science academy","instructor","mentor","müəllim","təlimçi","!harada işləyib","!where did he work","!where has he worked","!where does he work","~=work","~worked","~works","~=job","~jobs","~iş yeri","~company","~companies","~şirkət","~employ","~teach","~dərs"]],
  ["proj",["project","layihə","проект","~portfolio","~portfel","~built","~build","~made","~created","~hazırlayıb","~qurub","~=app","~=apps","~tətbiq","~demo","~демо","~nümunə","~what has he","~what did he"]],
  ["skills",["skill","bacarıq","stack","texnologiya","навык","технолог","!programming language","!proqramlaşdırma dil","~tech","~tools","~alət","~what can he do","~nə bacarır","~expertise","~competenc","~bilir","~know","~knows","~умеет","~знает"]],
  ["tour",["!=tour","!=tur","!=turu","!take the tour","!guide me","!bələdçi","!show me around","!gəzdir","!экскурс","!60 second","!60 saniy"]],
  ["weather",["weather","hava","погода","~temperatur","~külək","~xəzri","~gilavar","~=wind","~yağış","~=rain"]],
  ["time",["!what time","!saat neçə","!local time","!который час","~=time","~vaxt","~время","~timezone","~saat qurşağı","~=gmt"]],
  ["where",["!where is he from","!where does he live","!where is he based","!harada yaşayır","!harda yaşayır","!haralıdır","!где живет","!откуда","~where","~harada","~harda","~location","~məkan","~yaşayır","~based","~=city","~şəhər","~=baku","~=bakı","~bakıda","~country","~ölkə","~где"]],
  ["fun",["terminal","=zen","easter","konami","=warp","=sudo","command palette","secret","sirr","gizli","~=fun","~əyləncə","~=game","~=oyun","~=ctrl","~shortcut","~qısayol"]],
  ["personal",["!how old","!=age","!=yaş","!=yaşı","!neçə yaş","!сколько лет","~married","~evli","~hobb","~birthday","~doğum","~religion","~=din","~height","~=boy","~girlfriend","~sevgili","~ailə","~family","~nationality"]],
  ["help",["!help","!kömək","!what can you","!nə edə bilərsən","!nə bilirsən","!nə soruşa","!помо","!что ты умеешь","~options","~menu"]],
  ["thanks",["thank","=thx","təşəkkür","sağ ol","sağol","çox sağ","спасибо","благодар"]],
  ["bye",["=bye","goodbye","görüşənədək","hələlik","=пока","see you"]],
  ["greet",["=hi","=hey","=hello","salam","=yo","hola","привет","здравств","merhaba","good morning","good evening","sabahınız","axşamınız","necəsən","how are you","как дела"]],
  ["about",["!who is","!who s","!kimdir","!кто такой","!о нем","~about","~haqqında","~tell me","~introduce","~tanıt","~summary","~=bio","~profile","~=role","~what does he do","~nə iş görür"]],
];
