const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const parse = s => s.trim().split('\n').map(line => {
	const [t, ...a] = line.split('|');
	const [h, m] = t.split(':').map(Number);
	return { minute: h * 60 + m, activity: a.join('|') };
});

const morning = h => parse(`${h}:00|Wake up
${h}:05|Restroom & contacts
${h}:10|Brush teeth and make bed
${h}:13|Wash face and do skincare
${h}:15|Get dressed`);
const workMorning = h => [...morning(h), ...parse(`${h}:20|Do makeup
${h}:40|Prepare food
${h}:55|Chill
${h === 5 ? '6:40' : '7:35'}|Go to work
${h === 5 ? '15:15' : '16:00'}|Leave work`)];
const bed = parse(`21:15|Go to bed
21:30|Fall asleep`), lateBed = parse(`22:15|Go to bed
22:30|Fall asleep`);
const gym = parse(`15:50|Go to gym
16:45|Leave gym
17:05|Get in shower`);
const homeWorkout = parse(`15:40|Get ready to workout
15:50|Workout
16:30|Clean up
16:40|Shower`);
const schedules = [
	[...morning(7), ...parse(`7:30|Make plan for day (grocery list, errands)
9:00|Go grocery shopping
10:00|Cook
13:00|Clean
15:00|Chill
17:30|Draw bath
17:50|Bath
18:30|Shower
18:45|Chill`), ...bed],
	[...workMorning(5), ...gym, ...parse(`17:30|Start Hindi lesson
18:25|Eat dinner
19:30|Free time`), ...bed],
	[...workMorning(5), ...homeWorkout, ...parse(`17:00|Eat dinner
17:45|Leave for singing lesson
18:30|Leave singing lesson
18:45|Change into pajamas and free time`), ...bed],
	[...workMorning(5), ...gym, ...parse(`17:30|Eat dinner
18:30|Free time`), ...bed],
	[...workMorning(5), ...homeWorkout, ...parse(`17:00|Chill / get ready for movie night
19:00|Movie night
23:30|Leave movie night / clean up
24:00|Go to sleep`)],
	[...workMorning(6), ...parse(`16:35|Go to gym
17:25|Leave gym
17:40|Get in shower
18:00|Eat dinner
19:00|Free time`), ...lateBed],
	[...morning(7), ...parse(`7:30|Chill
8:40|Leave for golf
9:00|Get to golf place
9:45|Leave golf place
10:00|Chill`), ...lateBed]
];
const $ = id => document.getElementById(id);
let selected = null, lastKey = '';
const format = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${Math.floor(m / 60) % 24 < 12 ? 'AM' : 'PM'}`;
for (const i of [1, 2, 3, 4, 5, 6, 0]) {
	const b = document.createElement('button');
	b.textContent = names[i].slice(0, 3);
	b.setAttribute('aria-label', names[i]);
	b.dataset.day = i;
	b.onclick = () => {
		selected = i;
		render();
	};
	$('days').append(b);
}
$('today').onclick = () => {
	selected = null;
	render();
};

function render() {
	const now = new Date();
	const today = now.getDay();
	const day = selected ?? today;
	const minute = now.getHours() * 60 + now.getMinutes();
	const live = day === today;
	const items = schedules[day];

	$('clock').textContent = now.toLocaleTimeString([], {
		hour: 'numeric', minute: '2-digit', second: '2-digit'
	});
	$('date').textContent = now.toLocaleDateString([], {
		weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
	});

	const key = [now.toDateString(), day, minute, selected].join('|');
	if (key === lastKey) return;
	lastKey = key;

	document.querySelectorAll('nav button').forEach(b => {
		b.setAttribute('aria-pressed', String(Number(b.dataset.day) === day));
	});
	const current = schedules[today].filter(item => item.minute <= minute).at(-1);
	$('day').textContent = current ? current.activity : 'Sleep';
	$('status').textContent = 'NOW';
	$('today').hidden = selected === null;

	let active = -1;
	if (live) {
		items.forEach((item, i) => {
			if (item.minute <= minute) active = i;
		});
	}


	$('schedule').replaceChildren();
	items.forEach((item, i) => {
		const li = document.createElement('li');
		if (live && i < active) li.className = 'past';
		if (live && i === active) {
			li.className = 'active';
			li.setAttribute('aria-current', 'step');
		}
		const t = document.createElement('time');
		t.textContent = format(item.minute);
		const a = document.createElement('div');
		a.textContent = item.activity;
		if (i === active && live) {
			const tag = document.createElement('small');
			tag.textContent = 'CURRENT TIME BLOCK';
			a.append(tag);
		}
		li.append(t, a);
		$('schedule').append(li);
	});
}

render();
setInterval(render, 1000);
