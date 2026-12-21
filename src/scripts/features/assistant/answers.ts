// What the assistant answers, per intent and language. The texts are kept in step with the
// sections of the page.
import { KK, RM } from '../../core/env';
import { lang } from '../../core/i18n';
import { esc } from '../../core/text';
import { goTo } from '../../core/ui';
import type { Lang } from '../../../i18n';
import { GITHUB, LINKEDIN, MAIL, PHONE, PHONE_DISPLAY } from '../../../data/profile';
import { projects } from '../../../data/projects';
import { copyText, cvAvailable, getCV } from '../files';
import { ago, ghData } from '../github';
import { setLang } from '../language';
import { openResume } from '../resume';
import { openTerminal } from '../terminal';
import { startTour } from '../tour';
import { weather } from '../weather';
import { enterZen } from '../zen';
import { CERT, CHIPS, EDU, EXP, PROJECT_FACTS, SKILL_GROUPS, START, STACK_HINT, type UnknownTech } from './data';
import { pageText } from './text';

/** A button or link under an answer: f runs code, u opens a new tab, m follows a mailto: or tel: link. */
export interface Action {
  t: string;
  f?: () => void;
  u?: string;
  m?: string;
}

/** An answer: HTML, actions, follow-up chips (intent ids) and something to do once it is shown. */
export interface Reply {
  h: string;
  a?: readonly (Action | null)[];
  s?: readonly string[];
  after?: () => void;
}

export type Answer = (l: Lang, t: string) => Reply | Promise<Reply>;

const t2 = <T>(l: Lang, en: T, az: T): T => (l === 'az' ? az : en);
const A = (u: string, t: string): string => '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + ' ↗</a>';
const li = (a: readonly string[]): string => '<ul>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
const P = (s: string): string => '<p>' + s + '</p>';
const M = (s: string): string => '<p class="aib-mu">' + s + '</p>';

const SN = { experience: ['Experience', 'Təcrübə'], projects: ['Projects', 'Layihələr'], skills: ['Skills', 'Bacarıqlar'], education: ['Education', 'Təhsil'], contact: ['Contact', 'Əlaqə'] } as const;
type SectionName = keyof typeof SN;

/** The time in Baku (UTC+4 all year). */
const bakuTime = (): string => {
  const d = new Date(Date.now() + 4 * 36e5);
  return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
};

