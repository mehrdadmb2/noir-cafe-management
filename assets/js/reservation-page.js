(() => {
  const $ = s => document.querySelector(s);
  const money = n => `${new Intl.NumberFormat('fa-IR').format(Number(n||0))} تومان`;
  const digits = v => String(v||'').replace(/[۰-۹٠-٩]/g,d=>String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d)%10)).replace(/[^0-9]/g,'');
  const today = new Date(); const pad = n => String(n).padStart(2,'0');
  const dateString = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const $date=$('#reservationDate'),$time=$('#reservationTime'),$party=$('#reservationParty'),$duration=$('#reservationDuration');
  let chosenTable=null,chosenSeat=1,chosenSeats=[1],available=[];
  $date.min=dateString(today);$date.value=dateString(today);
  const toast = (msg, type='') => {
    let region=$('#toastRegion');
    if(!region && document.body){region=document.createElement('div');region.id='toastRegion';region.className='toast-region';region.setAttribute('aria-live','polite');document.body.appendChild(region);}
    if(!region){console.warn('[NOIR] Toast region is unavailable:',msg);return;}
    const node=document.createElement('div');node.className=`toast ${type}`;node.textContent=String(msg??'');region.appendChild(node);setTimeout(()=>node.remove(),3200);
  };
  let mapRefreshTimer=0;
  function scheduleMapRefresh(){clearTimeout(mapRefreshTimer);mapRefreshTimer=setTimeout(()=>loadMap(),360);}
  async function loadMap(){
    chosenTable=null;chosenSeats=[1];window.NOIRFloorplan.clear();$('#selectedReservationTable').textContent='هنوز میزی انتخاب نشده';$('#selectedReservationTable').classList.remove('has-selection');
    const options={date:$date.value,time:$time.value,party:Number($party.value),duration:Number($duration.value),mode:'reservation',onConfirm:(table,seat,seats)=>{
      chosenTable=table;chosenSeat=seat;chosenSeats=seats||[seat];$('#selectedReservationTable').innerHTML=`<b>میز ${table.number}</b> · صندلی ${chosenSeats.map(n=>new Intl.NumberFormat('fa-IR').format(n)).join('، ')} · ${table.zoneLabel}`;$('#selectedReservationTable').classList.add('has-selection');
      document.querySelector('.reservation-form').scrollIntoView({behavior:'smooth',block:'center'});
    }};
    // Draw the local 20-table floorplan synchronously before any network call.
    const mount=$('#reservationFloorplan');
    const local=window.NOIRFloorplan.localTables(options);
    window.NOIRFloorplan.render(mount,{...options,tables:local});
    available=await window.NOIRFloorplan.refresh(mount,options);
    if(chosenTable){const fresh=available.find(table=>table.id===chosenTable.id);if(!fresh||fresh.status!=='available'){chosenTable=null;chosenSeats=[];$('#selectedReservationTable').textContent='وضعیت میز تغییر کرده است؛ لطفاً میز آزاد دیگری انتخاب کن.';$('#selectedReservationTable').classList.remove('has-selection');}}
  }
  [$date,$time,$party,$duration].forEach(el=>el.addEventListener('change',()=>loadMap().catch(()=>toast('به‌روزرسانی نقشه ناموفق بود.','error'))));
  $('#refreshFloorplan').addEventListener('click',()=>loadMap().then(()=>toast('ظرفیت میزها به‌روزرسانی شد.','success')));
  $('#reservationForm').addEventListener('submit',async event=>{
    event.preventDefault(); if(!chosenTable){toast('ابتدا یک میز آزاد و صندلی انتخاب کن.','error');return;}
    const form=new FormData(event.currentTarget), name=String(form.get('customerName')||'').trim(), phone=digits(form.get('phone'));
    if(name.length<2||phone.length<10){toast('نام و شماره تماس را بررسی کن.','error');return;}
    const button=$('#submitReservation');button.disabled=true;window.NOIRPolish?.setSendState(button,'pending','در حال ثبت رزرو…');window.NOIRPolish?.showThought(button.parentElement,'در حال بررسی ظرفیت، زمان و ثبت رزرو…','working');let outcome='error';
    try{
      const result=await window.NOIRFloorplan.createReservation({customerName:name,phone,partySize:Number($party.value),date:$date.value,time:$time.value,duration:Number($duration.value),tableId:chosenTable.id,seats:chosenSeats,notes:String(form.get('notes')||'')});
      outcome='success';$('#reservationConfirmation').hidden=false;$('#reservationConfirmation').innerHTML=`<div class="reservation-success-icon">✓</div><span class="eyebrow">RESERVATION CONFIRMED</span><h2>میزت برای تو نگه داشته شد.</h2><p>کد رزرو <b>${result.number||result.id}</b> · میز ${result.tableNo||chosenTable.number} · صندلی ${result.seatNo||chosenSeat}</p>${Number(result.reservationFee||chosenTable.price||0)>0?`<p>هزینه خدمات فضای ویژه: <b>${money(result.reservationFee||chosenTable.price)}</b></p>`:''}<div class="confirmation-details"><span>${$date.value}</span><b>${$time.value}</b><span>${$party.value} مهمان</span><span>${chosenTable.zoneLabel}</span></div><button type="button" class="button button-outline" id="newReservation">ثبت رزرو جدید</button>`;
      $('#reservationConfirmation').scrollIntoView({behavior:'smooth',block:'center'});event.currentTarget.hidden=true;toast('رزرو با موفقیت ثبت شد.','success');
      $('#newReservation').addEventListener('click',()=>{event.currentTarget.hidden=false;$('#reservationConfirmation').hidden=true;window.NOIRFloorplan.clear();chosenTable=null;loadMap();});
    }catch(error){outcome='error';window.NOIRPolish?.showThought(button.parentElement,error.message||'ثبت رزرو انجام نشد؛ ظرفیت را دوباره بررسی کن.','error');toast(error.message||'ثبت رزرو انجام نشد.','error');await loadMap();}
    finally{button.disabled=false;window.NOIRPolish?.setSendState(button,outcome,outcome==='success'?'رزرو ثبت شد':'تلاش دوباره');setTimeout(()=>{if(!button.isConnected)return;window.NOIRPolish?.setSendState(button,'ready','تأیید و ثبت رزرو');window.NOIRPolish?.showThought(button.parentElement,'','hide');},outcome==='success'?1600:2200);}
  });
  loadMap().catch(error=>{
    console.warn('[NOIR] map refresh failed; retaining local floorplan:',error);
    const mount=$('#reservationFloorplan');
    if(mount && !mount.querySelector('.floorplan-map')) window.NOIRFloorplan.render(mount,{date:$date.value,time:$time.value,party:Number($party.value),duration:Number($duration.value),mode:'reservation',tables:window.NOIRFloorplan.localTables({date:$date.value,time:$time.value,party:Number($party.value),duration:Number($duration.value)})});
    toast('نقشه محلی فعال است؛ وضعیت سرور در دسترس نبود.','warning');
  });
})();
