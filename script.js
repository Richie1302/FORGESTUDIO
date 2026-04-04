// NAV SCROLL
window.addEventListener('scroll',()=>{
  const nav = document.getElementById('nav');
  if(nav) nav.classList.toggle('scrolled', window.scrollY > 60);
});

// HAMBURGER
function toggleMenu(){
  const hbg=document.getElementById('hbg');
  const menu=document.getElementById('mob-menu');
  if(!hbg || !menu) return;
  hbg.classList.toggle('open');
  menu.classList.toggle('open');
  document.body.style.overflow=menu.classList.contains('open')?'hidden':'';
}

// SCROLL REVEAL
const obs=new IntersectionObserver(entries=>{
  entries.forEach((e,i)=>{
    if(e.isIntersecting) setTimeout(()=>e.target.classList.add('on'),i*80);
  });
},{threshold:.1});
document.querySelectorAll('.reveal,.reveal-left').forEach(el=>obs.observe(el));

// FORM LOGIC
let currentStep = 1;
const totalSteps = 6;

const industryServices = {
  bakery: ['Custom Cakes', 'Wedding Cakes', 'Cupcakes', 'Pastries & Baked Goods', 'Celebration Cakes', 'Corporate Orders', 'Baby Shower Cakes', 'Vegan Options'],
  salon: ['Hair Styling', 'Hair Coloring', 'Manicure / Pedicure', 'Facials & Skincare', 'Massage Therapy', 'Waxing / Lashes', 'Bridal Makeup', 'Mens Grooming'],
  trades: ['Plumbing', 'Electrical', 'Heating & Cooling', 'Roofing', 'Painting & Decorating', 'Carpentry', 'Landscaping', 'Emergency Repairs'],
  fitness: ['Personal Training', 'Group Classes', 'Yoga / Pilates', 'Strength & Conditioning', 'Nutrition Coaching', 'Online Training', 'Membership Plans', 'Workshops'],
  restaurant: ['Dine-in Menu', 'Takeaway / Delivery', 'Event Catering', 'Private Dining', 'Brunch / Breakfast', 'Cocktail Bar', 'Seasonal specials', 'Wine List'],
  professional: ['Consultations', 'Legal Services', 'Dental / Healthcare', 'Real Estate', 'Accounting', 'Financial Planning', 'Architecture', 'Agency Services'],
  retail: ['Clothing / Apparel', 'Home Decor', 'Jewelry & Accessories', 'Gifts & Sets', 'Electronics', 'Online Store', 'Click & Collect', 'In-store events'],
  other: ['Custom Service 1', 'Custom Service 2', 'Custom Service 3', 'Custom Service 4']
};

function updateServices(industry) {
  const grid = document.getElementById('services-grid');
  if(!grid) return;
  
  const services = industryServices[industry] || industryServices.other;
  grid.innerHTML = services.map(s => `
    <label class="check-item">
      <input type="checkbox" name="selling" value="${s}">
      <span>${s}</span>
    </label>
  `).join('');
}

function toggleLogoReminder(show) {
  const reminder = document.getElementById('logo-reminder');
  if(reminder) reminder.style.display = show ? 'block' : 'none';
}

function changeStep(n) {
  const steps = document.querySelectorAll('.form-step');
  const progressFill = document.getElementById('p-bar');
  const progressSteps = document.querySelectorAll('.progress-steps span');
  const nextBtn = document.getElementById('next-btn');
  const prevBtn = document.getElementById('prev-btn');

  if (n === 1) {
    const currentFields = steps[currentStep - 1].querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;
    currentFields.forEach(f => {
      if (!f.value || (f.type === 'email' && !f.value.includes('@'))) {
        f.classList.add('error');
        valid = false;
      } else {
        f.classList.remove('error');
      }
    });
    if (!valid) return;
  }

  steps[currentStep - 1].classList.remove('active');
  const stepIndicators = document.querySelectorAll('.progress-steps span');
  if(stepIndicators[currentStep - 1]) stepIndicators[currentStep - 1].classList.remove('active');
  
  currentStep += n;
  
  if (currentStep > totalSteps) {
    submitFinalForm(nextBtn);
    return;
  }

  steps[currentStep - 1].classList.add('active');
  if(stepIndicators[currentStep - 1]) stepIndicators[currentStep - 1].classList.add('active');

  if(prevBtn) prevBtn.style.visibility = (currentStep === 1) ? 'hidden' : 'visible';
  if(nextBtn) nextBtn.textContent = (currentStep === totalSteps) ? 'Send Application →' : 'Next Step →';

  if(progressFill) progressFill.style.width = ((currentStep / totalSteps) * 100) + '%';
  
  const contactSec = document.getElementById('contact');
  if(contactSec) contactSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function submitFinalForm(btn) {
  const form = document.getElementById('intake-form');
  if(!form || !form.action) return;
  
  const formData = new FormData(form);
  btn.textContent = '✓ Syncing with Studio...';
  btn.classList.add('sent');
  btn.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
      mode: 'no-cors'
    });

    btn.textContent = '✓ Application Received Successfully';
    
    setTimeout(() => {
      currentStep = 1;
      form.reset();
      location.reload();
    }, 5000);

  } catch (error) {
    console.warn('Form submission encountered an error:', error);
    btn.textContent = '✕ Error: Check connection & try again';
    btn.classList.remove('sent');
    btn.classList.add('error-btn');
    btn.disabled = false;
  }
}

