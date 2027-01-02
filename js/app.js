const $ = (q) => document.querySelector(q)
const paths = {
  menu: 'M3 5h18M3 12h18M3 19h18',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  bookmark: 'M6 3H18Q19 3 19 5V21L12 16 5 21V5Q5 3 6 3Z',
  history: 'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
  moon: 'M21 13A9 9 0 1 1 11 3a7.5 7.5 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  down: 'm6 9 6 6 6-6',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  sliders: 'M3 6h2m4 0h12M3 12h11m4 0h3M3 18h5m4 0h9M5 4h4v4H5zM14 10h4v4h-4zM8 16h4v4H8z',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 1.5 7',
  list: 'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM7 8h10M7 12h10M7 16h6',
  chart: 'M3 3v18h18M6 15l4-5 4 2 6-7',
  table: 'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM3 9h18M3 15h18M10 9v12',
  copy: 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
  thermo: 'M14 13.5V5a3 3 0 0 0-6 0v8.5a5 5 0 1 0 6 0ZM11 9v8m6-11h3m-3 4h2',
  flame:
    'M12 22c5 0 8-4 8-8 0-5-6-10-9-12 0 4 0 6-2 8L7 7c-1 2-4 5-3 9 1 4 4 6 8 6Zm0-1c-5-1-2-6 0-8 1 3 5 6 0 8Z',
  waves: 'M2 6q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0',
  atoms:
    'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10 8l-4 7m8-7 4 7M8 18h8',
  scale: 'M12 3v18M6 21h12M3 6h18M5 6 1 15q4 4 8 0L5 6m14 0-4 9q4 4 8 0l-4-9M1 15h8m6 0h8',
  tower: 'M7 21V6a5 4 0 0 1 10 0v15M5 21h14M7 8h10M7 13h10M7 17h10M2 10h5m10 5h5',
  flask: 'M8 3h8M9 3v7L3 20q0 1 2 1h14q2 0 2-1l-6-10V3M7 14h10',
  check: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2',
  share: 'M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13',
  install: 'M12 3v12m-4-4 4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  feedback: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 8v4m0 3v.1',
  image: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 11 4-4 3 3 4-5 4 6',
}
function icon(name, n = 18) {
  return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
}
document
  .querySelectorAll('[data-i]')
  .forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.i, e.id === 'reset' ? 15 : 18)))
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem('chem-' + k)) ?? d
  } catch {
    return d
  }
}
function write(k, v) {
  try {
    localStorage.setItem('chem-' + k, JSON.stringify(v))
  } catch {
    notify('Storage unavailable. Changes last for this session.')
  }
}
let timer
function notify(s) {
  clearTimeout(timer)
  $('#toast').textContent = s
  timer = setTimeout(() => ($('#toast').textContent = ''), 2500)
}
const saved = read('saved', []),
  recent = read('recent', [])
let current,
  grid,
  key,
  inputs,
  result,
  tab,
  property,
  pageIndex,
  openGroups = new Set(),
  openSubject = null,
  homeOpen = false
const HOME_QUICK = ['waterSteam', 'steam', 'friction', 'humid', 'ntu']
const all = Object.values(tables)
const fmt = (x, n = 6) =>
  typeof x === 'string' ? x : Number.isFinite(x) ? Number(x.toPrecision(n)).toString() : '—'
const categoryName = (k, v) => grids[k.slice(0, -2)]?.categories?.[v]
const link = ([label, url]) =>
  `<a href="${url}" rel="noopener noreferrer" target="_blank">${label} ↗</a>`
