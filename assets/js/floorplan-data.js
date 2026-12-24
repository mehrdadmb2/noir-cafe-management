/* Shared front-of-house layout. Coordinates are relative percentages in the visual map. */
window.NOIR_TABLES = [
  {id:'A01',number:'A01',zone:'indoor',zoneLabel:'سالن اصلی',seats:2,kind:'standard',x:14,y:19,features:['آرام','نزدیک ورودی'],price:0},
  {id:'A02',number:'A02',zone:'indoor',zoneLabel:'سالن اصلی',seats:4,kind:'standard',x:38,y:19,features:['مناسب خانواده'],price:0},
  {id:'A03',number:'A03',zone:'indoor',zoneLabel:'سالن اصلی',seats:2,kind:'standard',x:62,y:19,features:['نور ملایم'],price:0},
  {id:'A04',number:'A04',zone:'indoor',zoneLabel:'سالن اصلی',seats:4,kind:'standard',x:86,y:19,features:['مناسب گفت‌وگو'],price:0},
  {id:'A05',number:'A05',zone:'indoor',zoneLabel:'سالن اصلی',seats:2,kind:'standard',x:14,y:38,features:['نزدیک کتابخانه'],price:0},
  {id:'A06',number:'A06',zone:'indoor',zoneLabel:'سالن اصلی',seats:4,kind:'standard',x:38,y:38,features:['فضای باز'],price:0},
  {id:'W01',number:'W01',zone:'window',zoneLabel:'کنار پنجره',seats:2,kind:'window',x:62,y:38,features:['منظره شهر','نور طبیعی'],price:0},
  {id:'W02',number:'W02',zone:'window',zoneLabel:'کنار پنجره',seats:2,kind:'window',x:86,y:38,features:['منظره شهر','نور طبیعی'],price:0},
  {id:'W03',number:'W03',zone:'window',zoneLabel:'کنار پنجره',seats:4,kind:'window',x:14,y:57,features:['مناسب دو نفر یا خانواده'],price:0},
  {id:'AQ01',number:'AQ01',zone:'aquarium',zoneLabel:'کنار آکواریوم',seats:2,kind:'aquarium',x:38,y:57,features:['نمای آکواریوم','فضای آرام'],price:35000},
  {id:'AQ02',number:'AQ02',zone:'aquarium',zoneLabel:'کنار آکواریوم',seats:4,kind:'aquarium',x:62,y:57,features:['نمای پانورامای آکواریوم'],price:50000},
  {id:'AQ03',number:'AQ03',zone:'aquarium',zoneLabel:'کنار آکواریوم',seats:2,kind:'aquarium',x:86,y:57,features:['آکواریوم','مناسب قرار'],price:35000},
  {id:'T01',number:'T01',zone:'terrace',zoneLabel:'تراس',seats:2,kind:'terrace',x:14,y:76,features:['هوای آزاد','نمای غروب'],price:25000},
  {id:'T02',number:'T02',zone:'terrace',zoneLabel:'تراس',seats:4,kind:'terrace',x:38,y:76,features:['هوای آزاد','مناسب جمع دوستان'],price:40000},
  {id:'T03',number:'T03',zone:'terrace',zoneLabel:'تراس',seats:4,kind:'terrace',x:62,y:76,features:['نمای شهر','نورپردازی شب'],price:40000},
  {id:'V01',number:'V01',zone:'vip',zoneLabel:'لانژ VIP',seats:4,kind:'vip',x:86,y:76,features:['حریم خصوصی','سرویس اختصاصی'],price:120000},
  {id:'V02',number:'V02',zone:'vip',zoneLabel:'لانژ VIP',seats:6,kind:'vip',x:14,y:93,features:['میز بزرگ','مناسب جلسه'],price:160000},
  {id:'B01',number:'B01',zone:'bar',zoneLabel:'کانتر بار',seats:1,kind:'bar',x:38,y:93,features:['تماشای باریستا'],price:0},
  {id:'B02',number:'B02',zone:'bar',zoneLabel:'کانتر بار',seats:1,kind:'bar',x:62,y:93,features:['کانتر قهوه'],price:0},
  {id:'B03',number:'B03',zone:'bar',zoneLabel:'کانتر بار',seats:1,kind:'bar',x:86,y:93,features:['کانتر قهوه'],price:0}
];
window.NOIR_ZONES = [
  {id:'all',label:'همه فضاها',description:'تمام میزهای قابل انتخاب'},
  {id:'indoor',label:'سالن اصلی',description:'فضای دنج و آرام داخل کافه'},
  {id:'window',label:'کنار پنجره',description:'نور طبیعی و منظره شهر'},
  {id:'aquarium',label:'کنار آکواریوم',description:'نمای آبی و آرامش‌بخش'},
  {id:'terrace',label:'تراس',description:'هوای آزاد و منظره غروب'},
  {id:'vip',label:'لانژ VIP',description:'حریم خصوصی و سرویس ویژه'},
  {id:'bar',label:'کانتر بار',description:'تماشای آماده‌سازی قهوه'}
];
