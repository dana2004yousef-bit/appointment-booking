const SETTINGS = {
  start:"08:00", end:"15:00",
  breakStart:"11:00", breakEnd:"12:00",
  slotMinutes:20
};

const COURSES = [
  { id:1, code:"TEC 201", name:"تكنولوجيا إعادة تدوير", lecturers:[
    { name:"د. سامر النجار",   days:["الأحد 2027-01-03","الاثنين 2027-01-04"] },
    { name:"د. هبة الشريف",    days:["الثلاثاء 2027-01-05"] } ]},
  { id:2, code:"MOB 301", name:"برمجة تطبيقات هواتف ذكية", lecturers:[
    { name:"د. أحمد أبو زيد",  days:["الأحد 2027-01-03","الأربعاء 2027-01-06"] },
    { name:"د. رنا الخطيب",    days:["الخميس 2027-01-07"] } ]},
  { id:3, code:"JAV 101", name:"برمجة جافا 1", lecturers:[
    { name:"د. محمد العطار",   days:["الاثنين 2027-01-04"] },
    { name:"د. سارة الحداد",   days:["الثلاثاء 2027-01-05","الأربعاء 2027-01-06"] } ]},
  { id:4, code:"VIS 210", name:"برمجة مرئية", lecturers:[
    { name:"د. خالد المصري",   days:["الأحد 2027-01-03"] },
    { name:"د. نور الدين حسن", days:["الخميس 2027-01-07"] } ]},
  { id:5, code:"WEB 231", name:"برمجة مواقع إنترنت", lecturers:[
    { name:"أ. أسامة إنشاصي",  days:["الاثنين 2027-01-04","الثلاثاء 2027-01-05"] },
    { name:"د. ليلى عوض",      days:["الأربعاء 2027-01-06"] } ]},
  { id:6, code:"SEC 320", name:"أمن سيبراني", lecturers:[
    { name:"د. عمر الشوا",     days:["الأحد 2027-01-03"] },
    { name:"د. مريم القاضي",   days:["الخميس 2027-01-07"] } ]},
  { id:7, code:"MGT 240", name:"إدارة مراكز تكنولوجية", lecturers:[
    { name:"د. وليد سلامة",    days:["الثلاثاء 2027-01-05"] },
    { name:"د. دينا أبو شعبان",days:["الأربعاء 2027-01-06","الخميس 2027-01-07"] } ]}
];

let sel = { course:null, lecturer:null, day:null, from:null, to:null };

function loadBookings(){ return JSON.parse(localStorage.getItem("bookings") || "[]"); }
function saveBookings(list){ localStorage.setItem("bookings", JSON.stringify(list)); }

function goStep(step){
  document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
  document.getElementById("step-" + step).classList.add("active");
  const pillStep = step === "done" ? "slot" : step;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  document.getElementById("pill-" + pillStep).classList.add("active");
  window.scrollTo({ top:0, behavior:"smooth" });
}

// 1) المساقات
function renderCourses(){
  document.getElementById("courseList").innerHTML = COURSES.map(c =>
    `<div class="card">
       <span class="badge">${c.code}</span>
       <h3>${c.name}</h3>
       <small>${c.lecturers.map(l => l.name).join("، ")}</small>
       <button class="btn" onclick="pickCourse(${c.id})">اختيار المساق</button>
     </div>`).join("");
}
function pickCourse(id){
  sel.course = COURSES.find(c => c.id === id);
  sel.lecturer = sel.day = sel.from = null;
  document.getElementById("lecturerSub").textContent = "المساق: " + sel.course.name;
  renderLecturers(); goStep("lecturer");
}

// 2) المحاضرون
function renderLecturers(){
  document.getElementById("lecturerList").innerHTML =
    sel.course.lecturers.map((l,i) =>
      `<div class="card">
         <span class="badge">محاضر</span>
         <h3>${l.name}</h3>
         <small>عدد أيام المناقشة: ${l.days.length}</small>
         <button class="btn" onclick="pickLecturer(${i})">اختيار المحاضر</button>
       </div>`).join("");
}
function pickLecturer(i){
  sel.lecturer = sel.course.lecturers[i];
  sel.day = sel.from = null;
  document.getElementById("daySub").textContent =
    sel.course.name + "، " + sel.lecturer.name;
  renderDays(); goStep("day");
}

// 3) الأيام مع عدد الفترات المتاحة
function renderDays(){
  document.getElementById("dayList").innerHTML =
    sel.lecturer.days.map((d,i) => {
      const [weekday, date] = d.split(" ");
      return `<div class="card day-card" onclick="pickDay(${i})">
                <div class="date">${date}</div>
                <div>${weekday}</div>
                <div class="avail">${availableCount(d)} فترة متاحة</div>
              </div>`;
    }).join("");
}
function pickDay(i){
  sel.day = sel.lecturer.days[i];
  sel.from = sel.to = null;
  document.getElementById("slotSub").textContent =
    sel.course.name + "، " + sel.lecturer.name + "، " + sel.day;
  document.getElementById("placeholder").classList.remove("hidden");
  document.getElementById("bookingForm").classList.add("hidden");
  renderSlots(); goStep("slot");
}

