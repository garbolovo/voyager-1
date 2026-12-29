'use strict';

const NASA_MISSION = 'https://science.nasa.gov/mission/voyager/voyager-1/';
const stages = [
  { date: '5 СЕНТЯБРЯ 1977', title: 'Путешествие начинается', description: 'Voyager 1 стартует с мыса Канаверал на ракете Titan IIIE-Centaur. Впереди — встречи с Юпитером и Сатурном.', source: NASA_MISSION },
  { date: '5 МАРТА 1979', title: 'Встреча с Юпитером', description: 'Пролёт мимо Юпитера. Voyager 1 обнаруживает тонкое кольцо и два ранее неизвестных спутника: Метиду и Фиву.', source: NASA_MISSION },
  { date: '12 НОЯБРЯ 1980', title: 'Мир колец и спутников', description: 'Пролёт у Сатурна открывает сложную структуру его колец. Наблюдения Титана показывают плотную атмосферу, скрывающую поверхность.', source: NASA_MISSION },
  { date: '14 ФЕВРАЛЯ 1990', title: 'Бледная голубая точка', description: 'Примерно в 6 миллиардах километров от Солнца аппарат делает снимок Земли. Наш мир занимает на фотографии около одного пикселя.', source: 'https://science.nasa.gov/mission/voyager/voyager-1s-pale-blue-dot/' },
  { date: '25 АВГУСТА 2012', title: 'По ту сторону гелиопаузы', description: 'Voyager 1 первым из созданных человеком аппаратов пересекает границу гелиосферы и начинает исследовать межзвёздную среду.', source: NASA_MISSION }
];
let currentStage = 0;
const stops = [...document.querySelectorAll('[data-stage]')];
function showStage(index) {
  currentStage = index;
  const stage = stages[index];
  document.getElementById('stage-index').textContent = `${String(index + 1).padStart(2, '0')} / 05`;
  document.getElementById('stage-date').textContent = stage.date;
  document.getElementById('stage-title').textContent = stage.title;
  document.getElementById('stage-description').textContent = stage.description;
  document.getElementById('stage-source').href = stage.source;
  stops.forEach((stop, i) => {
    stop.classList.toggle('active', i === index);
    stop.setAttribute('aria-pressed', String(i === index));
  });
}
stops.forEach(stop => stop.addEventListener('click', () => showStage(Number(stop.dataset.stage))));
document.getElementById('next-stage').addEventListener('click', () => showStage((currentStage + 1) % stages.length));

const AU_KM = 149597870.7;
const LIGHT_SPEED_KM_S = 299792.458;
function formatDelay(seconds) {
  const minutes = Math.round(seconds / 60);
  return `${Math.floor(minutes / 60)} ч ${String(minutes % 60).padStart(2, '0')} мин`;
}
const distance = document.getElementById('distance');
function updateSignal() {
  const au = Number(distance.value);
  const seconds = au * AU_KM / LIGHT_SPEED_KM_S;
  document.getElementById('distance-value').textContent = `${au} а.е.`;
  document.getElementById('one-way').textContent = formatDelay(seconds);
  document.getElementById('round-trip').textContent = formatDelay(seconds * 2);
  distance.setAttribute('aria-valuetext', `${au} астрономических единиц`);
  const percent = (au - 1) / 249 * 100;
  distance.style.background = `linear-gradient(to right, var(--accent) ${percent}%, #3a4653 ${percent}%)`;
}
distance.addEventListener('input', updateSignal);
updateSignal();

const recordTexts = {
  hello: 'Приветствия на 55 языках — попытка рассказать о нас тому, кто однажды найдёт аппарат.',
  world: 'Гром, голоса птиц и другие звуки природы передают разнообразие жизни на Земле. На пластинке также есть изображения и музыка разных культур.',
  map: 'На защитной обложке — инструкция по воспроизведению, ориентиры для поиска Земли и сведения, позволяющие определить возраст послания.'
};
const tabs = [...document.querySelectorAll('[data-record]')];
function selectRecord(tab) {
  tabs.forEach(item => {
    item.setAttribute('aria-selected', String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
  });
  const panel = document.getElementById('record-content');
  panel.textContent = recordTexts[tab.dataset.record];
  panel.setAttribute('aria-labelledby', tab.id);
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectRecord(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectRecord(tabs[next]);
      tabs[next].focus();
    }
  });
});

function updateAge() {
  const launch = new Date('1977-09-05T12:56:01Z');
  const now = new Date();
  let years = now.getUTCFullYear() - launch.getUTCFullYear();
  const anniversary = new Date(launch);
  anniversary.setUTCFullYear(now.getUTCFullYear());
  if (now < anniversary) years--;
  const days = Math.max(0, Math.floor((now - launch) / 86400000));
  const mod10 = years % 10, mod100 = years % 100;
  const word = mod10 === 1 && mod100 !== 11 ? 'год' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'года' : 'лет';
  const age = document.getElementById('mission-age');
  age.replaceChildren(document.createTextNode(`${years} `));
  const unit = document.createElement('span');
  unit.textContent = word;
  age.append(unit);
  document.getElementById('mission-days').textContent = `${days.toLocaleString('ru-RU')} дней со старта · по UTC`;
}
updateAge();
setInterval(updateAge, 60000);
