(function(){
  'use strict';
  const search=document.getElementById('trainerSearch');
  const heroSearch=document.getElementById('trainerHeroSearch');
  const specialty=document.getElementById('trainerSpecialty');
  const experience=document.getElementById('trainerExperience');
  const language=document.getElementById('trainerLanguage');
  const reset=document.getElementById('resetTrainerFilters');
  const grid=document.getElementById('trainerGrid');
  const empty=document.getElementById('trainerEmptyState');
  const count=document.getElementById('trainerResultsCount');
  if(!search||!grid||!empty)return;
  function filterTrainers(){
    const cards=Array.from(grid.querySelectorAll('[data-trainer-card]'));
    const q=(search.value||'').trim().toLocaleLowerCase('ar');
    let visible=0;
    cards.forEach(card=>{
      const text=(card.dataset.search||card.textContent).toLocaleLowerCase('ar');
      const ok=text.includes(q)
        &&(!specialty.value||(card.dataset.specialty||'').split('|').includes(specialty.value))
        &&(!experience.value||card.dataset.experience===experience.value)
        &&(!language.value||card.dataset.language===language.value);
      card.hidden=!ok;
      if(ok)visible++;
    });
    empty.hidden=cards.length>0&&visible>0;
    if(cards.length===0){count.textContent='بانتظار نشر الملفات';}
    else{count.textContent=visible+' مدرب';}
  }
  [search,specialty,experience,language].forEach(el=>el&&el.addEventListener('input',filterTrainers));
  if(heroSearch)heroSearch.addEventListener('input',()=>{search.value=heroSearch.value;filterTrainers();});
  if(search)search.addEventListener('input',()=>{if(heroSearch)heroSearch.value=search.value;});
  if(reset)reset.addEventListener('click',()=>{
    search.value='';specialty.value='';experience.value='';language.value='';filterTrainers();
  });
  filterTrainers();
})();