// ── 3D BACKGROUND ──
(function(){
  const c=document.getElementById('bg-canvas');
  if(!c) return;
  const ctx=c.getContext('2d');
  let W,H,t=0,scroll=0;
  function resize(){W=c.width=window.innerWidth;H=c.height=window.innerHeight;}
  window.addEventListener('resize',resize);resize();
  window.addEventListener('scroll',()=>{scroll=window.scrollY;});

  const PTS=[];
  for(let i=0;i<65;i++){
    PTS.push({
      x:Math.random()*4-2,
      y:Math.random()*4-2,
      z:Math.random()*1500,
      speed:0.4+Math.random()*0.8,
      r:Math.random()*1.5+0.5
    });
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    const light=window.matchMedia('(prefers-color-scheme: light)').matches;
    const activeColor=light?'rgba(149,101,53,':'rgba(181,133,74,';
    
    const scrollOff=scroll*0.15;
    const cx=W/2, cy=H*0.42;
    const fov=550;
    const off=((t*0.25)+scrollOff)%((H*0.8)/24);
    const vanishY=cy-(H*0.75)*0.1;

    const grd=ctx.createRadialGradient(cx,vanishY,0,cx,vanishY,W*0.6);
    grd.addColorStop(0,light?'rgba(149,101,53,0.06)':'rgba(181,133,74,0.05)');
    grd.addColorStop(1,'transparent');
    ctx.fillStyle=grd;
    ctx.fillRect(0,0,W,H);

    ctx.lineWidth=0.8;
    for(let i=0;i<=16;i++){
      const r=i/16;
      const xBot=cx-(W*1.2)/2+(W*1.2)*r;
      const alpha=Math.max(0, (light?0.1:0.18)-Math.abs(r-0.5)*0.2);
      ctx.beginPath();
      ctx.moveTo(xBot,H*0.95); ctx.lineTo(cx+(xBot-cx)*0.03,vanishY);
      ctx.strokeStyle=activeColor+alpha+')';
      ctx.stroke();
    }

    for(let j=0;j<24;j++){
      const p=(j/24+off/((H*0.8)/24))%1;
      const ease=Math.pow(p,2.5);
      const y=vanishY+(H*0.95-vanishY)*ease;
      const xL=cx-(W*1.2/2)*p;
      const xR=cx+(W*1.2/2)*p;
      const alpha=Math.min(light?0.15:0.25, p*0.35);
      ctx.beginPath();
      ctx.moveTo(xL,y); ctx.lineTo(xR,y);
      ctx.strokeStyle=activeColor+alpha+')';
      ctx.stroke();
    }

    for(let p of PTS){
      p.z-=p.speed; if(p.z<1) p.z=1500;
      const scale=fov/(fov+p.z);
      const px=cx+(p.x*W-cx)*scale;
      const py=cy+(p.y*H-cy)*scale;
      if(px<0 || px>W || py<0 || py>H) continue;
      const alpha=Math.min(light?0.3:0.65, (1500-p.z)/1500*0.7);
      ctx.beginPath();
      ctx.arc(px,py,p.r*scale*3,0,Math.PI*2);
      ctx.fillStyle=activeColor+alpha+')';
      ctx.fill();
    }

    t++;
    requestAnimationFrame(draw);
  }
  draw();
})();

// DYNAMIC PRICING
async function initPricing() {
  const pricingData = {
    UK: { sym: '£', starter: '299', pro: '549', premium: '999' },
    US: { sym: '$', starter: '399', pro: '699', premium: '1299' },
    CA: { sym: '$', starter: '549', pro: '949', premium: '1699' },
    AU: { sym: '$', starter: '549', pro: '949', premium: '1699' },
    EU: { sym: '€', starter: '349', pro: '649', premium: '1149' },
    DEFAULT: { sym: '£', starter: '299', pro: '549', premium: '999' }
  };
  const countryToData = { 'GB': pricingData.UK, 'US': pricingData.US, 'CA': pricingData.CA, 'AU': pricingData.AU, 'DE': pricingData.EU, 'FR': pricingData.EU, 'IT': pricingData.EU, 'ES': pricingData.EU, 'NL': pricingData.EU, 'IE': pricingData.EU, 'NO': pricingData.EU, 'SE': pricingData.EU, 'CH': pricingData.EU, 'NZ': pricingData.AU };

  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    const config = countryToData[data.country_code] || pricingData.DEFAULT;
    ['starter', 'pro', 'premium'].forEach(tier => {
      const symEl = document.getElementById(`price-sym-${tier}`);
      const valEl = document.getElementById(`price-val-${tier}`);
      if(symEl) symEl.textContent = config.sym;
      if(valEl) valEl.textContent = config[tier];
    });
  } catch (e) { console.warn('Pricing bypassed.'); }
}
document.addEventListener('DOMContentLoaded', initPricing);