/** Builds the answers; `close` closes the chat panel (before the page scrolls or another overlay opens). */
export function createAnswers(close: (focusFab?: boolean) => void) {
  const nav = (id: string): void => {
    if (innerWidth <= 560) close(false);
    goTo(id);
  };
  const go = (l: Lang, id: SectionName): Action => ({ t: l === 'az' ? SN[id][1] + ' bölməsinə keç' : 'Go to ' + SN[id][0], f: () => nav(id) });
  const X = {
    url: (t: string, u: string): Action => ({ t: t + ' ↗', u }),
    mail: (l: Lang): Action => ({ t: t2(l, 'Write an email', 'Email yaz'), m: 'mailto:' + MAIL }),
    copyMail: (l: Lang): Action => ({ t: t2(l, 'Copy email', 'Emaili kopyala'), f: () => void copyText(MAIL) }),
    copyPhone: (l: Lang): Action => ({ t: t2(l, 'Copy phone', 'Nömrəni kopyala'), f: () => void copyText(PHONE) }),
    cv: (l: Lang): Action | null => (cvAvailable() ? { t: t2(l, 'Download CV (PDF)', 'CV-ni yüklə (PDF)'), f: getCV } : null),
    cvMake: (l: Lang): Action => ({ t: t2(l, 'One-page CV', 'Bir səhifəlik CV'), f: () => { close(false); openResume(l === 'az' ? 'az' : 'en'); } }),
  };

  const R: Record<string, Answer> = {
    greet:l=>({h:P(t2(l,'Hi! 👋 What would you like to know about Ali?','Salam! 👋 Əli haqqında nə bilmək istəyirsiniz?')),s:START}),
    thanks:l=>({h:P(t2(l,'You’re welcome! Anything else?','Dəyməz! Başqa sualınız var?')),s:['proj','contact','cv']}),
    bye:l=>({h:P(t2(l,'Thanks for stopping by! Email is the fastest way to reach Ali.','Baş çəkdiyiniz üçün sağ olun! Əli ilə ən tez email vasitəsilə əlaqə saxlamaq olar.')),a:[X.mail(l)],s:START}),
    who:l=>({h:t2(l,P('I’m Ali’s portfolio assistant, not Ali himself.')+P('I answer instantly from what’s on this site. For questions outside it I ask a free AI model, so those answers can be less precise.'),P('Mən Əlinin portfolio köməkçisiyəm, Əlinin özü deyiləm.')+P('Bu saytdakı məlumatlar əsasında dərhal cavab verirəm. Saytda olmayan suallar üçün pulsuz AI modelindən istifadə edirəm, ona görə o cavablar bir qədər az dəqiq ola bilər.')),s:['help','about','contact']}),
    help:l=>({h:P(t2(l,'I can tell you about Ali’s experience, projects, skills, education and certificates, share his contacts and CV, start the 60-second tour of the site, check the weather in Baku, or show you the hidden extras.','Əlinin təcrübəsi, layihələri, bacarıqları, təhsili və sertifikatları haqqında danışa, əlaqə məlumatlarını və CV-sini göstərə, saytın 60 saniyəlik turunu başlada, Bakıda havanı yoxlaya və ya saytın gizli funksiyalarını göstərə bilərəm.')),s:START.concat(['fun'])}),
    about:l=>({h:t2(l,
      P('<b>Ali Aliyev</b> is a Data Analyst and Frontend Developer based in Baku, Azerbaijan.')+P('He has a Bachelor’s in IT from ASOIU (2025) and is doing a Master’s in Data Analytics at UNEC. He analyses data with SQL and Python, builds dashboards in Qlik Sense, Tableau and Power BI, and ships web apps with React and Next.js.')+P('He is open to Data Analyst, BI and Frontend roles.'),
      P('<b>Əli Əliyev</b> Bakıda yaşayan Data Analitik və Frontend Developerdir.')+P('ASOIU-da İnformasiya Texnologiyaları üzrə bakalavr təhsili alıb (2025), hazırda UNEC-də Data Analitika üzrə magistraturada oxuyur. SQL və Python ilə data analiz edir, Qlik Sense, Tableau və Power BI-da dashboard-lar qurur, React və Next.js ilə veb tətbiqlər hazırlayır.')+P('Data Analitik, BI və Frontend vəzifələrinə açıqdır.')),
      s:['exp','proj','skills','contact']}),
    exp:l=>{const i=l==='az'?1:0;return {h:P(t2(l,'Five roles in data analytics, teaching and frontend engineering:','Data analitikası, tədris və frontend sahəsində 5 vəzifə:'))+li(EXP.map(e=>'<b>'+esc(e.r[i])+'</b> · '+esc(e.c)+'<br><span class="aib-mu">'+esc(e.w[i])+' — '+esc(e.d[i])+'</span>')),a:[go(l,'experience')],s:['skills','proj','edu','why']};},
    hire:l=>({h:t2(l,
      P('<b>Yes.</b> Ali is open to <b>Data Analyst, BI and Frontend</b> roles. Email is the fastest way to reach him: <a href="mailto:'+MAIL+'">'+MAIL+'</a>.')+M('Salary, remote work and relocation aren’t covered on the site, so it’s best to ask him directly.'),
      P('<b>Bəli.</b> Əli <b>Data Analitik, BI və Frontend</b> vəzifələrinə açıqdır. Onunla ən tez email vasitəsilə əlaqə saxlamaq olar: <a href="mailto:'+MAIL+'">'+MAIL+'</a>.')+M('Maaş, uzaqdan iş və köçmə barədə saytda məlumat yoxdur, bunu birbaşa ondan soruşmaq daha yaxşıdır.')),
      a:[X.mail(l),X.copyMail(l),X.cv(l)||X.cvMake(l)],s:['why','cv','contact']}),
    why:l=>({h:t2(l,
      P('A few reasons, based on his portfolio:')+li(['<b>Data and web in one person</b>: he can analyse the data, build the dashboard and ship the web app.','<b>Hands-on experience</b>: five roles in data analytics, teaching and frontend engineering.','<b>He can explain things</b>: he taught Python and mentored students’ projects.','<b>Real projects</b>: an ML SaaS (KadrRadar), a watch-together app with its own sync engine and browser extension (WatchParty), a real-time messenger with calls, a booking system with card payments.','<b>Soft skills</b>: analytical and systems thinking, communication, stress tolerance, willingness to learn.']),
      P('Portfoliosuna əsasən bir neçə səbəb:')+li(['<b>Data və veb bir adamda</b>: datanı analiz edə, dashboard qura və veb tətbiqi hazırlaya bilir.','<b>Real təcrübə</b>: data analitikası, tədris və frontend sahəsində 5 vəzifə.','<b>İzah etməyi bacarır</b>: Python dərsləri keçib, tələbə layihələrinə mentorluq edib.','<b>Real layihələr</b>: ML SaaS (KadrRadar), öz sinxron mühərriki və brauzer genişlənməsi olan birlikdə izləmə tətbiqi (WatchParty), zəngli real-time messenjer, kartla ödənişli rezervasiya sistemi.','<b>Şəxsi keyfiyyətlər</b>: analitik və sistemli düşüncə, ünsiyyət, stresə davamlılıq, öyrənməyə həvəs.'])),
      a:[X.mail(l)],s:['exp','proj','cv']}),
    proj:l=>({h:P(t2(l,'His projects, with live demos where available:','Layihələri, olanlarda canlı demo ilə:'))+li(projects.map(p=>'<b>'+esc(p.n)+'</b> — '+esc(p[l]||p.en)+'<br><span class="aib-mu">'+(p.demo?A(p.demo,'demo')+' · ':'')+A(p.code,t2(l,'code','kod'))+'</span>')),a:[go(l,'projects')],s:['p_kadrradar','p_watchparty','p_chat','p_magcool','p_barbershop','p_qa']}),
    p_qa:l=>({h:t2(l,
      P('<b>QA & test automation</b>')+P('Repositories from his Software Testing program (256 hours, Algorithmics Global): UI automation with Selenium, cross-browser checks, API and interface testing, and pytest suites with HTML reports.')+M('His skills also list functional testing, Postman, Jira and BPMN.'),
      P('<b>QA və test avtomatlaşdırması</b>')+P('Software Testing proqramından (256 saat, Algorithmics Global) repolar: Selenium ilə UI avtomatlaşdırması, cross-browser yoxlamalar, API və interfeys testləri, HTML hesabatlı pytest dəstləri.')+M('Bacarıqları arasında funksional testləşdirmə, Postman, Jira və BPMN də var.')),
      a:[X.url('GitHub',GITHUB)],s:['proj','skills']}),
    skills:l=>({h:P(t2(l,'His toolkit, grouped by purpose:','Alətləri, təyinatına görə:'))+li(SKILL_GROUPS[l==='az'?'az':'en'].map(g=>'<b>'+esc(g[0])+'</b>: '+esc(g[1]))),a:[go(l,'skills')],s:['s_python','s_bi','s_ml','s_web','s_backend']}),
    s_python:l=>({h:t2(l,
      P('<b>Yes, Python is one of his main tools</b> (pandas, EDA, scikit-learn, XGBoost).')+li(['Taught Python and OOP at Data Science Academy (2026)','Cleaned and analysed datasets with Python at QSS Analytics','Built KadrRadar, MagCool Pro and the EMI Shielding Designer in Python']),
      P('<b>Bəli, Python onun əsas alətlərindəndir</b> (pandas, EDA, scikit-learn, XGBoost).')+li(['Data Science Academy-də Python və OOP dərsləri keçib (2026)','QSS Analytics-də Python ilə datasetləri təmizləyib və analiz edib','KadrRadar, MagCool Pro və EMI Shielding Designer layihələrini Python-da qurub'])),
      s:['p_kadrradar','s_sql','s_ml']}),
    s_sql:l=>({h:t2(l,
      P('<b>Yes, SQL (T-SQL, MySQL).</b> At BESTCOMP GROUP he wrote T-SQL queries to extract and analyse data, with validation and quality checks.')+M('He also has an Introduction to SQL certificate (Simplilearn) and uses SQLite in his web apps.'),
      P('<b>Bəli, SQL (T-SQL, MySQL).</b> BESTCOMP GROUP-da datanın çıxarılması və analizi üçün T-SQL sorğuları yazıb, data validasiyası və keyfiyyət yoxlamaları aparıb.')+M('Simplilearn-dən Introduction to SQL sertifikatı var, veb tətbiqlərində isə SQLite istifadə edir.')),
      s:['s_bi','s_python','exp']}),
    s_bi:l=>({h:t2(l,
      P('<b>Yes, BI dashboards are a core part of his work.</b>')+li(['<b>Qlik Sense and QlikView</b>: interactive dashboards and reports at BESTCOMP GROUP, plus a Coursera certificate in advanced Qlik Sense analysis','<b>Tableau</b>: visualizations for analytical reporting at QSS Analytics','<b>Power BI</b> and <b>Excel</b> are also in his BI toolkit']),
      P('<b>Bəli, BI dashboard-ları onun işinin əsas hissəsidir.</b>')+li(['<b>Qlik Sense və QlikView</b>: BESTCOMP GROUP-da interaktiv dashboard və hesabatlar, üstəlik Coursera-dan Qlik Sense üzrə qabaqcıl analiz sertifikatı','<b>Tableau</b>: QSS Analytics-də analitik hesabatlar üçün vizuallaşdırmalar','<b>Power BI</b> və <b>Excel</b> də onun BI alətlərindəndir'])),
      s:['s_sql','p_magcool','exp']}),
    s_web:l=>({h:t2(l,
      P('<b>Yes, he has worked as a Frontend Developer at two companies.</b>')+li(['<b>SinapsMed</b> (2025): React.js and Next.js modules, SSR, API routes, performance and SEO','<b>MS MMC</b> (2025): TypeScript, Shadcn UI, Hero UI, Tailwind CSS and real-time features with SignalR','Projects: WatchParty, Chat App, BarberShop App, Weather App, SikayetVar']),
      P('<b>Bəli, iki şirkətdə Frontend Developer kimi işləyib.</b>')+li(['<b>SinapsMed</b> (2025): React.js və Next.js modulları, SSR, API route-lar, performans və SEO','<b>MS MMC</b> (2025): TypeScript, Shadcn UI, Hero UI, Tailwind CSS və SignalR ilə real-time funksiyalar','Layihələr: WatchParty, Chat App, BarberShop App, Weather App, SikayetVar'])),
      s:['p_watchparty','p_chat','p_barbershop','s_backend']}),
    s_backend:l=>({h:t2(l,
      P('<b>Yes, on the backend too:</b>')+li(['<b>Node.js and Express</b>: the backends of WatchParty, Chat App and BarberShop App (Zod, SQLite, JWT, Stripe payments)','<b>FastAPI</b>: KadrRadar’s API, with a machine learning model behind it','<b>Real-time</b>: Socket.IO and WebRTC in WatchParty and Chat App, SignalR at MS MMC']),
      P('<b>Bəli, backend tərəfdə də:</b>')+li(['<b>Node.js və Express</b>: WatchParty, Chat App və BarberShop App-in backend-i (Zod, SQLite, JWT, Stripe ödənişləri)','<b>FastAPI</b>: arxasında maşın öyrənməsi modeli olan KadrRadar API-si','<b>Real-time</b>: WatchParty və Chat App-də Socket.IO və WebRTC, MS MMC-də SignalR'])),
      s:['p_watchparty','p_chat','p_kadrradar','s_web']}),
    s_ml:l=>({h:t2(l,
      P('<b>Yes, machine learning with scikit-learn, XGBoost and SHAP.</b>')+P('His main ML project is <b>KadrRadar</b>: it predicts which employees are likely to leave, trains a separate model on each company’s own data and explains every prediction with SHAP.')+M('Certificates: Machine Learning with Python (IBM), AI Fundamentals (Google).'),
      P('<b>Bəli, scikit-learn, XGBoost və SHAP ilə maşın öyrənməsi.</b>')+P('Əsas ML layihəsi <b>KadrRadar</b>-dır: hansı işçilərin şirkətdən ayrıla biləcəyini proqnozlaşdırır, hər şirkətin öz datası üzərində ayrıca model öyrədir və hər proqnozu SHAP ilə izah edir.')+M('Sertifikatlar: Machine Learning with Python (IBM), AI Fundamentals (Google).')),
      a:[X.url(t2(l,'KadrRadar code','KadrRadar kodu'),GITHUB+'/KadrRadar')],s:['p_kadrradar','s_python','certs']}),
    s_stats:l=>({h:P(t2(l,'Statistics is part of his everyday toolkit: at BESTCOMP GROUP he used statistical analysis to find trends and business insights, and his Master’s in Data Analytics at UNEC covers statistical methods.','Statistika onun gündəlik alətlərindəndir: BESTCOMP GROUP-da trendləri və biznes nəticələrini tapmaq üçün statistik analiz aparıb, UNEC-dəki Data Analitika magistraturası da statistik metodları əhatə edir.')),s:['s_python','s_bi','edu']}),
    edu:l=>{const i=l==='az'?1:0;return {h:li(EDU.map(e=>'<b>'+esc(e.r[i])+'</b><br>'+esc(e.c[i])+' <span class="aib-mu">· '+esc(e.w[i])+'</span>'))+M(t2(l,'Plus 10 courses and certificates (Google, IBM, Coursera and more).','Üstəgəl 10 kurs və sertifikat (Google, IBM, Coursera və s.).')),a:[go(l,'education')],s:['certs','langs','exp']};},
    certs:l=>({h:P(t2(l,'Courses and certificates:','Kurslar və sertifikatlar:'))+li(CERT.map(c=>esc(l==='az'?c[0].replace('256 hours','256 saat'):c[0])+' <span class="aib-mu">· '+esc(c[1])+'</span>')),a:[go(l,'education')],s:['edu','langs','s_ml']}),
    langs:(l,t)=>({h:li(t2(l,['<b>Azerbaijani</b>: native','<b>Turkish</b>: fluent','<b>English</b>: upper intermediate (IELTS Academic 6.0, B2)'],['<b>Azərbaycan dili</b>: ana dili','<b>Türk dili</b>: sərbəst','<b>İngilis dili</b>: upper-intermediate (IELTS Academic 6.0, B2)']))+(/ (rus|russian|рус)/.test(t||'')?M(t2(l,'Russian isn’t listed on his portfolio.','Rus dili portfoliosunda qeyd olunmayıb.')):''),s:['edu','certs','contact']}),
    contact:l=>({h:li(['<span class="aib-mu">Email</span> <a href="mailto:'+MAIL+'">'+MAIL+'</a>','<span class="aib-mu">'+t2(l,'Phone','Telefon')+'</span> <a href="tel:'+PHONE+'">'+PHONE_DISPLAY+'</a>','<span class="aib-mu">LinkedIn</span> '+A(LINKEDIN,'Əli Əliyev'),'<span class="aib-mu">GitHub</span> '+A(GITHUB,'ali-aliyevv')])+M(t2(l,'Email is the fastest way to reach him.','Onunla ən tez email vasitəsilə əlaqə saxlamaq olar.')),a:[X.copyMail(l),X.mail(l),X.copyPhone(l)],s:['cv','hire','why']}),
    github:async l=>{
      const d=await ghData();
      if(!d||!d.length)return {h:P(t2(l,'All of Ali’s code is on GitHub: ','Əlinin bütün kodu GitHub-dadır: ')+A(GITHUB,'github.com/ali-aliyevv')),s:['proj','skills']};
      let rtf:Intl.RelativeTimeFormat|null=null;try{rtf=new Intl.RelativeTimeFormat(l,{numeric:'auto'});}catch{}
      return {h:P(t2(l,'He has '+d.length+' public repos. Most recently updated:','GitHub-da '+d.length+' açıq reposu var. Son yenilənənlər:'))+li(d.slice(0,5).map(r=>A(r.u,r.n)+(r.l?' <span class="aib-mu">· '+esc(r.l)+'</span>':'')+(rtf?' <span class="aib-mu">· '+esc(ago(r.p,rtf))+'</span>':''))),a:[X.url('GitHub',GITHUB)],s:['proj','skills']};
    },
    cv:l=>({h:P(cvAvailable()?t2(l,'Download the PDF, or open a one-page CV generated live from this site (EN or AZ, ready to print).','PDF-i yükləyə və ya bu saytdan canlı yaradılan bir səhifəlik CV-ni aça bilərsiniz (EN və ya AZ, çapa hazır).'):t2(l,'Open a one-page CV generated live from this site (EN or AZ). You can print it or save it as a PDF.','Bu saytdan canlı yaradılan bir səhifəlik CV-ni aça bilərsiniz (EN və ya AZ). Onu çap etmək və ya PDF kimi saxlamaq olar.')),a:[X.cv(l),X.cvMake(l)],s:['contact','hire']}),
    where:l=>({h:P(t2(l,'Ali is based in <b>Baku, Azerbaijan</b> (GMT+4). It’s '+bakuTime()+' there right now.','Əli <b>Bakıda</b> yaşayır (GMT+4). Bakıda indi saat '+bakuTime()+'.')),s:['hire','weather','contact']}),
    time:l=>({h:P(t2(l,'It’s '+bakuTime()+' in Baku right now (GMT+4).','Bakıda indi saat '+bakuTime()+' (GMT+4).')),s:['weather','contact']}),
    weather:async l=>{
      const d=await weather.get();
      if(!d)return {h:P(t2(l,'I can’t reach the live weather service from here. It works on the live site.','Buradan canlı hava xidmətinə qoşulmaq olmur. Canlı saytda işləyir.')),s:['time','where']};
      const line=weather.line(l==='az'?'az':'en');
      return {h:P(esc(line))+M(t2(l,'Live data from Open-Meteo. The particles on this page drift with this wind.','Canlı data: Open-Meteo. Bu səhifədəki hissəciklər bu küləklə sürüklənir.')),s:['tour','where']};
    },
    tour:l=>({h:P(t2(l,'Starting the 60-second tour of the site…','Saytın 60 saniyəlik turu başlayır…')),s:START,after:()=>setTimeout(()=>{close(false);startTour();},RM?0:900)}),
    fun:l=>({h:t2(l,
      P('A few hidden extras on this site:')+li(['Press <kbd>`</kbd> for a terminal. Try <code>sudo hire-ali</code>.','<kbd>'+esc(KK)+'</kbd> opens the command palette.','Zen mode lets you play with the background particles.','A classic cheat code is hidden somewhere too. 🎮']),
      P('Saytdakı bir neçə gizli funksiya:')+li(['<kbd>`</kbd> düyməsi terminalı açır. <code>sudo hire-ali</code> yazıb yoxlayın.','<kbd>'+esc(KK)+'</kbd> əmrlər panelini açır.','Zen rejimində fondakı hissəciklərlə oynamaq olar.','Saytda klassik bir “cheat code” da gizlədilib. 🎮'])),
      a:[{t:t2(l,'Open the terminal','Terminalı aç'),f:()=>{close(false);openTerminal();}},{t:t2(l,'Zen mode','Zen rejimi'),f:()=>{close(false);enterZen();}}],s:['tour','proj']}),
    personal:l=>({h:P(t2(l,'That isn’t on Ali’s portfolio, and I only know what’s on this site. You can ask him directly:','Bu məlumat Əlinin portfoliosunda yoxdur, mən isə yalnız saytdakı məlumatları bilirəm. Birbaşa ondan soruşa bilərsiniz:')),a:[X.mail(l)],s:['about','contact']}),
    lang:(_l,t)=>{const to=/ (ingilis|english|англ)/.test(t)?'en':/ (azerb|азерб)/.test(t)?'az':(lang()==='en'?'az':'en');setLang(to);return {h:P(t2(to,'Done, the site is now in English.','Oldu, sayt indi Azərbaycan dilindədir.')),s:START};}
  };

  function project(id: string, l: Lang): Reply | Promise<Reply> {
    const p = projects.find((x) => x.id === id), x = PROJECT_FACTS[id];
    if (!p || !x) return R.proj!(l, '');
    const st = Array.isArray(x[1]) ? x[1][l === 'az' ? 1 : 0] : (x[1] as string), a: Action[] = [];
    if (id === 'magcool') a.push({ t: t2(l, 'Open the interactive case study', 'İnteraktiv layihə hekayəsini aç'), f: () => nav('story') });
    if (p.demo) a.push(X.url(t2(l, 'Live demo', 'Canlı demo'), p.demo));
    a.push(X.url(t2(l, 'Code', 'Kod'), p.code));
    return {
      h: P('<b>' + esc(p.n) + '</b>') + P(esc(pageText(l, x[0]) || p[l] || p.en)) + M(t2(l, 'Stack: ', 'Texnologiyalar: ') + esc(st)),
      a,
      s: projects.filter((q) => q.id !== id && CHIPS['p_' + q.id]).slice(0, 3).map((q) => 'p_' + q.id).concat(['proj']),
    };
  }
  for (const id of Object.keys(PROJECT_FACTS)) R['p_' + id] = (l) => project(id, l);

  /** A technology that is not on the page. */
  const unknownTech = (l: Lang, u: UnknownTech): Reply => ({
    h: P(t2(l, '<b>' + esc(u[1]) + '</b> isn’t listed on Ali’s portfolio. ', '<b>' + esc(u[1]) + '</b> Əlinin portfoliosunda qeyd olunmayıb. ') + STACK_HINT[u[2]][l === 'az' ? 1 : 0]) + M(t2(l, 'If it matters for a role, it’s best to ask him directly.', 'Vəzifə üçün vacibdirsə, birbaşa ondan soruşmaq daha yaxşıdır.')),
    a: [X.mail(l)],
    s: ['skills', 'contact'],
  });
  const unknown = (l: Lang): Reply => ({
    h: P(t2(l, 'I’m not sure about that one: it isn’t in my notes about Ali. Try a topic below, or ask him directly.', 'Bunu dəqiq bilmirəm: bu məlumat Əli haqqında qeydlərimdə yoxdur. Aşağıdakı mövzulardan birini seçin və ya birbaşa ondan soruşun.')),
    a: [X.mail(l)],
    s: START,
  });

  return { R, X, unknownTech, unknown };
}
