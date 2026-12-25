// Reuse the compiled shadcn slots on native nodes. Never replace the element
// holding the game state, its focus, or the listeners of the host application.
const { slots, buttons, icons } = STUDIO_UI
const groups =
  "#modes,#walls,#scope,#views,#tabs,#filters nav,#picker #filters,#battlePrefs nav,#feedTabs,#catalogTools,.switches:not(.toggles),.prefRow nav,.pickSides"
const nav = "#studioHeader>nav,#studioTools,.notes nav,.rank header nav,#games,#channels"
const links =
  "#studioHeader a:not(#goHome),.notes nav a,.rank header nav a,#games a,#adminDashboard,a.accent,a.cardLaunch,#alternate nav a,dialog a[role=button]"
const targets =
  "button,select,textarea,input,table,thead,tbody,tr,th,td,.tag,article code," + links + "," + groups
const byTag = {
  TABLE: "table",
  THEAD: "table-header",
  TBODY: "table-body",
  TR: "table-row",
  TH: "table-head",
  TD: "table-cell",
  SELECT: "native-select",
  TEXTAREA: "textarea",
  INPUT: "input",
  CODE: "badge",
}
const primary =
  ".save,.cta,.accent,.cardLaunch,.primaryCloud,#go,#drive,#save,#keepBattle,#keepRace,#donePrefs,#doneTuning,#adminDashboard,#join0,#join1,#dailyReturn,#saveRace,#retryVideos,[type=submit]"
const ghost =
  "#settingsButton,#racer,#skip,#resultR,#back,#backR,#dismiss,#close,#bioClose,#dismissCommunity,.resultFeedback,#destinations footer button,.transport button:not([id^=keep],[id^=download],#saveR),.watch #actions button,.watch #steps button,.watch #pause"
const artwork =
  "#options button,.hero,.choose,.orb,.pick,#cards button,#dailyPicks button,.chart button,.iconChoices button,.lineup button,.creatorRow,.pollPair,.matchArt,.ballotRow,.tile,.team button,.lane button,.release button:not(.accent),.pickCard,#choices button"
function applySlot(node, slot, variant) {
  node.dataset.slot = slot
  if (variant) node.dataset.variant = variant
  const tokens = slot === "button" ? buttons[variant] : slots[slot]
  if (tokens) node.classList.add(...tokens.split(/\s+/))
}
function switchState(control) {
  const track = control.querySelector('[data-slot="switch"]')
  if (!track) return
  const state = control.getAttribute("aria-pressed") === "true" ? "checked" : "unchecked"
  track.dataset.state = track.firstElementChild.dataset.state = state
}
const switches = new MutationObserver((changes) => changes.forEach(({ target }) => switchState(target)))
function decorate(node) {
  if (node.dataset.slot) return
  if (node.matches(groups)) {
    node.dataset.slot = "toggle-group"
    if (node.tagName === "DIV" && node.hasAttribute("aria-label") && !node.hasAttribute("role"))
      node.setAttribute("role", "group")
    return
  }
  if (node.matches(".tag")) return applySlot(node, "badge")
  const slot = byTag[node.tagName]
  if (slot) {
    if (slot === "input" && ["range", "radio", "color", "checkbox", "file", "hidden"].includes(node.type)) {
      node.dataset.slot = node.type
      return
    }
    return applySlot(node, slot)
  }
  if (node.matches(artwork)) {
    // Fighter thumbnails, polls and plot points keep their native hit areas.
    // Preserve the art's layout and add the shared interaction states.
    applySlot(node, "button", "artwork")
    return
  }
  if (node.matches(".quick button,.toggles.switches button")) {
    applySlot(node, "button", "ghost")
    const track = document.createElement("span"),
      thumb = document.createElement("span")
    track.setAttribute("aria-hidden", "true")
    track.dataset.size = "sm"
    applySlot(track, "switch")
    applySlot(thumb, "switch-thumb")
    track.append(thumb)
    if (node.closest(".quick")) node.prepend(track)
    else node.append(track)
    switchState(node)
    switches.observe(node, { attributeFilter: ["aria-pressed"] })
    return
  }
  if (node.closest(groups) && !node.matches("#reset")) {
    applySlot(node, "toggle-group-item")
    return
  }
  const variant = node.matches(primary)
    ? "default"
    : node.matches("#remove,.delete,.remove")
      ? "destructive"
      : node.closest(nav) || node.matches(ghost)
        ? "ghost"
        : node.matches("#mix,#swap,#shuffleR,#swapR")
          ? "secondary"
          : "outline"
  applySlot(node, "button", variant)
  const id =
    node.id ||
    {
      Community: "openDiscover",
      "My account": "studioAccount",
      Settings: "settingsButton",
      "Community vote": "weeklyVote",
    }[node.getAttribute("aria-label")]
  const svg = node.querySelector(":scope>svg")
  if (svg && Object.hasOwn(icons, id)) svg.outerHTML = icons[id]
}
function connect(root) {
  if (root.nodeType !== 1) return
  if (root.matches(targets)) decorate(root)
  for (const el of root.querySelectorAll(targets)) decorate(el)
}
connect(document.body)
// Menus, results and the signed-in dashboard are built lazily. Text updates
// from the simulation are ignored. Never inspect or subscribe to canvas frames.
new MutationObserver((records) => {
  for (const { addedNodes } of records) for (const node of addedNodes) connect(node)
}).observe(document.body, { childList: true, subtree: true })
