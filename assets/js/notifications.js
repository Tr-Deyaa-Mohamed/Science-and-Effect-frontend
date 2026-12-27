(() => {
 const list=document.getElementById('notificationsList'); if(!list)return;
 const items=[...list.querySelectorAll('.se-notification')], filters=[...document.querySelectorAll('[data-filter]')];
 const count=document.getElementById('unreadCount'),status=document.getElementById('notificationsStatus'),empty=document.getElementById('notificationsEmpty');
 const days=[...list.querySelectorAll('.se-notifications-day')];
 function update(){
  const active=document.querySelector('[data-filter].is-active')?.dataset.filter||'all';let visible=0;
  items.forEach(item=>{const match=active==='all'||(active==='unread'&&item.dataset.unread==='true')||(active==='academy'&&item.dataset.category==='academy')||(active==='learning'&&item.dataset.category==='learning');item.hidden=!match;if(match)visible++;});
  days.forEach(day=>{const next=day.nextElementSibling;day.hidden=!next||next.hidden;});
  const unread=items.filter(item=>item.dataset.unread==='true').length;count.textContent=unread;status.textContent=unread?'لديك '+unread+' تنبيهات غير مقروءة':'كل التنبيهات مقروءة';empty.classList.toggle('is-visible',visible===0);
 }
 function markRead(item){item.dataset.unread='false';item.classList.remove('is-unread');item.querySelector('.se-notification__dot')?.remove();const b=item.querySelector('.se-notification__read');if(b){b.innerHTML='<i class="bi bi-check2-all"></i>';b.setAttribute('aria-label','تمت القراءة');b.title='تمت القراءة';b.disabled=true;}update();}
 filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(f=>{const active=f===button;f.classList.toggle('is-active',active);f.setAttribute('aria-pressed',String(active));});update();}));
 list.addEventListener('click',event=>{const b=event.target.closest('.se-notification__read');if(b)markRead(b.closest('.se-notification'));});
 document.getElementById('markAllRead')?.addEventListener('click',()=>items.filter(i=>i.dataset.unread==='true').forEach(markRead));
 update();
})();