// الوقت والفترات
function toMin(t){ const [h,m] = t.split(":").map(Number); return h*60 + m; }
function toTime(min){
  return String(Math.floor(min/60)).padStart(2,"0") + ":" +
         String(min%60).padStart(2,"0");
}
function generateSlots(){
  let slots = [];
  for(let t = toMin(SETTINGS.start);
      t + SETTINGS.slotMinutes <= toMin(SETTINGS.end);
      t += SETTINGS.slotMinutes){
    slots.push({
      from: toTime(t), to: toTime(t + SETTINGS.slotMinutes),
      isBreak: t >= toMin(SETTINGS.breakStart) && t < toMin(SETTINGS.breakEnd)
    });
  }
  return slots;
}
function isBooked(day, from){
  return loadBookings().some(b =>
    b.course === sel.course.name && b.lecturer === sel.lecturer.name &&
    b.day === day && b.from === from);
}
function availableCount(day){
  return generateSlots().filter(s => !s.isBreak && !isBooked(day, s.from)).length;
}

// 4) الفترات، والاستراحة شريط واحد بعرض الشبكة
function renderSlots(){
  let html = "", breakShown = false;
  generateSlots().forEach(s => {
    if(s.isBreak){
      if(!breakShown){
        html += `<div class="break-bar">استراحة من ${SETTINGS.breakStart} إلى ${SETTINGS.breakEnd}</div>`;
        breakShown = true;
      }
      return;
    }
    if(isBooked(sel.day, s.from)){
      html += `<div class="slot taken">${s.from} - ${s.to}<small>محجوز</small></div>`;
    } else {
      const cls = sel.from === s.from ? "slot selected" : "slot";
      const label = sel.from === s.from ? "مختار" : "متاح";
      html += `<div class="${cls}" onclick="pickSlot('${s.from}','${s.to}')">
                 ${s.from} - ${s.to}<small>${label}</small></div>`;
    }
  });
  document.getElementById("slotList").innerHTML = html;
}
function pickSlot(from, to){
  sel.from = from; sel.to = to;
  document.getElementById("chosenTime").textContent = from + " - " + to;
  document.getElementById("placeholder").classList.add("hidden");
  document.getElementById("bookingForm").classList.remove("hidden");
  renderSlots();
}

// 5) التحقق والحفظ
function setErr(id, msg){
  document.getElementById(id).textContent = msg;
  return !msg;
}
document.getElementById("bookingForm").addEventListener("submit", function(e){
  e.preventDefault();
  const name  = document.getElementById("fName").value.trim().replace(/\s+/g," ");
  const id    = document.getElementById("fId").value.trim();
  const email = document.getElementById("fEmail").value.trim();
  const title = document.getElementById("fTitle").value.trim();

  let ok = true;
  ok = setErr("eName",  /^[A-Za-z\u0600-\u06FF ]{3,100}$/.test(name)
        ? "" : "الاسم من 3 إلى 100 حرف، حروف ومسافات فقط") && ok;
  ok = setErr("eId",    /^[0-9]{8}$/.test(id)
        ? "" : "الرقم الجامعي 8 أرقام فقط") && ok;
  ok = setErr("eEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 100
        ? "" : "أدخل بريدًا إلكترونيًا صحيحًا") && ok;
  ok = setErr("eTitle", title.length >= 5 && title.length <= 100
        ? "" : "عنوان المشروع من 5 إلى 100 حرف") && ok;
  if(!ok) return;

  if(isBooked(sel.day, sel.from)){
    alert("⚠️ هذه الفترة حُجزت للتو، اختر فترة أخرى");
    sel.from = null; renderSlots(); return;
  }

  const bookings = loadBookings();
  bookings.push({ name, id, email, title,
    course: sel.course.name, lecturer: sel.lecturer.name,
    day: sel.day, from: sel.from, to: sel.to });
  saveBookings(bookings);

  document.getElementById("doneText").innerHTML =
    `تم حجز موعدك يا <b>${name}</b><br>
     ${sel.course.name} مع ${sel.lecturer.name}<br>
     ${sel.day} &nbsp; ${sel.from} - ${sel.to}<br>
     عنوان المشروع: ${title}`;
  goStep("done");
});

function restart(){
  sel = { course:null, lecturer:null, day:null, from:null, to:null };
  document.getElementById("bookingForm").reset();
  renderCourses(); goStep("course");
}

renderCourses();
goStep("course");