const opts = (items, selected) =>
  items
    .map(([v, title]) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${title}</option>`)
    .join('')
const unitName = (k) => (fields[k][2] === '–' ? '' : fields[k][2])
const quantity = (k, n) => fmt(n, 9) + ' ' + unitName(k)
const coordsText = (obj) =>
  Object.entries(obj)
    .map(([k, v]) => categoryName(k, v) ?? fields[k][1] + ' = ' + quantity(k, v))
    .join('  ·  ')
const visibleTools = (group) => all.filter((t) => t.group === group && !t.hidden)
function tree() {
  const shownGroup = homeOpen ? null : (openSubject ?? current?.group)
  const filterText = ($('#sideFilter')?.value || '').trim().toLowerCase()
  $('#tree').innerHTML = subjects
    .map(([title, img], i) => {
      const items = visibleTools(i).filter(
        (t) => !filterText || (t.title + ' ' + t.description).toLowerCase().includes(filterText),
      )
      if (filterText && !items.length) return ''
      const expanded = filterText ? true : openGroups.has(i)
      return `<div class="group">
 <div class="group-row ${shownGroup === i ? 'selected' : ''} ${expanded ? 'expanded' : ''}">
  <button data-group="${i}">${icon(img, 19)}${title}<span class="count">${items.length}</span></button>
  <button data-toggle="${i}" aria-expanded="${expanded}" aria-label="Show ${title} tools in the sidebar">${icon('down', 15)}</button>
 </div>
 ${
   expanded
     ? '<div class="children">' +
       items
         .map(
           (t) =>
             `<button data-id="${t.id}" class="${!homeOpen && openSubject === null && current === t ? 'active' : ''}">${t.title}</button>`,
         )
         .join('') +
       '</div>'
     : ''
 }</div>`
    })
    .join('')
}
if ($('#sideFilter')) $('#sideFilter').oninput = tree
function revealActiveTable() {
  const sidebar = $('aside'),
    active = $('.children .active')
  if (!active) return
  const offset = active.getBoundingClientRect().top - sidebar.getBoundingClientRect().top
  const isVisible = offset > sidebar.clientHeight / 4 && offset < sidebar.clientHeight - active.offsetHeight
  if (!isVisible) sidebar.scrollTop += offset - sidebar.clientHeight / 2
}
function mark() {
  $('#save').style.display = current.id === 'local' ? 'none' : ''
  const on = saved.includes(current.id)
  $('#save').innerHTML = icon('bookmark', 19)
  $('#save').classList.toggle('on', on)
  $('#save').setAttribute('aria-label', on ? 'Remove from saved' : 'Save table')
  $('#save').title = $('#save').ariaLabel
}
function closeHome() {
  homeOpen = false
  document.body.classList.remove('home-page')
}
function showHome() {
  homeOpen = true
  openSubject = null
  openGroups = new Set()
  document.body.classList.add('home-page')
  document.body.classList.remove('subject-page', 'library')
  const totalTools = all.filter((t) => !t.hidden && t.id !== 'local').length
  $('#subject').innerHTML = icon('book', 15) + 'Chemical Engineering · Offline PWA'
  $('h1').textContent = 'ChemTables'
  $('#subtitle').textContent =
    totalTools +
    ' interactive tables, equations of state, correlations, inverse lookups and batch calculations across 8 core subjects.'
  $('#banner').style.setProperty('--subject-image', '')
  document.title = 'ChemTables · Chemical Engineering Reference'
  const quickHtml = `<div class="home-quick"><span>Quick start</span><div class="home-quick-list">${HOME_QUICK.filter((id) => tables[id] && !tables[id].hidden)
    .map((id) => `<button type="button" class="quick-pill" data-id="${id}">${tables[id].title}</button>`)
    .join('')}</div></div>`
  const cardsHtml = `<div class="home-grid">${subjects
    .slice(0, 8)
    .map(([title, img, , , drawing], i) => {
      const tools = visibleTools(i)
      const preview = tools
        .slice(0, 3)
        .map((t) => t.title)
        .join(' · ')
      const art = new URL(drawing || 'assets/vessel.svg', document.baseURI)
      return `<button type="button" class="home-card" data-group="${i}">
  <span class="home-art" style="--card-art: url(&quot;${art}&quot;)" aria-hidden="true"></span>
  <span class="home-card-body">
    <span class="home-card-head">${icon(img, 18)}<b>${title}</b><span class="home-count">${tools.length} tools</span></span>
    <small>${preview}</small>
  </span>
</button>`
    })
    .join('')}</div>`
  $('#subjectTools').innerHTML = quickHtml + cardsHtml
  tree()
  $('aside').scrollTop = 0
  window.scrollTo(0, 0)
}
function showSubject(group) {
  closeHome()
  const [title] = subjects[group],
    tools = visibleTools(group)
  openSubject = group
  openGroups = new Set([group])
  $('#subject').textContent = 'Subject'
  $('h1').textContent = title
  $('#subtitle').textContent = tools.length + (tools.length === 1 ? ' tool' : ' tools') + ' · Choose one to open it.'
  document.title = title + ' · ChemTables'
  $('#subjectTools').innerHTML = tools
    .map((t) => `<button data-id="${t.id}"><b>${t.title}</b><small>${t.description}</small></button>`)
    .join('')
  document.body.classList.add('subject-page')
  document.body.classList.remove('library')
  showSubjectDrawing(group)
  tree()
  $('aside').scrollTop = 0
  window.scrollTo(0, 0)
}
function closeSubject() {
  openSubject = null
  $('#subjectTools').innerHTML = ''
  document.body.classList.remove('subject-page')
}
const chunkPromises = new Map()
let selectToken = 0
function ensureGrid(id) {
  if (grids[id]) return Promise.resolve(true)
  const chunk = globalThis.gridManifest?.[id]?.chunk
  if (!chunk) return Promise.resolve(false)
  if (!chunkPromises.has(chunk)) {
    chunkPromises.set(
      chunk,
      new Promise((resolve, reject) => {
        const s = document.createElement('script')
        s.src = `data/chunks/${chunk}.js`
        s.onload = () => resolve(true)
        s.onerror = () => {
          chunkPromises.delete(chunk)
          reject(Error('Could not load data chunk: ' + chunk))
        }
        document.head.append(s)
      }),
    )
  }
  return chunkPromises.get(chunk)
}
function selectTable(id, values = null, byPressure = false, showTab = 'results') {
  const token = ++selectToken
  const targetKey = id + (isSat(id) && byPressure ? 'P' : '')
  if (!grids[targetKey]) {
    notify('Loading data...')
    return ensureGrid(targetKey)
      .then(() => {
        if (token === selectToken) selectTable(id, values, byPressure, showTab)
      })
      .catch((err) => notify(err.message))
  }
  closeHome()
  closeSubject()
  current = tables[id]
  key = targetKey
  grid = grids[key]
  $('#inverse').hidden = !!grid.categories
  $('[data-tab=chart]').hidden = !!grid.categories
  if (grid.categories && showTab === 'chart') showTab = 'results'
  inputs =
    values ||
    Object.fromEntries(
      Object.keys(grid.axes).map((k, i) => [
        k,
        key === id ? current.defaults[i] : id === 'steam' ? 101.325 : 500,
      ]),
    )
  tab = showTab
  property = grid.cols.includes(current.plot) ? current.plot : grid.cols[0]
  openGroups = new Set([current.group])
  tree()
  mark()
  revealActiveTable()
  const [subject, img, book, url] = subjects[current.group]
  $('#subject').innerHTML = icon(img, 17) + subject
  $('h1').textContent = current.title
  $('#subtitle').textContent = current.description
  document.title = current.title + ' · ChemTables'
  showSubjectDrawing(current.group)
  $('#notes').innerHTML =
    `<p>${icon('info', 15)}Data source · ${current.refs.map((s) => link(sources[s])).join(' + ')}${current.note ? ' — ' + current.note : ''}</p>Course reference · ${link([book, url])}`
  if (id === 'local')
    $('#notes').textContent =
      'Source · Pasted data in this tab only. Check units, continuity and phase limits before using interpolated values.'
  renderForm()
  calculate(false)
}
// Subjects without their own drawing keep the default one from the stylesheet.
function showSubjectDrawing(group) {
  const [, , , , drawing] = subjects[group]
  // A full address, because the stylesheet that uses it is in another folder.
  const image = drawing ? `url("${new URL(drawing, document.baseURI)}")` : ''
  $('#banner').style.setProperty('--subject-image', image)
}
function renderForm() {
  const sat = isSat(current.id)
  if (grid.categories) {
    const k = Object.keys(grid.axes)[0]
    $('#inputs').innerHTML =
      '<label>' +
      fields[k][0] +
      '<select class="picker" id="value0">' +
      opts(
        grid.categories.map((s, i) => [i, s]),
        inputs[k],
      ) +
      '</select></label>'
    $('#value0').onchange = () => calculate(false)
    return
  }
  $('#inputs').innerHTML =
    (sat
      ? `<label>Look up by<select id="by" class="picker">${opts(
          [
            ['T', 'Temperature'],
            ['P', 'Pressure'],
          ],
          Object.keys(grid.axes)[0],
        )}</select></label>`
      : '') +
    Object.keys(grid.axes)
      .map((k, i) => {
        const unit = unitName(k),
          group = chem.units.find((g) => Object.hasOwn(g, unit))
        return `<label for="value${i}">${fields[k][0]} (${fields[k][1]})<span class="field"><input autocomplete="off" inputmode="decimal" id="value${i}" value="${inputs[k]}">
  ${
    group
      ? `<select aria-label="${fields[k][0]} unit" id="unit${i}">${opts(
          Object.keys(group).map((u) => [u, u]),
          unit,
        )}</select>`
      : ''
  }</span><small id="range${i}"></small></label>`
      })
      .join('')
  if (sat) $('#by').onchange = (e) => selectTable(current.id, null, e.target.value === 'P', tab)
  Object.entries(grid.axes).forEach(([k, axis], i) => {
    const el = $('#value' + i),
      sel = $('#unit' + i),
      base = unitName(k)
    let prev = base
    function range() {
      const f = (n) => (sel ? fmt(chem.convert(n, base, sel.value), 11) : n)
      $('#range' + i).textContent =
        f(axis[0]) + ' – ' + f(axis.at(-1)) + ' ' + (sel?.value || '') + (k === 'P' ? ' absolute' : '')
    }
    range()
    if (sel)
      sel.onchange = () => {
        const n = parse(el.value)
        if (Number.isFinite(n)) el.value = chem.convert(n, prev, sel.value)
        prev = sel.value
        range()
        calculate(false)
      }
    el.oninput = () => {
      result = null
      $('#error').textContent = ''
      render()
    }
  })
}
function parse(str) {
  const v = str
    .trim()
    .replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 15)
    .replace('٫', '.')
    .replace('−', '-')
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v) ? Number(v) : NaN
}
function calculate(record) {
  $('#error').textContent = ''
  try {
    const args = {}
    Object.entries(grid.axes).forEach(([k, axis], i) => {
      const el = $('#value' + i),
        sel = $('#unit' + i)
      let x = parse(el.value)
      if (!Number.isFinite(x))
        throw Error('Enter a number for ' + fields[k][0].toLowerCase() + '. Use a decimal point.')
      if (sel) x = chem.convert(x, sel.value, unitName(k))
      const nearest = axis.find((v) => Math.abs(x - v) < 1e-12 * Math.max(1, Math.abs(v)))
      if (nearest !== undefined) x = nearest
      if (x < axis[0] || x > axis.at(-1))
        throw Error(
          fields[k][0] +
            ' must be within ' +
            $('#range' + i).textContent +
            '. Extrapolation is disabled.',
        )
      args[k] = x
    })
    result = chem.lookup(key, args)
    inputs = args
    pageIndex = Math.floor(result.points[0].i / 30)
    if (record && current.id !== 'local') {
      const item = { id: current.id, inputs, pressure: key !== current.id }
      const old = recent.findIndex((r) => JSON.stringify(r) === JSON.stringify(item))
      if (old !== -1) recent.splice(old, 1)
      recent.unshift(item)
      recent.splice(25)
      write('recent', recent)
    }
  } catch (e) {
    result = null
    $('#error').textContent = e.message
  }
  render()
}
function gridCoords(i) {
  const axes = Object.entries(grid.axes),
    [x, a] = axes[0]
  if (axes.length === 1) return { [x]: a[i] }
  const [y, b] = axes[1]
  return { [x]: a[Math.floor(i / b.length)], [y]: b[i % b.length] }
}
const phoneScreen = matchMedia('(max-width: 700px)')
function reference(indices, weights = false) {
  const inputCount = Object.keys(grid.axes).length
  const cols = Object.keys(grid.axes).concat(grid.cols)
  const digits = phoneScreen.matches ? 6 : 10
  const inputClass = (index) => (index < inputCount ? 'input-column' : '')
  return `<div class="wrap"><table class="grid"><thead><tr>${weights ? '<th>Weight</th>' : ''}${cols.map((k, index) => `<th class="${inputClass(index)}">${fields[k][0]}<small>${fields[k][1]} · ${fields[k][2]}</small></th>`).join('')}</tr></thead><tbody>${indices
    .map((i) => {
      const match = result?.points.find((p) => p.i === i)
      return `<tr data-row="${i}" tabindex="0" class="${match ? 'used' : ''}">${weights ? `<td>${fmt(match.weight * 100)}%</td>` : ''}${Object.values(
        gridCoords(i),
      )
        .concat(grid.rows[i])
        .map(
          (v, index) =>
            `<td class="num ${inputClass(index)}">${grid.categories && index === 0 ? grid.categories[v] : fmt(v, digits)}</td>`,
        )
        .join('')}</tr>`
    })
    .join('')}</tbody></table></div>`
}
function gridView() {
  const last = Math.ceil(grid.rows.length / 30) - 1
  const start = pageIndex * 30,
    end = Math.min(start + 30, grid.rows.length)
  return (
    `<div class="tools"><small>Rows ${start + 1}–${end} of ${grid.rows.length} · Select a row to look it up</small><div class="actions">
 ${[
   ['«', 0],
   ['‹', pageIndex - 1],
   ['›', pageIndex + 1],
   ['»', last],
 ]
   .map(
     ([v, n]) =>
       `<button class="icon" data-page="${n}" ${n < 0 || n > last || n === pageIndex ? 'disabled' : ''}>${v}</button>`,
   )
   .join('')}</div></div>` + reference(Array.from({ length: end - start }, (_, i) => start + i))
  )
}
const auxStore = {}
function supplement() {
  const v = result.values
  const builtIn = {
    lk: [
      'Acentric factor (ω)',
      0.2,
      (x) =>
        v.z1 === null
          ? 'Reference fluids differ in phase. No combined estimate.'
          : x < -0.4 || x > 1
            ? 'Use −0.4 to 1 for this estimate.'
            : 'Z = ' +
              fmt(v.z0 + x * v.z1) +
              '   ·   φ = ' +
              fmt(v.phi0 * v.phi1 ** x) +
              '\nHᴿ/RTc = ' +
              fmt(v.hr0 + x * v.hr1) +
              '   ·   Sᴿ/R = ' +
              fmt(v.sr0 + x * v.sr1),
    ],
    antoine: [
      'Temperature (K)',
      (v.tmin + v.tmax) / 2,
      (x) =>
        x < v.tmin || x > v.tmax
          ? 'Outside the listed temperature range.'
          : 'P = ' + fmt(10 ** (v.antA - v.antB / (x + v.antC)) / 1000) + ' kPa',
    ],
    poling: [
      'Temperature (K)',
      (v.tmin + v.tmax) / 2,
      (x) =>
        x < v.tmin || x > v.tmax
          ? 'Outside the listed temperature range.'
          : 'Cp = ' +
            fmt(8.314462618 * (v.a0 + x * (v.a1 + x * (v.a2 + x * (v.a3 + x * v.a4))))) +
            ' J/(mol·K)',
    ],
    units: [
      'Input value',
      1,
      (x) => quantity(Object.keys(inputs)[0], x) + ' → ' + fmt(v.factor * x + v.intercept),
    ],
  }
  const spec = builtIn[key] || globalThis.v3Supplements?.[key]
  if (!spec) return
  const cacheKey = key + ':' + (grid.categories ? Object.values(inputs)[0] : '')
  if (typeof spec === 'function') {
    const cfg = spec(v, inputs, fmt)
    if (!cfg) return
    const selectHtml = (cfg.selects || [])
      .map(
        (s, idx) =>
          `<label>${s.label}<select class="picker" id="auxSel${idx}">${opts(
            s.options,
            auxStore[cacheKey + ':s' + idx] ?? s.initial,
          )}</select></label>`,
      )
      .join('')
    const inputHtml =
      cfg.label !== undefined
        ? `<label>${cfg.label}<input id="auxValue" inputmode="decimal"></label>`
        : ''
    const hasSelects = (cfg.selects || []).length > 0
    const fieldsHtml = hasSelects ? `<div class="auxFields">${selectHtml}${inputHtml}</div>` : `${selectHtml}${inputHtml}`
    $('#output .subline').insertAdjacentHTML(
      'afterend',
      `<div id="aux" class="${hasSelects ? 'multi' : ''}">${fieldsHtml}<output id="auxOutput"></output><small>${cfg.note || 'Additional calculation · Copy and CSV include the main table only.'}</small></div>`,
    )
    const selEls = (cfg.selects || []).map((s, idx) => $('#auxSel' + idx))
    const el = $('#auxValue')
    if (el) el.value = auxStore[cacheKey] ?? fmt(cfg.initial, 10)
    const run = () => {
      const selVals = selEls.map((s, idx) => {
        auxStore[cacheKey + ':s' + idx] = s.value
        return s.value
      })
      const value = el ? parse(el.value) : 0
      if (el) auxStore[cacheKey] = el.value
      $('#auxOutput').textContent =
        el && !Number.isFinite(value) ? 'Enter a valid number.' : cfg.compute(value, ...selVals)
    }
    selEls.forEach((s) => (s.onchange = run))
    if (el) el.oninput = run
    run()
    return
  }
  const [label, initial, compute] = spec
  $('#output .subline').insertAdjacentHTML(
    'afterend',
    '<div id="aux"><label>' +
      label +
      '<input id="auxValue" inputmode="decimal"></label><output id="auxOutput"></output><small>Additional calculation · Copy and CSV include the main table only.</small></div>',
  )
  const el = $('#auxValue')
  el.value = auxStore[cacheKey] ?? fmt(initial, 10)
  el.oninput = () => {
    const value = parse(el.value)
    auxStore[cacheKey] = el.value
    $('#auxOutput').textContent = Number.isFinite(value) ? compute(value) : 'Enter a valid number.'
  }
  el.oninput()
}
function resultsView() {
  const explanation = result.direct
    ? current.note || current.description
    : result.points.length === 1
      ? 'This input matches a stored row. Displayed values are rounded.'
      : result.logAxes?.length
        ? 'Weights use logarithmic distance on ' +
          result.logAxes.map((k) => fields[k][0]).join(', ') +
          '.'
        : 'Each estimate is the weighted sum of the highlighted rows. Weights vary linearly with distance on each axis.'
  const sat = isSat(current.id),
    v = result.values,
    other = 'T' in v ? 'T' : 'P'
  const summary = (name, value) => `<div class="rowinfo">${name} <b>${value}</b></div>`
  return `<div class="subline">${sat ? summary('Saturation ' + fields[other][0].toLowerCase(), quantity(other, Number(fmt(v[other])))) + summary('Latent heat', quantity('hfg', Number(fmt(v.hfg)))) : summary('Inputs', coordsText(inputs))}
 <span class="badge">${icon(result.points.length === 1 ? 'check' : 'chart', 14)}${result.method}</span></div>
 <div class="wrap"><table class="${sat ? 'phase' : ''}"><thead><tr><th>Property</th><th class="sym">Symbol</th>
 ${sat ? '<th><i class="dot"></i><span>Saturated </span>liquid (f)</th><th><i class="dot blue"></i><span>Saturated </span>vapor (g)</th>' : '<th>Value</th>'}<th>Unit</th></tr></thead>
 <tbody>${(sat ? phases : grid.cols).map((k) => `<tr><td>${fields[k][0]}</td><td class="sym">${fields[k][1]}</td>${(sat ? [k + 'f', k + 'g'] : [k]).map((c) => `<td class="num">${fmt(v[c])}</td>`).join('')}<td>${fields[k][2]}</td></tr>`).join('')}</tbody></table></div>
 <details><summary>How this was calculated</summary><p>${coordsText(inputs)}. ${explanation}</p>${
   result.direct
     ? '<p>Calculated at your inputs. The data table samples the equation for reference. A dash means no valid result for this configuration.</p>'
     : reference(
         result.points.map((p) => p.i),
         true,
       )
 }</details>`
}
function render() {
  document
    .querySelectorAll('[data-tab]')
    .forEach((b) => b.classList.toggle('active', b.dataset.tab === tab))
  $('#copy').disabled = !result
  $('#export').disabled = !result && tab !== 'grid'
  $('#export').title = tab === 'grid' ? 'Download full data table' : 'Download results'
  const out = $('#output')
  if (tab === 'grid') out.innerHTML = gridView()
  else if (!result)
    out.innerHTML =
      '<div class="tools hint">Enter valid inputs and select Look up to refresh the results.</div>'
  else if (tab === 'results') {
    out.innerHTML = resultsView()
    supplement()
  } else drawChart()
}
$('#tabs').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) {
    tab = b.dataset.tab
    render()
  }
}
$('#output').onclick = (e) => {
  const b = e.target.closest('[data-page]'),
    row = e.target.closest('[data-row]')
  if (b) {
    pageIndex = Number(b.dataset.page)
    render()
  }
  if (row) selectTable(current.id, gridCoords(Number(row.dataset.row)), key !== current.id)
}
$('#output').onkeydown = (e) => {
  if (e.key === 'Enter' && e.target.matches('[data-row]')) e.target.click()
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  calculate(true)
}
$('#reset').onclick = () => selectTable(current.id, null, key !== current.id, tab)
$('#save').onclick = () => {
  const i = saved.indexOf(current.id)
  if (i === -1) saved.push(current.id)
  else saved.splice(i, 1)
  write('saved', saved)
  mark()
  notify(i < 0 ? 'Table saved' : 'Table removed from saved')
}
function go(id, args, pressure) {
  $('dialog').close()
  document.body.classList.remove('library')
  selectTable(id, args, pressure)
  window.scrollTo(0, 0)
}
$('#tree').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.id) return go(b.dataset.id)
  if (b.dataset.group) return showSubject(Number(b.dataset.group))
  const n = Number(b.dataset.toggle)
  if (openGroups.has(n)) openGroups.delete(n)
  else openGroups.add(n)
  tree()
}
$('#subjectTools').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.group !== undefined) return showSubject(Number(b.dataset.group))
  if (b.dataset.id) go(b.dataset.id)
}
$('.brand').onclick = (e) => {
  e.preventDefault()
  if (location.search) history.replaceState(null, '', location.pathname)
  showHome()
}
$('#menu').onclick = () => {
  document.body.classList.add('library')
  revealActiveTable()
}
$('#shade').onclick = $('#closemenu').onclick = () => document.body.classList.remove('library')
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark)
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon', 20)
  const meta = $('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#0b2430' : '#0d5354')
}
$('#theme').onclick = () => {
  const d = !document.documentElement.classList.contains('dark')
  theme(d)
  write('dark', d)
}
theme(read('dark', false))
const modal = $('dialog')
function show(title, html, wide = false) {
  document.body.classList.remove('library')
  modal.classList.toggle('wide', wide)
  $('#dialogTitle').textContent = title
  $('#content').innerHTML = html
  modal.showModal()
  modal.scrollTop = 0
}
$('#close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) modal.close()
  const b = e.target.closest('[data-open]')
  if (b) {
    const h = recent[b.dataset.index]
    go(b.dataset.open, h?.inputs, h?.pressure)
  }
}
const item = (t, i) =>
  `<button class="item" data-open="${t.id}" data-index="${i}"><span>${t.title}<small>${i === undefined ? subjects[t.group][0] : coordsText(recent[i].inputs)}</small></span>${icon('arrow', 15)}</button>`
$('#search').onclick = () => {
  show(
    'Search tables',
    '<input id="query" aria-label="Search" placeholder="Try viscosity, steam, enthalpy or Çengel"><div id="options"></div>',
  )
  const q = $('#query')
  function filter() {
    const norm = (s) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    const rows = all.filter((t) => {
      if (t.hidden) return false
      const hay = norm(
        [
          t.title,
          t.description,
          t.note,
          ...subjects[t.group],
          ...(grids[t.id]?.cols || globalThis.gridManifest?.[t.id]?.cols || []).flatMap((c) => fields[c] || []),
          ...(grids[t.id]?.categories || []),
          t.id === 'friction' ? 'roughness colebrook reynolds' : t.id === 'humid' ? 'humidity' : '',
        ].join(' '),
      )
      return norm(q.value)
        .trim()
        .split(/\s+/)
        .every((word) => hay.includes(word))
    })
    rows.sort(
      (a, b) =>
        Number(norm(b.title).includes(norm(q.value))) - Number(norm(a.title).includes(norm(q.value))),
    )
    $('#options').innerHTML =
      rows.map((t) => item(t)).join('') || '<p>No matching tables. Try another property.</p>'
  }
  q.oninput = filter
  q.onkeydown = (e) => {
    if (e.key === 'Enter') $('#options button')?.click()
  }
  q.focus()
  filter()
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.body.classList.remove('library')
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    $('#search').click()
  }
})
$('#saved').onclick = () =>
  show(
    'Saved tables',
    saved.map((id) => item(tables[id])).join('') ||
      '<p>Use the bookmark on a table to save it here.</p>',
  )
$('#history').onclick = () => {
  show(
    'Recent lookups',
    recent.length
      ? '<button id="clear">Clear history</button>' +
          recent.map((h, i) => item(tables[h.id], i)).join('')
      : '<p>Lookups you submit will appear here on this device.</p>',
  )
  if ($('#clear'))
    $('#clear').onclick = () => {
      recent.length = 0
      write('recent', recent)
      modal.close()
    }
}
$('#help').onclick = () =>
  show(
    'Using ChemTables',
    `<h3>1. Choose a table</h3><p>Browse a subject or press Ctrl K to search. Each table opens with an example. Pressure is absolute and 1 atm is 101.325 kPa.</p><h3>2. Enter your state</h3><p>Changing a unit converts the current input. Enter a value in the displayed range and select Look up. Results use the units in the table.</p><h3>3. Check the calculation</h3><p>Exact match means a stored point. Direct equation evaluates a model at your inputs. Other results use interpolation. Inverse lookup searches for a missing input with the other inputs held fixed. Expand the calculation for the rows and weights, or select a row in Data table. The chart follows the selected property.</p><h3>For coursework</h3><p>Confirm phase, reference state, model and rounding against your textbook. These grids do not cover every state and are not for equipment design or safety decisions.</p>`,
  )
$('#references').onclick = () =>
  show(
    'Sources & references',
    `<p>These ${builtinCount} built-in tables were generated from the models and correlations below. The course books guide topic selection. Values can differ from printed editions.</p><h3>Data and equations</h3>${Object.values(
      sources,
    )
      .map((s) => '<p>' + link(s) + '</p>')
      .join(
        '',
      )}<h3>Independent checks</h3><p>${link(['NISTIR 5078 · Steam tables', 'https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir5078.pdf'])}</p>${subjects
      .filter((s) => s[3] !== '#')
      .map(([s, , title, url]) => '<h3>' + s + '</h3><p>' + link([title, url]) + '</p>')
      .join('')}`,
  )
function exportText(full = false, sep = ',') {
  const cols = Object.keys(grid.axes).concat(grid.cols)
  const header = cols.map((k) => fields[k][0] + ' (' + fields[k][2] + ')')
  const rows = full
    ? grid.rows.map((r, i) => [...Object.values(gridCoords(i)), ...r])
    : [cols.map((k) => inputs[k] ?? result.values[k])]
  return [
    ['Table', 'Method', ...header],
    ...rows.map((r) => [current.title, full ? 'Grid' : result.method, ...r]),
  ]
    .map((row, idx) =>
      row
        .map((v, i) => {
          if (idx > 0 && i === 2 && grid.categories) v = grid.categories[v]
          const text = String(v ?? '')
          return text.includes(sep) || text.includes('"')
            ? '"' + text.replaceAll('"', '""') + '"'
            : text
        })
        .join(sep),
    )
    .join('\r\n')
}
$('#copy').onclick = async () => {
  const text = exportText(false, '\t')
  try {
    await navigator.clipboard.writeText(text)
    notify('Results copied')
  } catch {
    show('Copy results', '<textarea readonly style="width:100%" rows="6"></textarea>')
    $('textarea').value = text
    $('textarea').select()
  }
}
$('#export').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(['\ufeff', exportText(tab === 'grid')], { type: 'text/csv;charset=utf-8' }),
  )
  a.download = 'ChemTables-' + key + (tab === 'grid' ? '-grid' : '') + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
// Accept plain numeric rectangles only. Imported data never enters persistent storage.
const builtinCount = all.length
let lastPaste = '',
  lastDimensions = 1
function parseTable(text, dims) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((s) => s.trim())
  if (lines.length < 3 || lines.length > 10001) throw Error('Include a header and 2–10,000 rows.')
  const sep = lines[0].includes('\t') ? '\t' : ','
  const names = lines
    .shift()
    .split(sep)
    .map((c) => c.trim())
  if (names.length <= dims || names.length > 12 || new Set(names).size !== names.length)
    throw Error('Use distinct headers with at least one output and up to 12 columns.')
  const metadata = {},
    codes = names.map((c, i) => {
      const m = c.match(
        /^([\p{L}][\p{L}\p{N} ()_./·-]{0,34}?)(?:\s*\[([\p{L}\p{N} °%/·().^*-]{1,20})\])?$/u,
      )
      if (!m) throw Error('Start each column with a letter. Put optional units in brackets.')
      const code = 'local' + i
      metadata[code] = [m[1], String.fromCharCode(65 + i), m[2] || '–']
      return code
    })
  const rows = lines.map((l, i) => {
    const row = l.split(sep).map(parse)
    if (row.length !== names.length || row.some((n) => !Number.isFinite(n) || Math.abs(n) > 1e100))
      throw Error('Check the numeric values and column count in row ' + (i + 2) + '.')
    return row
  })
  const axes = {}
  let total = 1
  for (let i = 0; i < dims; i++) {
    const distinct = [...new Set(rows.map((r) => r[i]))].sort((a, b) => a - b)
    if (distinct.length < 2) throw Error('Each input column needs at least two distinct values.')
    axes[codes[i]] = distinct
    total *= distinct.length
  }
  rows.sort((a, b) => a[0] - b[0] || (dims === 2 ? a[1] - b[1] : 0))
  if (
    total !== rows.length ||
    rows.some((r, i) => i && r[0] === rows[i - 1][0] && (dims === 1 || r[1] === rows[i - 1][1]))
  )
    throw Error(
      'Provide exactly one row for every input combination. Missing or duplicate points are unsupported.',
    )
  return { metadata, grid: { axes, cols: codes.slice(dims), rows: rows.map((r) => r.slice(dims)) } }
}
$('#import').onclick = () => {
  show(
    'Use my own table',
    `<p>Paste a numeric table from a spreadsheet or CSV. Put inputs first and units in square brackets. For two inputs, include every pair exactly once.</p>
 <label>Input columns<select id="dimensions" class="picker"><option value="1">One · linear interpolation</option><option value="2">Two · bilinear interpolation</option></select></label>
 <textarea id="dataText" aria-label="Table data" rows="7" placeholder="Temperature [°C],Density [kg/m³]&#10;20,998.2&#10;30,995.7"></textarea>
 <small>Only in this tab. A new import replaces your previous table. Do not mix phases or interpolate across discontinuities.</small>
 <p role="alert" id="importError"></p><button id="loadData" class="primary">Open table</button>`,
  )
  $('#dimensions').value = lastDimensions
  $('#dataText').value = lastPaste
  $('#loadData').onclick = () => {
    try {
      const raw = $('#dataText').value,
        dims = Number($('#dimensions').value)
      const parsed = parseTable(raw, dims)
      lastPaste = raw
      lastDimensions = dims
      Object.assign(fields, parsed.metadata)
      grids.local = parsed.grid
      if (!tables.local) subjects.push(['My data', 'table', 'Local data', '#'])
      table(
        'local',
        subjects.length - 1,
        'My Table',
        'Explore your pasted data with linear or bilinear interpolation.',
        Object.values(grids.local.axes).map((a) => a[0]),
        grids.local.cols[0],
      )
      all[builtinCount] = tables.local
      go('local')
    } catch (e) {
      $('#importError').textContent = e.message
    }
  }
}
$('#batch').onclick = () => {
  const axes = Object.keys(grid.axes)
  const escHtml = (s) =>
    String(s ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  const sampleHeader = axes
    .map((k) => {
      const u = unitName(k)
      return u ? `${fields[k][1]} (${u})` : fields[k][0]
    })
    .join(',')
  const sampleRows = grid.categories
    ? grid.categories.slice(0, 3).map((c) => (c.includes(',') ? `"${c}"` : c))
    : [0, 0.5, 1].map((frac) =>
        axes
          .map((k) => {
            const xs = grid.axes[k]
            return xs[Math.min(xs.length - 1, Math.round(frac * (xs.length - 1)))]
          })
          .join(','),
      )
  const templateCsv = [sampleHeader, ...sampleRows].join('\r\n')
  show(
    'Batch lookup · ' + current.title,
    `<p>Upload a <b>.xlsx</b>, <b>.csv</b>, or <b>.tsv</b> file—or paste rows directly from Excel—to compute outputs across up to 10,000 rows offline.</p>
 <div class="batch-top">
   <input type="file" id="batchFile" accept=".csv,.tsv,.txt,.xlsx" aria-label="Upload CSV or Excel file">
   <button type="button" id="batchTemplate" class="batch-btn">Download template CSV</button>
 </div>
 <textarea id="batchText" rows="5" aria-label="Paste CSV or Excel rows"></textarea>
 <small id="batchSourceInfo"></small>
 <label class="batch-check"><input type="checkbox" id="batchHeader" checked> First row contains column headers</label>
 <div id="batchMap" class="batch-map"></div>
 <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
   <button type="button" id="batchRun" class="primary" style="margin:0">Run batch lookup</button>
   <span id="batchErr" role="alert" style="color:#c2410c;font-size:13px"></span>
 </div>
 <div id="batchSummary"></div>
 <div id="batchActions" class="batch-actions" hidden>
   <button type="button" id="batchXlsx" class="batch-btn">Download Excel (.xlsx)</button>
   <button type="button" id="batchCsv" class="batch-btn">Download CSV</button>
   <button type="button" id="batchCopy" class="batch-btn">Copy TSV</button>
 </div>
 <div id="batchPreview" class="batch-preview" hidden></div>`,
    true,
  )
  $('#batchText').placeholder = templateCsv
  let activeRows = null,
    lastBatch = null

  function guessColumn(headers, axisKey, fallbackIdx) {
    const kLow = axisKey.toLowerCase()
    const nameLow = fields[axisKey][0].toLowerCase()
    const symLow = fields[axisKey][1].toLowerCase()
    const idx = headers.findIndex((h) => {
      const s = String(h).trim().toLowerCase()
      const head = s.split(/[([]/)[0].trim()
      return head === kLow || head === symLow || head === nameLow || s.includes(nameLow)
    })
    return idx >= 0 ? idx : Math.min(fallbackIdx, Math.max(0, headers.length - 1))
  }

  // Prefer the unit written in the column header, then the unit selected in the main form.
  function columnUnit(header, axisKey, axisIndex) {
    const base = unitName(axisKey)
    return chem.unitFromHeader(header, base) ?? ($('#unit' + axisIndex)?.value || base)
  }

  function refreshMapping() {
    $('#batchErr').textContent = ''
    if (!activeRows || !activeRows.length) {
      $('#batchMap').innerHTML = ''
      return
    }
    const hasHeader = $('#batchHeader').checked
    const colCount = Math.max(...activeRows.map((r) => r.length))
    const headers = hasHeader
      ? Array.from({ length: colCount }, (_, i) => activeRows[0][i] || `Column ${i + 1}`)
      : Array.from({ length: colCount }, (_, i) => `Column ${i + 1}`)
    $('#batchMap').innerHTML = axes
      .map((k, i) => {
        const mapped = guessColumn(headers, k, i)
        const base = unitName(k)
        const uGroup = grid.categories ? null : chem.units.find((g) => Object.hasOwn(g, base))
        const curUnit = columnUnit(headers[mapped], k, i)
        return `<div>
          <label>${escHtml(fields[k][0])} column
            <select id="bcol-${k}" class="picker">${opts(
              headers.map((h, ci) => [ci, escHtml(`${h} (col ${ci + 1})`)]),
              mapped,
            )}</select>
          </label>
          ${
            uGroup
              ? `<label>${escHtml(fields[k][0])} unit
                  <select id="bunit-${k}" class="picker">${opts(
                    Object.keys(uGroup).map((u) => [u, u]),
                    curUnit,
                  )}</select>
                </label>`
              : ''
          }
        </div>`
      })
      .join('')
    axes.forEach((k, i) => {
      const unitSelect = $(`#bunit-${k}`)
      if (unitSelect)
        $(`#bcol-${k}`).onchange = (e) => {
          unitSelect.value = columnUnit(headers[e.target.value], k, i)
        }
    })
  }

  $('#batchTemplate').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff', templateCsv], { type: 'text/csv;charset=utf-8' }))
    a.download = `ChemTables-${key}-template.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  $('#batchText').oninput = () => {
    const raw = $('#batchText').value.trim()
    activeRows = raw ? chem.parseDelimited(raw).rows : null
    $('#batchSourceInfo').textContent = activeRows
      ? `Parsed ${activeRows.length} row(s) from pasted text.`
      : ''
    refreshMapping()
  }

  $('#batchFile').onchange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    $('#batchErr').textContent = ''
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const buf = await file.arrayBuffer()
        activeRows = (await chem.parseXlsx(buf)).rows
        $('#batchSourceInfo').textContent = `Loaded Excel workbook "${file.name}" (${activeRows.length} row(s)).`
        $('#batchText').value = activeRows
          .slice(0, 200)
          .map((r) => r.join('\t'))
          .join('\n')
      } else {
        const txt = await file.text()
        $('#batchText').value = txt
        activeRows = chem.parseDelimited(txt).rows
        $('#batchSourceInfo').textContent = `Loaded "${file.name}" (${activeRows.length} row(s)).`
      }
      refreshMapping()
    } catch (err) {
      activeRows = null
      $('#batchErr').textContent = err.message || 'Could not read file.'
      refreshMapping()
    }
  }

  $('#batchHeader').onchange = refreshMapping

  $('#batchRun').onclick = () => {
    $('#batchErr').textContent = ''
    if (!activeRows && $('#batchText').value.trim()) {
      activeRows = chem.parseDelimited($('#batchText').value).rows
      refreshMapping()
    }
    if (!activeRows || !activeRows.length) {
      $('#batchErr').textContent = 'Upload a file or paste rows first.'
      return
    }
    try {
      const hasHeader = $('#batchHeader').checked
      const colMap = {},
        unitMap = {},
        baseUnits = {}
      for (const k of axes) {
        colMap[k] = Number($(`#bcol-${k}`).value)
        const uEl = $(`#bunit-${k}`)
        if (uEl) {
          unitMap[k] = uEl.value
          baseUnits[k] = unitName(k)
        }
      }
      lastBatch = chem.runBatch(key, activeRows, { hasHeader, colMap, unitMap, baseUnits })
      const cls = lastBatch.errCount ? 'batch-summary has-err' : 'batch-summary'
      $('#batchSummary').innerHTML = `<div class="${cls}">Processed ${lastBatch.results.length} row(s): ${lastBatch.okCount} succeeded, ${lastBatch.errCount} failed.</div>`
      $('#batchActions').hidden = false
      const showCols = lastBatch.outCols.slice(0, 8)
      const headCells = [
        '#',
        ...lastBatch.headers.map(escHtml),
        'Status',
        ...showCols.map((c) => escHtml(`${fields[c][1]} (${fields[c][2]})`)),
      ]
      const bodyRows = lastBatch.results
        .slice(0, 50)
        .map(
          (r) => `<tr>
            <td class="num">${r.rowNum}</td>
            ${r.raw.map((v) => `<td>${escHtml(v)}</td>`).join('')}
            <td class="${r.status === 'OK' ? 'batch-ok' : 'batch-err'}">${escHtml(r.status)}</td>
            ${showCols.map((c) => `<td class="num">${escHtml(fmt(r.values[c]))}</td>`).join('')}
          </tr>`,
        )
        .join('')
      $('#batchPreview').innerHTML = `<table><thead><tr>${headCells.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${bodyRows}</tbody></table>`
      $('#batchPreview').hidden = false
    } catch (err) {
      $('#batchErr').textContent = err.message
    }
  }

  $('#batchCsv').onclick = () => {
    if (!lastBatch) return
    const csv = chem.batchToCsv(lastBatch, fields)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `ChemTables-${key}-batch.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  $('#batchXlsx').onclick = () => {
    if (!lastBatch) return
    const bytes = chem.batchToXlsx(current.title, lastBatch, fields)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
    )
    a.download = `ChemTables-${key}-batch.xlsx`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  $('#batchCopy').onclick = async () => {
    if (!lastBatch) return
    const tsv = chem.batchToCsv(lastBatch, fields, '\t')
    try {
      await navigator.clipboard.writeText(tsv)
      notify('Batch results copied')
    } catch {
      notify('Use Download CSV or Excel (.xlsx).')
    }
  }
}
if ($('#batchSide'))
  $('#batchSide').onclick = () => {
    if (!current) {
      notify('Choose a table first to run batch lookup.')
      $('#search').click()
      return
    }
    $('#batch').click()
  }
$('#inverse').onclick = () => {
  const axes = Object.keys(grid.axes)
  show(
    'Inverse lookup',
    `<p>Find a missing input in ${current.title}. Results are limited to this table’s domain.</p>
 <form id="solve">
 <label>Solve for<select id="unknown">${opts(
   axes.map((k) => [k, fields[k][0] + ' ' + unitName(k)]),
   axes[0],
 )}</select></label>
 <div id="held"></div>
 <label>Known property<select id="known">${opts(
   grid.cols.map((k) => [k, fields[k][0] + ' ' + unitName(k)]),
   property,
 )}</select></label>
 <label>Target value<input inputmode="decimal" id="target" required></label>
 <button class="primary">Find solutions</button></form>
 <div id="solutions" role="status"></div>
 <small>Searches for roots bracketed by adjacent samples. Tangencies and narrow features may be missed. Select a solution to verify the forward calculation.</small>`,
  )
  function held() {
    const b = axes.find((k) => k !== $('#unknown').value)
    $('#held').innerHTML = b
      ? `<label>${fields[b][0]} (${fields[b][2]})<input id="fixed" inputmode="decimal" value="${inputs[b]}"></label>`
      : ''
    $('#solutions').innerHTML = ''
  }
  $('#unknown').onchange = held
  held()
  $('#known').onchange = () => {
    $('#target').value = ''
  }
  $('#solve').oninput = () => ($('#solutions').innerHTML = '')
  $('#solve').onsubmit = (e) => {
    e.preventDefault()
    const a = $('#unknown').value,
      b = axes.find((k) => k !== a),
      f = $('#known').value
    const other = b ? { [b]: parse($('#fixed').value) } : {}
    const out = $('#solutions')
    try {
      if (
        b &&
        (!Number.isFinite(other[b]) || other[b] < grid.axes[b][0] || other[b] > grid.axes[b].at(-1))
      )
        throw Error('Fixed input outside range: ' + grid.axes[b][0] + ' to ' + grid.axes[b].at(-1))
      const roots = chem.inverse(key, a, f, parse($('#target').value), other)
      out.innerHTML = roots.length
        ? ''
        : '<p>No bracketed solution in this table. Check units, bounds and phase.</p>'
      for (const n of roots) {
        const button = document.createElement('button')
        button.className = 'item'
        button.textContent = fields[a][0] + ' = ' + quantity(a, n) + ' →'
        button.onclick = () => {
          modal.close()
          selectTable(current.id, { ...other, [a]: n }, key !== current.id)
        }
        out.append(button)
      }
    } catch (err) {
      out.textContent = err.message
    }
  }
}
if ($('#share'))
  $('#share').onclick = async () => {
    const params = new URLSearchParams({ t: current.id })
    if (key !== current.id) params.set('p', '1')
    for (const [k, v] of Object.entries(inputs)) params.set(k, fmt(v, 10))
    const url = location.href.split('?')[0] + '?' + params.toString()
    try {
      await navigator.clipboard.writeText(url)
      notify('Shareable link copied')
    } catch {
      show('Shareable link', '<textarea readonly style="width:100%" rows="3"></textarea>')
      $('textarea').value = url
      $('textarea').select()
    }
  }
if ($('#feedback'))
  $('#feedback').onclick = () => {
    const summary = current
      ? `Table: ${current.title} (${current.id})\nInputs: ${coordsText(inputs)}\nMethod: ${result?.method || 'N/A'}`
      : 'View: Home / Subject overview'
    show(
      'Feedback & Issue Report',
      `<p>Notice a calculation discrepancy, missing textbook table, or UI bug? Help improve ChemTables by sharing the details below.</p>
       <h3>Current lookup snapshot</h3>
       <textarea id="diagText" readonly style="width:100%;font:12px/1.5 monospace;padding:10px;border-radius:8px;border:1px solid var(--line);background:var(--light);color:var(--ink)" rows="3"></textarea>
       <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
         <button id="copyDiag" class="primary" style="margin:0;height:38px;font-size:13px;padding:0 18px">Copy snapshot</button>
       </div>
       <h3>Where to report</h3>
       <p>Open an issue on <a href="https://github.com/ramtin-mirabedini/ChemTables/issues/new/choose" target="_blank" rel="noopener">GitHub Issues</a> (attach this snapshot and your textbook edition/expected value), or leave a comment on the project post.</p>`,
    )
    $('#diagText').value = summary
    $('#copyDiag').onclick = async () => {
      try {
        await navigator.clipboard.writeText(summary)
        notify('Snapshot copied')
      } catch {
        $('#diagText').select()
      }
    }
  }
let deferredPrompt
// The header shows one of these on wide screens, the table library shows the other on phones.
const installButtons = [$('#installApp'), $('#installSide')]
function showInstall(isAvailable) {
  installButtons.forEach((button) => (button.hidden = !isAvailable))
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredPrompt = e
  showInstall(true)
})
installButtons.forEach((button) => {
  button.onclick = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    deferredPrompt = null
    showInstall(false)
  }
})
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('./service-worker.js').catch(() => {})
}
;(function startFromUrl() {
  const qs = new URLSearchParams(location.search)
  const id = qs.get('t')
  if (id && tables[id]) {
    const byP = qs.get('p') === '1'
    const targetKey = id + (isSat(id) && byP ? 'P' : '')
    const open = () => {
      const targetGrid = grids[targetKey]
      if (!targetGrid) {
        showHome()
        return
      }
      const parsed = {}
      let ok = true
      for (const k of Object.keys(targetGrid.axes)) {
        const val = parse(qs.get(k) || '')
        if (!Number.isFinite(val)) {
          ok = false
          break
        }
        parsed[k] = val
      }
      selectTable(id, ok ? parsed : null, byP)
    }
    if (grids[targetKey]) open()
    else ensureGrid(targetKey).then(open).catch(() => showHome())
    return
  }
  showHome()
})()
