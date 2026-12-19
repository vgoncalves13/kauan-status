(function () {
  "use strict";

  const MS_PER_DAY = 86400000;

  const MESSAGES = {
    off: [
      "O guerreiro está de folga.",
      "Kauan foi liberado para PvP.",
      "Convoquem o homem para a jogatina.",
      "Servidor Kauan disponível para conexões.",
      "O CLT conquistou sua liberdade temporária.",
    ],
    work: [
      "O capitalismo venceu hoje.",
      "Kauan está farmando dinheiro na vida real.",
      "Servidor indisponível devido a obrigações contratuais.",
      "O patrão invocou o Kauan.",
      "Jogador temporariamente indisponível.",
    ],
  };

  const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const WEEKDAYS_LONG = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

  const partsFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  /**
   * Calendar dates are represented as integer "day numbers" (days since 1970-01-01).
   * All arithmetic happens on these integers, so no time zone conversion can shift a date.
   */
  function dayNumberFromYMD(year, month, day) {
    return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);
  }

  function parseISODate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) throw new Error("REFERENCE_WORK_DATE inválida: use o formato YYYY-MM-DD.");
    return dayNumberFromYMD(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  /** Current calendar day and seconds elapsed since midnight in São Paulo. */
  function nowInZone() {
    const p = {};
    for (const { type, value } of partsFormatter.formatToParts(new Date())) p[type] = value;
    return {
      day: dayNumberFromYMD(Number(p.year), Number(p.month), Number(p.day)),
      secondsIntoDay: Number(p.hour) * 3600 + Number(p.minute) * 60 + Number(p.second),
    };
  }

  function isWorkDay(dayNumber) {
    const diff = dayNumber - REFERENCE_DAY;
    return ((diff % 2) + 2) % 2 === 0;
  }

  function nextDayOff(fromDay) {
    let d = fromDay + 1;
    while (isWorkDay(d)) d++;
    return d;
  }

  function dateParts(dayNumber) {
    const date = new Date(dayNumber * MS_PER_DAY);
    return {
      day: date.getUTCDate(),
      month: date.getUTCMonth() + 1,
      year: date.getUTCFullYear(),
      weekday: date.getUTCDay(),
    };
  }

  const pad = (n) => String(n).padStart(2, "0");

  function formatDate(dayNumber) {
    const { day, month, year } = dateParts(dayNumber);
    return `${pad(day)}/${pad(month)}/${year}`;
  }

  function formatLongDate(dayNumber) {
    return `${WEEKDAYS_LONG[dateParts(dayNumber).weekday]}, ${formatDate(dayNumber)}`;
  }

  function pickMessage(list, dayNumber) {
    return list[((dayNumber % list.length) + list.length) % list.length];
  }

  function icon(name) {
    return `<i data-lucide="${name}"></i>`;
  }

  const REFERENCE_DAY = parseISODate(REFERENCE_WORK_DATE);
  const $ = (id) => document.getElementById(id);
  let renderedDay = null;

  function render(today) {
    const working = isWorkDay(today);
    const state = working ? "work" : "off";

    const card = $("main-card");
    card.classList.remove("is-work", "is-off");
    card.classList.add(`is-${state}`);
    document.body.dataset.status = state;

    $("answer").textContent = working ? "NÃO!" : "SIM!";
    $("status-icon").innerHTML = icon(working ? "briefcase-business" : "gamepad-2");
    $("message").textContent = pickMessage(MESSAGES[state], today);
    $("badge-text").textContent = working ? "status: indisponível" : "status: online";

    $("today-date").textContent = formatLongDate(today);

    const tomorrowWork = isWorkDay(today + 1);
    const tomorrowEl = $("tomorrow-status");
    tomorrowEl.textContent = tomorrowWork ? "Trabalhando" : "De folga";
    tomorrowEl.className = `stat-value mono ${tomorrowWork ? "text-work" : "text-off"}`;

    const off = nextDayOff(today);
    const inDays = off - today;
    $("next-off").textContent = `${formatDate(off)} (${inDays === 1 ? "amanhã" : `em ${inDays} dias`})`;

    const items = [];
    for (let i = 0; i < 7; i++) {
      const d = today + i;
      const w = isWorkDay(d);
      const { day, month, weekday } = dateParts(d);
      items.push(`
        <li class="day ${w ? "day--work" : "day--off"} ${i === 0 ? "day--today" : ""}">
          <span class="day-name mono">${i === 0 ? "hoje" : WEEKDAYS[weekday]}</span>
          <span class="day-date mono">${pad(day)}/${pad(month)}</span>
          <span class="day-icon">${icon(w ? "briefcase-business" : "gamepad-2")}</span>
          <span class="day-label">${w ? "trabalho" : "folga"}</span>
        </li>`);
    }
    $("week-list").innerHTML = items.join("");

    document.title = `${working ? "🔴 NÃO" : "🟢 SIM"} · Kauan Status`;

    if (window.lucide) window.lucide.createIcons();
  }

  function tick() {
    const { day, secondsIntoDay } = nowInZone();

    if (day !== renderedDay) {
      renderedDay = day;
      render(day);
    }

    // Status flips every midnight in São Paulo.
    const remaining = Math.max(0, 86400 - secondsIntoDay);
    const h = Math.floor(remaining / 3600);
    const m = Math.floor((remaining % 3600) / 60);
    const s = remaining % 60;
    $("countdown").textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  tick();
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
})();
