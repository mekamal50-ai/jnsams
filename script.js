/* JNS Academic Monitoring and Teacher Accountability System
   Plain JavaScript only. Data is saved in browser localStorage. */

const STORE_KEY = "jnsAcademicMonitoringDataV1";
const SESSION_KEY = "jnsAcademicCurrentUser";

const CLASSES = ["Playgroup", "Nursery", "LKG", "UKG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];
const SUBJECTS = ["English", "Nepali", "Math", "Science", "Social / Samajik", "Computer", "General Knowledge", "Moral / Life Skills"];
const DEMO_SUBJECTS = ["English", "Nepali", "Math", "Science", "Social / Samajik"];
const LEVELS = ["Excellent", "Good", "Average", "Needs Support", "New Student"];
const TEACHING_METHODS = ["Explanation", "Demonstration", "Practical Work", "Field Study", "Group Rotation", "Game-Based Learning", "Project-Based Learning", "Question Answer", "Storytelling", "Worksheet Practice", "Copy Work", "Peer Learning", "Mixed Method"];
const UNDERSTANDING = ["Understood", "Partially Understood", "Needs Support", "Absent"];
const HOMEWORK_STATUS = ["Completed", "Incomplete", "Not Given", "Absent"];
const COPY_STATUS = ["Neat and Complete", "Complete but Not Neat", "Incomplete", "Not Checked", "Absent"];
const PARTICIPATION = ["Active", "Normal", "Passive", "Distracted", "Absent"];
const ORAL_ANSWER = ["Excellent", "Good", "Average", "Weak", "Not Asked", "Absent"];
const READING_WRITING = ["Excellent", "Good", "Average", "Weak", "Absent"];
const SUPPORT_STATUS = ["Pending", "In Progress", "Improved", "Parent Meeting Needed", "Completed", "Still Weak"];
const ATTENDANCE_STATUS = ["Present", "Absent", "Late", "Leave"];
const CAS_AREAS = ["Class participation", "Practical activity", "Field study participation", "Homework", "Copy work", "Oral answer", "Reading skill", "Writing skill", "Group work", "Discipline", "Creativity", "Confidence", "Critical thinking", "Cleanliness", "Leadership"];
const OBSERVATION_AREAS = ["Classroom management", "English environment", "Student engagement", "Practical teaching", "Board work", "Copy checking", "Discipline", "Teacher movement", "Student response"];
const REPORT_TYPES = [
  ["activity", "Daily teacher activity report"],
  ["submission", "Teacher submission report"],
  ["missing", "Teacher missing submission report"],
  ["classProgress", "Class-wise progress report"],
  ["studentLearning", "Student-wise learning report"],
  ["weak", "Weak student report"],
  ["parent", "Parent follow-up report"],
  ["attendance", "Attendance report"],
  ["homework", "Homework report"],
  ["copy", "Copy checking report"],
  ["practical", "Practical work report"],
  ["field", "Field study report"],
  ["cas", "CAS report"],
  ["ali", "ALI report"],
  ["performance", "Teacher performance report"],
  ["observation", "Principal observation report"],
  ["monthly", "Monthly academic summary"]
];

const USERS = [
  { username: "principal", password: "1234", role: "Principal", displayName: "Principal" },
  { username: "admin", password: "1234", role: "Admin", displayName: "Admin" },
  { username: "teacher", password: "1234", role: "Teacher", displayName: "Sita Sharma", teacherCode: "T-001", teacherName: "Sita Sharma" }
];

let db = loadData();
let currentUser = loadSession();
let selectedStudentId = "";
let currentReport = { title: "", headers: [], rows: [] };

document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
  setupLogin();
  setupNavigation();
  setupForms();
  setupStaticControls();
  if (currentUser) showApp();
  else showLogin();
}

/* ---------- Date and Storage Helpers ---------- */

function today() {
  return localDateString(new Date());
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return localDateString(date);
}

function parseDateValue(dateString) {
  const parts = String(dateString || "").split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return new Date(0);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function isInDateRange(dateString, from, to) {
  if (!dateString) return false;
  if (from && dateString < from) return false;
  if (to && dateString > to) return false;
  return true;
}

function getWeekRange() {
  const start = parseDateValue(today());
  const day = start.getDay();
  const daysFromMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - daysFromMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: localDateString(start), end: localDateString(end) };
}

function getMonthRange() {
  const now = parseDateValue(today());
  return {
    start: localDateString(new Date(now.getFullYear(), now.getMonth(), 1)),
    end: localDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0))
  };
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadData() {
  const saved = localStorage.getItem(STORE_KEY);
  if (saved) {
    try {
      return normalizeData(JSON.parse(saved));
    } catch (error) {
      alert("Saved data could not be read. Fresh demo data will be loaded.");
    }
  }
  const demo = createDemoData();
  localStorage.setItem(STORE_KEY, JSON.stringify(demo));
  return demo;
}

function normalizeData(data) {
  const empty = createEmptyData();
  const merged = { ...empty, ...data };
  Object.keys(empty).forEach(key => {
    if (Array.isArray(empty[key]) && !Array.isArray(merged[key])) merged[key] = [];
    if (!Array.isArray(empty[key]) && typeof merged[key] !== "object") merged[key] = {};
  });
  return merged;
}

function createEmptyData() {
  return {
    teachers: [],
    students: [],
    chapters: [],
    lessonPlans: [],
    activities: [],
    parentFollowUps: [],
    attendance: [],
    homeworkCopy: [],
    practicals: [],
    cas: [],
    ali: [],
    observations: [],
    performanceNotes: [],
    supportUpdates: {}
  };
}

function saveData() {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function loadSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch (error) {
    return null;
  }
}

function saveSession(user) {
  currentUser = user;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

/* ---------- Demo Data ---------- */

function createDemoData() {
  const data = createEmptyData();
  data.teachers = [
    teacher("T-001", "Sita Sharma", "Class 5", "Science", "Subject Teacher"),
    teacher("T-002", "Ramesh Karki", "Class 4", "English", "Class Teacher"),
    teacher("T-003", "Anita Rai", "Class 8", "Math", "Subject Teacher"),
    teacher("T-004", "Bikash Limbu", "Class 3", "Nepali", "Class Teacher"),
    teacher("T-005", "Mina Adhikari", "Class 9", "Social / Samajik", "Subject Teacher")
  ];

  const demoClasses = ["Class 3", "Class 4", "Class 5", "Class 8", "Class 9"];
  const names = ["Aarav Nepal", "Prakriti Dahal", "Nischal Limbu", "Samiksha Rai", "Bishal Tamang", "Aayusha Karki", "Sagun Meche", "Ritika Giri", "Prabin Rajbanshi", "Sujata Thapa"];
  demoClasses.forEach((className, classIndex) => {
    names.forEach((name, index) => {
      const studentNumber = classIndex * 10 + index + 1;
      data.students.push({
        id: uid("student"),
        studentCode: `S-${String(studentNumber).padStart(3, "0")}`,
        name: `${name} ${classIndex + 1}`,
        roll: String(index + 1),
        className,
        section: "A",
        gender: index % 2 === 0 ? "Male" : "Female",
        dob: `201${classIndex}-0${(index % 8) + 1}-15`,
        parentName: `Parent ${studentNumber}`,
        parentPhone: `98${String(20000000 + studentNumber).slice(0, 8)}`,
        address: index % 2 === 0 ? "Itabhatta" : "Dhulabari",
        admissionStatus: index < 2 ? "New" : "Old",
        learningLevel: index === 2 || index === 7 ? "Needs Support" : index === 1 ? "Excellent" : "Good",
        readingLevel: index === 2 ? "Weak" : "Good",
        writingLevel: index === 7 ? "Weak" : "Good",
        mathLevel: index === 5 ? "Average" : "Good",
        disciplineLevel: index === 8 ? "Needs care" : "Good",
        attendanceRisk: index === 4 ? "Watch" : "Normal",
        notes: index === 2 ? "Needs extra reading support." : ""
      });
    });
  });

  demoClasses.forEach(className => {
    DEMO_SUBJECTS.forEach((subject, index) => {
      data.chapters.push({
        id: uid("chapter"),
        className,
        subject,
        chapterName: `${subject} Chapter ${index + 1}`,
        unit: `Unit ${index + 1}`,
        estimatedDays: 5 + index,
        outcomes: `Students can explain key ideas of ${subject} chapter ${index + 1}.`,
        practicalRequired: subject === "Science" ? "Yes" : "No",
        fieldRequired: subject === "Social / Samajik" ? "Yes" : "No",
        projectRequired: index % 2 === 0 ? "Yes" : "No",
        assessmentMethod: "Oral questions, copy work, class activity",
        status: index < 2 ? "Completed" : index === 2 ? "In Progress" : "Not Started"
      });
    });
  });

  data.teachers.forEach((teacherItem, index) => {
    const chapter = data.chapters.find(item => item.className === teacherItem.assignedClass && item.subject === teacherItem.subject);
    data.lessonPlans.push({
      id: uid("lesson"),
      date: dateDaysAgo(index),
      teacherName: teacherItem.name,
      className: teacherItem.assignedClass,
      subject: teacherItem.subject,
      chapter: chapter ? chapter.chapterName : "",
      topic: `Planned topic ${index + 1}`,
      period: String(index + 1),
      objectives: "Students will understand and practice the topic.",
      materials: "Whiteboard, textbook, FD copy",
      method: TEACHING_METHODS[index % TEACHING_METHODS.length],
      activity: "Group discussion and guided practice.",
      assessment: "Oral answer and classwork check.",
      homework: "Complete short practice task.",
      outcome: "Students can answer basic questions.",
      principalNote: ""
    });
  });

  data.teachers.forEach((teacherItem, teacherIndex) => {
    for (let day = 0; day < 4; day += 1) {
      const classStudents = data.students.filter(student => student.className === teacherItem.assignedClass);
      const chapter = data.chapters.find(item => item.className === teacherItem.assignedClass && item.subject === teacherItem.subject);
      data.activities.push({
        id: uid("activity"),
        date: dateDaysAgo(day + (teacherIndex === 4 ? 2 : 0)),
        teacherName: teacherItem.name,
        className: teacherItem.assignedClass,
        subject: teacherItem.subject,
        chapter: chapter ? chapter.chapterName : "",
        topic: `Completed topic ${day + 1}`,
        period: String((day % 4) + 1),
        lessonCompleted: day % 3 === 0 ? "Partially" : "Yes",
        boardWorkDone: "Yes",
        fdCopyDone: day % 2 === 0 ? "Yes" : "No",
        copyChecked: day % 3 === 0 ? "Partially" : "Yes",
        homeworkGiven: "Yes",
        homeworkChecked: day % 2 === 0 ? "Yes" : "Partially",
        practicalDone: teacherItem.subject === "Science" && day === 1 ? "Yes" : "No",
        fieldStudyDone: teacherItem.subject === "Social / Samajik" && day === 2 ? "Yes" : "No",
        groupRotationDone: day % 2 === 0 ? "Yes" : "No",
        worksheetUsed: day % 2 === 1 ? "Yes" : "No",
        projectGiven: day === 3 ? "Yes" : "No",
        materialsUsed: "Whiteboard, books, FD copy",
        classDiscipline: day === 2 ? "Needs care" : "Good",
        timeSpent: "45 minutes",
        wentWell: "Students participated in classwork.",
        problemsFaced: day === 0 ? "Few students needed repeated explanation." : "",
        nextPlan: "Revise and continue the chapter.",
        teacherReflection: "Need to monitor weak learners.",
        students: classStudents.map((student, studentIndex) => demoUnderstanding(student, studentIndex, day))
      });
    }
  });

  demoClasses.forEach((className, classIndex) => {
    for (let day = 0; day < 7; day += 1) {
      const classTeacher = data.teachers.find(item => item.assignedClass === className) || data.teachers[0];
      const classStudents = data.students.filter(student => student.className === className);
      data.attendance.push({
        id: uid("attendance"),
        date: dateDaysAgo(day),
        className,
        teacherName: classTeacher.name,
        students: classStudents.map((student, index) => ({
          studentId: student.id,
          studentName: student.name,
          status: index === 4 && day % 2 === 0 ? "Absent" : index === 8 && day % 3 === 0 ? "Late" : "Present"
        }))
      });
    }
  });

  data.teachers.forEach((teacherItem, index) => {
    data.homeworkCopy.push({
      id: uid("homework"),
      date: dateDaysAgo(index),
      teacherName: teacherItem.name,
      className: teacherItem.assignedClass,
      subject: teacherItem.subject,
      homeworkGiven: "Yes",
      homeworkChecked: index % 2 === 0 ? "Yes" : "Partially",
      completedCount: 7,
      incompleteCount: 3,
      incompleteStudents: data.students.filter(s => s.className === teacherItem.assignedClass).slice(2, 5).map(s => s.name).join(", "),
      copyChecked: index % 2 === 0 ? "Yes" : "Partially",
      copyNotCheckedCount: index % 2 === 0 ? 0 : 3,
      copyRemarks: "Most copies maintained well.",
      nextAction: "Check incomplete students tomorrow."
    });

    data.practicals.push({
      id: uid("practical"),
      date: dateDaysAgo(index + 1),
      teacherName: teacherItem.name,
      className: teacherItem.assignedClass,
      subject: teacherItem.subject,
      chapter: `${teacherItem.subject} Chapter 1`,
      type: index === 4 ? "Field Study" : index === 2 ? "Project" : "Practical",
      title: `${teacherItem.subject} activity`,
      materials: "Local materials and worksheets",
      location: index === 4 ? "School surroundings" : "Classroom",
      grouping: "Groups of five students",
      skills: "Observation, teamwork, speaking",
      evidence: "Teacher note and student copy",
      outcome: "Students connected lesson with real examples.",
      completed: index === 3 ? "Partial" : "Yes"
    });
  });

  data.students.slice(0, 25).forEach((student, index) => {
    DEMO_SUBJECTS.slice(0, 3).forEach(subject => {
      const base = 3 + (index % 3);
      const scores = {};
      CAS_AREAS.forEach((area, scoreIndex) => {
        scores[area] = Math.min(5, Math.max(1, base + (scoreIndex % 2)));
      });
      const casRecord = makeCasRecord({
        id: uid("cas"),
        date: dateDaysAgo(index % 6),
        className: student.className,
        studentId: student.id,
        studentName: student.name,
        subject,
        term: "First Term",
        scores
      });
      data.cas.push(casRecord);
    });
  });

  data.students.slice(0, 30).forEach((student, index) => {
    SUBJECTS.forEach((subject, subjectIndex) => {
      data.ali.push({
        id: uid("ali"),
        date: dateDaysAgo(index % 8),
        className: student.className,
        studentId: student.id,
        studentName: student.name,
        subject,
        level: String(Math.max(1, Math.min(5, 2 + ((index + subjectIndex) % 4)))),
        remarks: subjectIndex % 3 === 0 ? "Needs practice and follow-up." : "Progressing."
      });
    });
  });

  const weakStudent = data.students.find(student => student.learningLevel === "Needs Support");
  if (weakStudent) {
    data.parentFollowUps.push({
      id: uid("parent"),
      studentId: weakStudent.id,
      studentName: weakStudent.name,
      className: weakStudent.className,
      parentName: weakStudent.parentName,
      parentPhone: weakStudent.parentPhone,
      reason: "Needs support in reading and homework completion.",
      teacherName: "Sita Sharma",
      date: today(),
      type: "Phone Call",
      discussion: "Discussed daily reading practice.",
      response: "Parent agreed to support at home.",
      nextDate: dateDaysAgo(-7),
      status: "Pending"
    });
  }

  data.observations.push({
    id: uid("observation"),
    date: today(),
    teacherName: "Sita Sharma",
    className: "Class 5",
    subject: "Science",
    time: "10:30",
    scores: Object.fromEntries(OBSERVATION_AREAS.map(area => [area, 4])),
    remarks: "Good board work and student engagement.",
    action: "Use more questioning for weak students.",
    average: 4
  });

  data.performanceNotes.push({
    id: uid("pnote"),
    teacherName: "Sita Sharma",
    type: "Appreciation Note",
    date: today(),
    note: "Good use of practical materials in Science."
  });

  return data;
}

function teacher(code, name, assignedClass, subject, role) {
  return {
    id: uid("teacher"),
    teacherCode: code,
    name,
    phone: `98${Math.floor(10000000 + Math.random() * 89999999)}`,
    email: `${name.toLowerCase().replaceAll(" ", ".")}@jns.edu.np`,
    assignedClass,
    subject,
    role,
    joinDate: "2024-04-15",
    status: "Active",
    notes: ""
  };
}

function demoUnderstanding(student, studentIndex, day) {
  const weak = studentIndex === 2 || (studentIndex === 7 && day % 2 === 0);
  const absent = studentIndex === 4 && day % 2 === 0;
  const status = absent ? "Absent" : weak ? (day % 2 === 0 ? "Needs Support" : "Partially Understood") : "Understood";
  return {
    studentId: student.id,
    studentName: student.name,
    className: student.className,
    status,
    observation: weak ? "Needs repeated practice." : absent ? "Absent from class." : "Worked well.",
    problemArea: weak ? "Concept clarity and written response" : "",
    supportAction: weak ? "Give individual support and check copy." : "",
    homeworkStatus: absent ? "Absent" : weak ? "Incomplete" : "Completed",
    copyStatus: absent ? "Absent" : weak ? "Incomplete" : "Neat and Complete",
    participation: absent ? "Absent" : weak ? "Passive" : "Active",
    oralAnswer: absent ? "Absent" : weak ? "Weak" : "Good",
    readingWriting: absent ? "Absent" : weak ? "Weak" : "Good",
    disciplineNote: weak ? "Needs encouragement." : "",
    followUpStatus: weak ? "Pending" : "Completed",
    parentMeeting: weak && day === 0 ? "Yes" : "No",
    principalNote: ""
  };
}

/* ---------- Login, Navigation, and Setup ---------- */

function setupLogin() {
  document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const username = value("loginUsername");
    const password = value("loginPassword");
    const user = USERS.find(item => item.username === username && item.password === password);
    if (!user) {
      alert("Invalid username or password.");
      return;
    }
    saveSession({ ...user, password: "" });
    showApp();
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    currentUser = null;
    showLogin();
  });
}

function showLogin() {
  document.getElementById("loginPage").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
}

function showApp() {
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  document.getElementById("loggedInUser").textContent = `${currentUser.role}: ${currentUser.displayName}`;
  applyRoleAccess();
  setupStaticControls();
  showFirstAccessiblePage();
  renderAll();
}

function setupNavigation() {
  document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
  });
}

function applyRoleAccess() {
  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("hidden", !hasAccess(button.dataset.page));
  });
}

function hasAccess(pageId) {
  if (!currentUser) return false;
  if (pageId === "studentProfile") return true;
  const button = document.querySelector(`[data-page="${pageId}"]`);
  if (!button) return true;
  return button.dataset.roles.split(",").includes(currentUser.role);
}

function showFirstAccessiblePage() {
  const first = Array.from(document.querySelectorAll(".nav-btn")).find(button => !button.classList.contains("hidden"));
  if (first) showPage(first.dataset.page);
}

function showPage(pageId) {
  if (!hasAccess(pageId)) return;
  document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(button => button.classList.remove("active"));
  const page = document.getElementById(pageId);
  if (page) page.classList.add("active");
  const nav = document.querySelector(`[data-page="${pageId}"]`);
  if (nav) nav.classList.add("active");
  renderAll();
}

function setupStaticControls() {
  fillSelect("teacherClass", CLASSES);
  fillSelect("teacherSubject", SUBJECTS);
  fillSelect("teacherFilterClass", ["All Classes", ...CLASSES]);
  fillSelect("teacherFilterSubject", ["All Subjects", ...SUBJECTS]);
  fillSelect("studentClass", CLASSES);
  fillSelect("learningLevel", LEVELS);
  fillSelect("studentFilterClass", ["All Classes", ...CLASSES]);
  fillSelect("studentFilterLevel", ["All Levels", ...LEVELS]);
  fillSelect("chapterClass", CLASSES);
  fillSelect("chapterSubject", SUBJECTS);
  fillSelect("chapterFilterClass", ["All Classes", ...CLASSES]);
  fillSelect("chapterFilterSubject", ["All Subjects", ...SUBJECTS]);
  fillSelect("lessonClass", CLASSES);
  fillSelect("lessonSubject", SUBJECTS);
  fillSelect("lessonMethod", TEACHING_METHODS);
  fillSelect("activityClass", CLASSES);
  fillSelect("activitySubject", SUBJECTS);
  fillSelect("supportClassFilter", ["All Classes", ...CLASSES]);
  fillSelect("supportSubjectFilter", ["All Subjects", ...SUBJECTS]);
  fillSelect("supportStatusFilter", ["All Statuses", ...SUPPORT_STATUS]);
  fillSelect("attendanceClass", CLASSES);
  fillSelect("homeworkClass", CLASSES);
  fillSelect("homeworkSubject", SUBJECTS);
  fillSelect("practicalClass", CLASSES);
  fillSelect("practicalSubject", SUBJECTS);
  fillSelect("casClass", CLASSES);
  fillSelect("casSubject", SUBJECTS);
  fillSelect("aliClass", CLASSES);
  fillSelect("aliSubject", SUBJECTS);
  fillSelect("observationClass", CLASSES);
  fillSelect("observationSubject", SUBJECTS);
  fillSelect("reportType", REPORT_TYPES.map(item => item[1]));
  fillSelect("reportClass", ["All Classes", ...CLASSES]);
  fillSelect("reportSubject", ["All Subjects", ...SUBJECTS]);

  ["lessonDate", "activityDate", "followDate", "attendanceDate", "homeworkDate", "practicalDate", "casDate", "aliDate", "performanceNoteDate", "observationDate"].forEach(id => setValue(id, value(id) || today()));
  renderCasScoreInputs();
  renderObservationScoreInputs();
  refreshDynamicSelects();
}

function refreshDynamicSelects() {
  const teachers = teacherOptions();
  const allTeachers = ["All Teachers", ...db.teachers.map(teacherItem => teacherItem.name)];
  ["lessonTeacher", "activityTeacher", "parentTeacher", "attendanceTeacher", "homeworkTeacher", "practicalTeacher", "performanceTeacher", "observationTeacher"].forEach(id => fillSelect(id, teachers));
  fillSelect("supportTeacherFilter", allTeachers);
  fillSelect("reportTeacher", allTeachers);
  fillSelect("parentStudent", db.students.map(student => student.name));
  renderStudentSelect("casClass", "casStudent");
  renderStudentSelect("aliClass", "aliStudent");
  renderChapterSelects();
  if (currentUser && currentUser.role === "Teacher") {
    ["lessonTeacher", "activityTeacher", "attendanceTeacher", "homeworkTeacher", "practicalTeacher", "parentTeacher"].forEach(id => setValue(id, currentUser.teacherName));
  }
}

function teacherOptions() {
  if (currentUser && currentUser.role === "Teacher") return [currentUser.teacherName];
  return db.teachers.map(teacherItem => teacherItem.name);
}

function setupForms() {
  document.getElementById("teacherForm").addEventListener("submit", saveTeacher);
  document.getElementById("studentForm").addEventListener("submit", saveStudent);
  document.getElementById("chapterForm").addEventListener("submit", saveChapter);
  document.getElementById("lessonForm").addEventListener("submit", saveLessonPlan);
  document.getElementById("activityForm").addEventListener("submit", saveActivity);
  document.getElementById("parentForm").addEventListener("submit", saveParentFollowUp);
  document.getElementById("attendanceForm").addEventListener("submit", saveAttendance);
  document.getElementById("homeworkForm").addEventListener("submit", saveHomeworkCopy);
  document.getElementById("practicalForm").addEventListener("submit", savePractical);
  document.getElementById("casForm").addEventListener("submit", saveCas);
  document.getElementById("aliForm").addEventListener("submit", saveAli);
  document.getElementById("performanceNoteForm").addEventListener("submit", savePerformanceNote);
  document.getElementById("observationForm").addEventListener("submit", saveObservation);

  addClick("clearTeacherForm", clearTeacherForm);
  addClick("clearStudentForm", clearStudentForm);
  addClick("clearChapterForm", clearChapterForm);
  addClick("clearLessonForm", clearLessonForm);
  addClick("clearActivityForm", clearActivityForm);
  addClick("clearParentForm", clearParentForm);
  addClick("clearAttendanceForm", clearAttendanceForm);
  addClick("clearHomeworkForm", clearHomeworkForm);
  addClick("clearPracticalForm", clearPracticalForm);
  addClick("clearCasForm", clearCasForm);
  addClick("clearAliForm", clearAliForm);
  addClick("clearPerformanceNoteForm", clearPerformanceNoteForm);
  addClick("clearObservationForm", clearObservationForm);

  ["teacherSearch", "teacherFilterClass", "teacherFilterSubject"].forEach(id => addInput(id, renderTeachers));
  ["studentSearch", "studentFilterClass", "studentFilterLevel", "studentFilterGender", "studentFilterRisk"].forEach(id => addInput(id, renderStudents));
  ["chapterFilterClass", "chapterFilterSubject"].forEach(id => addInput(id, renderChapters));
  ["supportClassFilter", "supportSubjectFilter", "supportTeacherFilter", "supportStatusFilter"].forEach(id => addInput(id, renderSupport));
  ["alertTypeFilter"].forEach(id => addInput(id, renderAlertsPage));
  ["lessonClass", "lessonSubject", "activityClass", "activitySubject", "practicalClass", "practicalSubject"].forEach(id => addInput(id, renderChapterSelects));
  addInput("activityClass", renderUnderstandingList);
  addInput("attendanceClass", renderAttendanceRoster);
  addInput("casClass", () => renderStudentSelect("casClass", "casStudent"));
  addInput("aliClass", () => renderStudentSelect("aliClass", "aliStudent"));
  addInput("parentStudent", syncParentStudent);
  addInput("globalSearchBox", renderGlobalSearch);

  document.querySelectorAll("#reports input, #reports select").forEach(input => {
    input.addEventListener("input", renderReport);
    input.addEventListener("change", renderReport);
  });

  addClick("printTeachers", () => printTable("Teacher List", "teacherTable"));
  addClick("exportTeachers", exportTeachersCsv);
  addClick("printStudents", () => printTable("Student List", "studentTable"));
  addClick("exportStudents", exportStudentsCsv);
  addClick("importSampleStudents", importSampleStudents);
  addClick("printSupport", () => printTable("Weak Student / Support Needed List", "supportTable"));
  addClick("printStudentProfile", printStudentProfile);
  addClick("runReport", renderReport);
  addClick("printReport", printCurrentReport);
  addClick("exportReportCsv", exportCurrentReportCsv);
  addClick("exportJson", exportJsonBackup);
  addClick("loadDemoData", loadDemoData);
  addClick("resetData", resetAllData);
  document.getElementById("importJson").addEventListener("change", importJsonBackup);
}

function addClick(id, fn) {
  const element = document.getElementById(id);
  if (element) element.addEventListener("click", fn);
}

function addInput(id, fn) {
  const element = document.getElementById(id);
  if (!element) return;
  element.addEventListener("input", fn);
  element.addEventListener("change", fn);
}

function renderAll() {
  if (!currentUser) return;
  refreshDynamicSelects();
  renderPrincipalDashboard();
  renderDashboard();
  renderAlertsPage();
  renderTeachers();
  renderStudents();
  renderChapters();
  renderLessonPlans();
  renderUnderstandingList();
  renderActivities();
  renderSupport();
  renderParentFollowUps();
  renderAttendanceRoster();
  renderAttendance();
  renderHomeworkCopy();
  renderPracticals();
  updateCasTotals();
  renderCas();
  renderAli();
  renderTeacherPerformance();
  renderObservations();
  renderReport();
}

/* ---------- Dashboard and Alerts ---------- */

function renderPrincipalDashboard() {
  if (!document.getElementById("principalCards")) return;
  const currentDate = today();
  const todayActivities = db.activities.filter(activity => activity.date === currentDate);
  const todayStudents = todayActivities.flatMap(activity => activity.students || []);
  const submittedNames = unique(todayActivities.map(activity => activity.teacherName));
  const submittedTeachers = db.teachers.filter(teacherItem => submittedNames.includes(teacherItem.name));
  const missingTeachers = db.teachers.filter(teacherItem => teacherItem.status === "Active" && !submittedNames.includes(teacherItem.name));
  const week = getWeekRange();
  const weekPracticals = db.practicals.filter(item => isInDateRange(item.date, week.start, week.end) && item.completed !== "No");
  const weekPracticalCount = weekPracticals.filter(item => item.type !== "Field Study").length;
  const weekFieldCount = weekPracticals.filter(item => item.type === "Field Study").length;
  const pendingParents = getParentFollowUpItems().filter(item => !["Done", "Closed"].includes(item.status));
  const cards = [
    ["Total teachers", db.teachers.length],
    ["Total students", db.students.length],
    ["Total classes", unique(db.students.map(student => student.className)).length || CLASSES.length],
    ["Total subjects", getAllSubjects().length],
    ["Today's submissions", todayActivities.length],
    ["Teachers submitted today", submittedTeachers.length],
    ["Teachers not submitted today", missingTeachers.length],
    ["Understood today", todayStudents.filter(item => item.status === "Understood").length],
    ["Need support today", todayStudents.filter(item => ["Needs Support", "Partially Understood"].includes(item.status)).length],
    ["Absent today", todayStudents.filter(item => item.status === "Absent").length],
    ["Pending parent follow-ups", pendingParents.length],
    ["Pending copy checking", countPendingCopyChecking()],
    ["Pending homework checking", countPendingHomeworkChecking()],
    ["Field studies this week", weekFieldCount],
    ["Practical activities this week", weekPracticalCount]
  ];
  document.getElementById("principalDateLine").textContent = `Daily review for ${currentDate}. Teachers should submit daily records before final checking.`;
  document.getElementById("principalCards").innerHTML = cards.map(([label, count]) => summaryCard(label, count)).join("");
  document.getElementById("submittedTeachers").innerHTML = submittedTeachers.map(teacherItem => {
    const count = todayActivities.filter(activity => activity.teacherName === teacherItem.name).length;
    return `<li><strong>${escapeHtml(teacherItem.name)}</strong><span>${count} submission(s)</span></li>`;
  }).join("") || "<li>No teacher has submitted today yet.</li>";
  document.getElementById("missingTeachers").innerHTML = missingTeachers.map(teacherItem => `<li><strong>${escapeHtml(teacherItem.name)}</strong><span>${escapeHtml(teacherItem.assignedClass)} - ${escapeHtml(teacherItem.subject)}</span></li>`).join("") || "<li>All active teachers submitted today.</li>";

  const alerts = generateAlerts();
  document.getElementById("principalAlerts").innerHTML = alerts.slice(0, 6).map(alert => alertCard(alert)).join("") || `<div class="alert-card good">No urgent alerts.</div>`;
  document.getElementById("quickAlertList").innerHTML = alerts.slice(0, 8).map(alert => `<div class="summary-item"><span>${escapeHtml(alert.type)}</span><strong>${escapeHtml(alert.message)}</strong></div>`).join("") || `<div class="summary-item"><span>Status</span><strong>No alerts found.</strong></div>`;
  renderBars("principalClassBars", classUnderstandingBars());
  renderBars("principalSubjectBars", weakSubjectBars());
  renderBars("principalTeacherBars", teacherCompletionBars());
  renderBars("principalHomeworkBars", homeworkCompletionBars());
  renderBars("principalCasBars", casAverageBars());
  renderBars("principalAttendanceBars", attendanceTrendBars());
  renderDashboardParentRows();
  renderDashboardAbsentRows();
  renderPeriodSummary("weeklySummary", makePeriodSummary(week.start, week.end));
  const month = getMonthRange();
  renderPeriodSummary("monthlySummary", makePeriodSummary(month.start, month.end));
}

function renderDashboard() {
  const todayActivities = db.activities.filter(activity => activity.date === today());
  const todayStudents = todayActivities.flatMap(activity => activity.students || []);
  const cards = [
    ["Total teachers", db.teachers.length],
    ["Total students", db.students.length],
    ["Total activity records", visibleRecords(db.activities, "teacherName").length],
    ["Students understood today", todayStudents.filter(item => item.status === "Understood").length],
    ["Students needing support today", todayStudents.filter(item => ["Needs Support", "Partially Understood"].includes(item.status)).length],
    ["Absent students today", todayStudents.filter(item => item.status === "Absent").length],
    ["Lesson plans", visibleRecords(db.lessonPlans, "teacherName").length],
    ["CAS records", db.cas.length]
  ];
  document.getElementById("summaryCards").innerHTML = cards.map(([label, count]) => summaryCard(label, count)).join("");
  renderBars("classBars", classUnderstandingBars());
  renderBars("subjectBars", subjectProgressBars());
  const recent = visibleRecords(db.activities, "teacherName").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  document.getElementById("recentActivities").innerHTML = recent.map(activity => `<tr><td>${escapeHtml(activity.date)}</td><td>${escapeHtml(activity.teacherName)}</td><td>${escapeHtml(activity.className)}</td><td>${escapeHtml(activity.subject)}</td><td>${escapeHtml(activity.topic)}</td><td>${escapeHtml(activity.lessonCompleted)}</td></tr>`).join("") || emptyRow(6, "No activity records yet.");
}

function generateAlerts() {
  const alerts = [];
  const todayActivities = db.activities.filter(activity => activity.date === today());
  const submitted = unique(todayActivities.map(activity => activity.teacherName));
  db.teachers.filter(teacherItem => teacherItem.status === "Active" && !submitted.includes(teacherItem.name)).forEach(teacherItem => {
    alerts.push({ type: "Teacher Missing Submission", message: `${teacherItem.name} did not submit today.`, priority: "High", action: "Ask teacher to submit daily activity." });
  });
  getSupportItems().filter(item => !["Completed", "Improved"].includes(item.status)).slice(0, 12).forEach(item => {
    alerts.push({ type: "Student Needs Support", message: `${item.studentName} needs support in ${item.subject || "learning"}.`, priority: "High", action: item.supportAction || "Plan follow-up support." });
  });
  getParentFollowUpItems().filter(item => !["Done", "Closed"].includes(item.status)).forEach(item => {
    alerts.push({ type: "Parent Follow-up Pending", message: `${item.studentName} needs parent follow-up.`, priority: "High", action: "Call or meet parent." });
  });
  getAttendanceRiskRows().filter(item => item.risk !== "Normal").forEach(item => {
    alerts.push({ type: "Attendance Risk", message: `${item.studentName} is ${item.risk.toLowerCase()} for attendance.`, priority: item.risk === "Critical" ? "High" : "Medium", action: "Contact parent and monitor attendance." });
  });
  homeworkIncompleteNames().slice(0, 10).forEach(item => {
    alerts.push({ type: "Homework Incomplete", message: `${item.name} has incomplete homework.`, priority: "Medium", action: "Check homework follow-up." });
  });
  copyIncompleteNames().slice(0, 10).forEach(item => {
    alerts.push({ type: "Copy Incomplete", message: `${item.name} has incomplete or unchecked copy work.`, priority: "Medium", action: "Copy checking needed." });
  });
  classesWithNoPracticalThisWeek().forEach(className => {
    alerts.push({ type: "No Practical Activity", message: `${className} has no practical/project/field record this week.`, priority: "Low", action: "Plan activity where suitable." });
  });
  studentsMissingRecentCas().slice(0, 10).forEach(student => {
    alerts.push({ type: "CAS Not Updated", message: `${student.name} has no recent CAS record.`, priority: "Low", action: "Update CAS score." });
  });
  studentsMissingRecentAli().slice(0, 10).forEach(student => {
    alerts.push({ type: "ALI Not Updated", message: `${student.name} has no ALI update.`, priority: "Low", action: "Update ALI level." });
  });
  visibleRecords(db.activities, "teacherName").filter(item => item.fdCopyDone === "Yes" && item.copyChecked !== "Yes").forEach(item => {
    alerts.push({ type: "Copy Incomplete", message: `FD copy work not fully checked in ${item.className} ${item.subject}.`, priority: "Medium", action: "Complete copy checking." });
  });
  return alerts;
}

function renderAlertsPage() {
  const filter = value("alertTypeFilter") || "All Alerts";
  const alerts = generateAlerts().filter(alert => filter === "All Alerts" || alert.type === filter);
  document.getElementById("alertTable").innerHTML = alerts.map(alert => `<tr><td>${escapeHtml(alert.type)}</td><td>${escapeHtml(alert.message)}</td><td><span class="badge ${priorityClass(alert.priority)}">${escapeHtml(alert.priority)}</span></td><td>${escapeHtml(alert.action)}</td></tr>`).join("") || emptyRow(4, "No alerts found.");
}

function alertCard(alert) {
  return `<div class="alert-card ${priorityClass(alert.priority)}"><strong>${escapeHtml(alert.type)}</strong><span>${escapeHtml(alert.message)}</span><small>${escapeHtml(alert.action)}</small></div>`;
}

function priorityClass(priority) {
  if (priority === "High") return "danger";
  if (priority === "Medium") return "warn";
  return "good";
}

/* ---------- Teacher Management ---------- */

function saveTeacher(event) {
  event.preventDefault();
  const record = {
    id: value("teacherRecordId") || uid("teacher"),
    teacherCode: value("teacherCode"),
    name: value("teacherName"),
    phone: value("teacherPhone"),
    email: value("teacherEmail"),
    assignedClass: value("teacherClass"),
    subject: value("teacherSubject"),
    role: value("teacherRole"),
    joinDate: value("teacherJoinDate"),
    status: value("teacherStatus"),
    notes: value("teacherNotes")
  };
  upsert(db.teachers, record);
  saveData();
  clearTeacherForm();
  renderAll();
}

function renderTeachers() {
  const search = value("teacherSearch").toLowerCase();
  const classFilter = value("teacherFilterClass") || "All Classes";
  const subjectFilter = value("teacherFilterSubject") || "All Subjects";
  const teachers = db.teachers.filter(teacherItem => {
    const text = Object.values(teacherItem).join(" ").toLowerCase();
    return (!search || text.includes(search)) &&
      (classFilter === "All Classes" || teacherItem.assignedClass === classFilter) &&
      (subjectFilter === "All Subjects" || teacherItem.subject === subjectFilter);
  });
  document.getElementById("teacherTable").innerHTML = teachers.map(teacherItem => `
    <tr>
      <td>${escapeHtml(teacherItem.teacherCode)}</td><td>${escapeHtml(teacherItem.name)}</td><td>${escapeHtml(teacherItem.phone)}</td><td>${escapeHtml(teacherItem.email)}</td>
      <td>${escapeHtml(teacherItem.assignedClass)}</td><td>${escapeHtml(teacherItem.subject)}</td><td>${escapeHtml(teacherItem.role)}</td><td>${escapeHtml(teacherItem.status)}</td>
      <td><div class="row-actions"><button onclick="editTeacher('${teacherItem.id}')">Edit</button><button class="danger" onclick="deleteRecord('teachers','${teacherItem.id}')">Delete</button></div></td>
    </tr>
  `).join("") || emptyRow(9, "No teachers found.");
}

function editTeacher(id) {
  const item = db.teachers.find(record => record.id === id);
  if (!item) return;
  showPage("teachers");
  setValue("teacherRecordId", item.id);
  setValue("teacherCode", item.teacherCode);
  setValue("teacherName", item.name);
  setValue("teacherPhone", item.phone);
  setValue("teacherEmail", item.email);
  setValue("teacherClass", item.assignedClass);
  setValue("teacherSubject", item.subject);
  setValue("teacherRole", item.role);
  setValue("teacherJoinDate", item.joinDate);
  setValue("teacherStatus", item.status);
  setValue("teacherNotes", item.notes);
}

function clearTeacherForm() {
  document.getElementById("teacherForm").reset();
  setValue("teacherRecordId", "");
}

function exportTeachersCsv() {
  const rows = db.teachers.map(item => [item.teacherCode, item.name, item.phone, item.email, item.assignedClass, item.subject, item.role, item.joinDate, item.status, item.notes]);
  downloadCsv("jns-teachers.csv", ["Teacher ID", "Name", "Phone", "Email", "Class", "Subject", "Role", "Join Date", "Status", "Notes"], rows);
}

/* ---------- Student Management and Profile ---------- */

function saveStudent(event) {
  event.preventDefault();
  const record = {
    id: value("studentRecordId") || uid("student"),
    studentCode: value("studentCode"),
    name: value("studentName"),
    roll: value("studentRoll"),
    className: value("studentClass"),
    section: value("studentSection"),
    gender: value("studentGender"),
    dob: value("studentDob"),
    parentName: value("parentName"),
    parentPhone: value("parentPhone"),
    address: value("studentAddress"),
    admissionStatus: value("admissionStatus"),
    learningLevel: value("learningLevel"),
    readingLevel: value("readingLevel"),
    writingLevel: value("writingLevel"),
    mathLevel: value("mathLevel"),
    disciplineLevel: value("disciplineLevel"),
    attendanceRisk: value("attendanceRisk"),
    notes: value("studentNotes")
  };
  upsert(db.students, record);
  saveData();
  clearStudentForm();
  renderAll();
}

function filteredStudents() {
  const search = value("studentSearch").toLowerCase();
  const classFilter = value("studentFilterClass") || "All Classes";
  const levelFilter = value("studentFilterLevel") || "All Levels";
  const genderFilter = value("studentFilterGender") || "All Genders";
  const riskFilter = value("studentFilterRisk") || "All Risks";
  return db.students.filter(student => {
    const text = Object.values(student).join(" ").toLowerCase();
    return (!search || text.includes(search)) &&
      (classFilter === "All Classes" || student.className === classFilter) &&
      (levelFilter === "All Levels" || student.learningLevel === levelFilter) &&
      (genderFilter === "All Genders" || student.gender === genderFilter) &&
      (riskFilter === "All Risks" || student.attendanceRisk === riskFilter);
  });
}

function renderStudents() {
  document.getElementById("studentTable").innerHTML = filteredStudents().map(student => `
    <tr>
      <td>${escapeHtml(student.studentCode)}</td><td><button class="link-btn" onclick="openStudentProfile('${student.id}')">${escapeHtml(student.name)}</button></td>
      <td>${escapeHtml(student.className)} ${escapeHtml(student.section || "")}</td><td>${escapeHtml(student.roll)}</td><td>${escapeHtml(student.gender)}</td>
      <td>${escapeHtml(student.parentName)}</td><td>${escapeHtml(student.parentPhone)}</td><td>${escapeHtml(student.learningLevel)}</td><td>${escapeHtml(student.attendanceRisk)}</td>
      <td><div class="row-actions"><button onclick="editStudent('${student.id}')">Edit</button><button class="danger" onclick="deleteRecord('students','${student.id}')">Delete</button></div></td>
    </tr>
  `).join("") || emptyRow(10, "No students found.");
}

function editStudent(id) {
  const item = db.students.find(record => record.id === id);
  if (!item) return;
  showPage("students");
  setValue("studentRecordId", item.id);
  setValue("studentCode", item.studentCode);
  setValue("studentName", item.name);
  setValue("studentRoll", item.roll);
  setValue("studentClass", item.className);
  setValue("studentSection", item.section);
  setValue("studentGender", item.gender);
  setValue("studentDob", item.dob);
  setValue("parentName", item.parentName);
  setValue("parentPhone", item.parentPhone);
  setValue("studentAddress", item.address);
  setValue("admissionStatus", item.admissionStatus);
  setValue("learningLevel", item.learningLevel);
  setValue("readingLevel", item.readingLevel);
  setValue("writingLevel", item.writingLevel);
  setValue("mathLevel", item.mathLevel);
  setValue("disciplineLevel", item.disciplineLevel);
  setValue("attendanceRisk", item.attendanceRisk);
  setValue("studentNotes", item.notes);
}

function clearStudentForm() {
  document.getElementById("studentForm").reset();
  setValue("studentRecordId", "");
}

function exportStudentsCsv() {
  const rows = filteredStudents().map(item => [item.studentCode, item.name, item.roll, item.className, item.section, item.gender, item.dob, item.parentName, item.parentPhone, item.address, item.admissionStatus, item.learningLevel, item.readingLevel, item.writingLevel, item.mathLevel, item.disciplineLevel, item.attendanceRisk, item.notes]);
  downloadCsv("jns-students.csv", ["Student ID", "Name", "Roll", "Class", "Section", "Gender", "DOB", "Parent", "Parent Phone", "Address", "Admission", "Learning Level", "Reading", "Writing", "Math", "Discipline", "Attendance Risk", "Notes"], rows);
}

function importSampleStudents() {
  if (!confirm("Import sample students into current data?")) return;
  const demo = createDemoData();
  const existingCodes = db.students.map(student => student.studentCode);
  demo.students.slice(0, 20).forEach(student => {
    if (!existingCodes.includes(student.studentCode)) db.students.push(student);
  });
  saveData();
  renderAll();
}

function openStudentProfile(id) {
  selectedStudentId = id;
  renderStudentProfile();
  showPage("studentProfile");
}

function renderStudentProfile() {
  const student = db.students.find(item => item.id === selectedStudentId);
  if (!student) return;
  const attendance = db.attendance.flatMap(record => (record.students || []).filter(s => s.studentId === student.id).map(s => ({ date: record.date, className: record.className, status: s.status })));
  const understanding = db.activities.flatMap(activity => (activity.students || []).filter(s => s.studentId === student.id).map(s => ({ date: activity.date, subject: activity.subject, topic: activity.topic, status: s.status, observation: s.observation, teacher: activity.teacherName })));
  const support = getSupportItems().filter(item => item.studentId === student.id);
  const homework = db.homeworkCopy.filter(item => item.className === student.className && item.incompleteStudents.toLowerCase().includes(student.name.toLowerCase()));
  const cas = db.cas.filter(item => item.studentId === student.id);
  const ali = db.ali.filter(item => item.studentId === student.id);
  const parents = db.parentFollowUps.filter(item => item.studentId === student.id);
  const timeline = [
    ...attendance.map(item => ({ date: item.date, text: `Attendance: ${item.status}` })),
    ...understanding.map(item => ({ date: item.date, text: `${item.subject}: ${item.status}` })),
    ...cas.map(item => ({ date: item.date, text: `CAS ${item.subject}: ${item.percentage}% ${item.grade}` })),
    ...ali.map(item => ({ date: item.date, text: `ALI ${item.subject}: Level ${item.level}` })),
    ...parents.map(item => ({ date: item.date, text: `Parent follow-up: ${item.status}` }))
  ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20);

  document.getElementById("studentProfileContent").innerHTML = `
    <div class="profile-header">
      <div><h3>${escapeHtml(student.name)}</h3><p>${escapeHtml(student.studentCode)} | ${escapeHtml(student.className)} ${escapeHtml(student.section || "")} | Roll ${escapeHtml(student.roll)}</p></div>
      <span class="badge">${escapeHtml(student.learningLevel)}</span>
    </div>
    ${profileGrid([
      ["Gender", student.gender], ["DOB", student.dob], ["Parent", student.parentName], ["Parent Phone", student.parentPhone],
      ["Address", student.address], ["Admission", student.admissionStatus], ["Reading", student.readingLevel], ["Writing", student.writingLevel],
      ["Math", student.mathLevel], ["Discipline", student.disciplineLevel], ["Attendance Risk", student.attendanceRisk], ["Notes", student.notes]
    ])}
    ${miniTable("Attendance History", ["Date", "Status"], attendance.map(item => [item.date, item.status]))}
    ${miniTable("Understanding History", ["Date", "Subject", "Topic", "Status", "Teacher"], understanding.map(item => [item.date, item.subject, item.topic, item.status, item.teacher]))}
    ${miniTable("Subjects Needing Support", ["Date", "Subject", "Problem", "Status"], support.map(item => [item.date, item.subject, item.problemArea, item.status]))}
    ${miniTable("Homework Status", ["Date", "Subject", "Status", "Action"], homework.map(item => [item.date, item.subject, item.homeworkChecked, item.nextAction]))}
    ${miniTable("CAS Scores", ["Date", "Subject", "Term", "%", "Grade"], cas.map(item => [item.date, item.subject, item.term, item.percentage, item.grade]))}
    ${miniTable("ALI Levels", ["Date", "Subject", "Level", "Remarks"], ali.map(item => [item.date, item.subject, `Level ${item.level}`, item.remarks]))}
    ${miniTable("Parent Follow-ups", ["Date", "Reason", "Status", "Response"], parents.map(item => [item.date, item.reason, item.status, item.response]))}
    ${miniTable("Improvement Timeline", ["Date", "Event"], timeline.map(item => [item.date, item.text]))}
  `;
}

function printStudentProfile() {
  printHtml("Student Profile", document.getElementById("studentProfileContent").innerHTML);
}

/* ---------- Chapters ---------- */

function saveChapter(event) {
  event.preventDefault();
  const record = {
    id: value("chapterRecordId") || uid("chapter"),
    className: value("chapterClass"),
    subject: value("chapterSubject"),
    chapterName: value("chapterName"),
    unit: value("chapterUnit"),
    estimatedDays: value("estimatedDays"),
    outcomes: value("chapterOutcomes"),
    practicalRequired: value("chapterPractical"),
    fieldRequired: value("chapterField"),
    projectRequired: value("chapterProject"),
    assessmentMethod: value("chapterAssessment"),
    status: value("chapterStatus")
  };
  upsert(db.chapters, record);
  saveData();
  clearChapterForm();
  renderAll();
}

function renderChapters() {
  const classFilter = value("chapterFilterClass") || "All Classes";
  const subjectFilter = value("chapterFilterSubject") || "All Subjects";
  const rows = db.chapters.filter(item => (classFilter === "All Classes" || item.className === classFilter) && (subjectFilter === "All Subjects" || item.subject === subjectFilter));
  document.getElementById("chapterTable").innerHTML = rows.map(item => `
    <tr><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.chapterName)}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(item.estimatedDays)}</td><td>${escapeHtml(item.status)}</td><td>${requiredWorkText(item)}</td><td><div class="row-actions"><button onclick="editChapter('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('chapters','${item.id}')">Delete</button></div></td></tr>
  `).join("") || emptyRow(8, "No chapters found.");
  renderBars("chapterProgressBars", chapterProgressBars());
}

function editChapter(id) {
  const item = db.chapters.find(record => record.id === id);
  if (!item) return;
  showPage("chapters");
  setValue("chapterRecordId", item.id);
  setValue("chapterClass", item.className);
  setValue("chapterSubject", item.subject);
  setValue("chapterName", item.chapterName);
  setValue("chapterUnit", item.unit);
  setValue("estimatedDays", item.estimatedDays);
  setValue("chapterOutcomes", item.outcomes);
  setValue("chapterPractical", item.practicalRequired);
  setValue("chapterField", item.fieldRequired);
  setValue("chapterProject", item.projectRequired);
  setValue("chapterAssessment", item.assessmentMethod);
  setValue("chapterStatus", item.status);
}

function clearChapterForm() {
  document.getElementById("chapterForm").reset();
  setValue("chapterRecordId", "");
}

function requiredWorkText(item) {
  const list = [];
  if (item.practicalRequired === "Yes") list.push("Practical");
  if (item.fieldRequired === "Yes") list.push("Field Study");
  if (item.projectRequired === "Yes") list.push("Project");
  return escapeHtml(list.join(", ") || "None");
}

/* ---------- Lesson Plans ---------- */

function saveLessonPlan(event) {
  event.preventDefault();
  const record = {
    id: value("lessonRecordId") || uid("lesson"),
    date: value("lessonDate"),
    teacherName: value("lessonTeacher"),
    className: value("lessonClass"),
    subject: value("lessonSubject"),
    chapter: value("lessonChapter"),
    topic: value("lessonTopic"),
    period: value("lessonPeriod"),
    objectives: value("lessonObjectives"),
    materials: value("lessonMaterials"),
    method: value("lessonMethod"),
    activity: value("lessonActivity"),
    assessment: value("lessonAssessment"),
    homework: value("lessonHomework"),
    outcome: value("lessonOutcome"),
    principalNote: value("lessonPrincipalNote")
  };
  upsert(db.lessonPlans, record);
  saveData();
  clearLessonForm();
  renderAll();
}

function renderLessonPlans() {
  const rows = visibleRecords(db.lessonPlans, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("lessonTable").innerHTML = rows.map(item => `
    <tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.chapter)}</td><td>${escapeHtml(item.topic)}</td><td>${escapeHtml(item.period)}</td><td><div class="row-actions"><button onclick="editLesson('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('lessonPlans','${item.id}')">Delete</button></div></td></tr>
  `).join("") || emptyRow(8, "No lesson plans found.");
}

function editLesson(id) {
  const item = db.lessonPlans.find(record => record.id === id);
  if (!item) return;
  showPage("lessonPlans");
  setValue("lessonRecordId", item.id);
  setValue("lessonDate", item.date);
  setValue("lessonTeacher", item.teacherName);
  setValue("lessonClass", item.className);
  setValue("lessonSubject", item.subject);
  renderChapterSelects();
  setValue("lessonChapter", item.chapter);
  setValue("lessonTopic", item.topic);
  setValue("lessonPeriod", item.period);
  setValue("lessonObjectives", item.objectives);
  setValue("lessonMaterials", item.materials);
  setValue("lessonMethod", item.method);
  setValue("lessonActivity", item.activity);
  setValue("lessonAssessment", item.assessment);
  setValue("lessonHomework", item.homework);
  setValue("lessonOutcome", item.outcome);
  setValue("lessonPrincipalNote", item.principalNote);
}

function clearLessonForm() {
  document.getElementById("lessonForm").reset();
  setValue("lessonRecordId", "");
  setValue("lessonDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("lessonTeacher", currentUser.teacherName);
}

/* ---------- Daily Activity and Understanding ---------- */

function saveActivity(event) {
  event.preventDefault();
  const record = {
    id: value("activityRecordId") || uid("activity"),
    date: value("activityDate"),
    teacherName: value("activityTeacher"),
    className: value("activityClass"),
    subject: value("activitySubject"),
    chapter: value("activityChapter"),
    topic: value("activityTopic"),
    period: value("activityPeriod"),
    lessonCompleted: value("lessonCompleted"),
    boardWorkDone: value("boardWorkDone"),
    fdCopyDone: value("fdCopyDone"),
    copyChecked: value("copyChecked"),
    homeworkGiven: value("homeworkGiven"),
    homeworkChecked: value("homeworkChecked"),
    practicalDone: value("practicalDone"),
    fieldStudyDone: value("fieldStudyDone"),
    groupRotationDone: value("groupRotationDone"),
    worksheetUsed: value("worksheetUsed"),
    projectGiven: value("projectGiven"),
    materialsUsed: value("materialsUsed"),
    classDiscipline: value("classDiscipline"),
    timeSpent: value("timeSpent"),
    wentWell: value("wentWell"),
    problemsFaced: value("problemsFaced"),
    nextPlan: value("nextPlan"),
    teacherReflection: value("teacherReflection"),
    students: collectUnderstanding()
  };
  upsert(db.activities, record);
  saveData();
  clearActivityForm();
  renderAll();
  alert("Daily activity saved.");
}

function renderUnderstandingList(records = null) {
  const className = value("activityClass");
  const students = db.students.filter(student => student.className === className);
  const list = document.getElementById("understandingList");
  if (!list) return;
  if (!students.length) {
    list.innerHTML = `<p class="hint">No students found for ${escapeHtml(className)}.</p>`;
    return;
  }
  list.innerHTML = students.map(student => {
    const existing = records ? records.find(item => item.studentId === student.id) : null;
    return `
      <div class="student-card" data-student-id="${student.id}" data-student-name="${escapeHtml(student.name)}" data-class-name="${escapeHtml(student.className)}">
        <h4>${escapeHtml(student.roll)}. ${escapeHtml(student.name)}</h4>
        <div class="mini-grid">
          <label>Understanding${selectHtml("understandingStatus", UNDERSTANDING, existing ? existing.status : "Understood")}</label>
          <label>Homework status${selectHtml("homeworkStatus", HOMEWORK_STATUS, existing ? existing.homeworkStatus : "Not Given")}</label>
          <label>Copy work status${selectHtml("copyStatus", COPY_STATUS, existing ? existing.copyStatus : "Not Checked")}</label>
          <label>Participation${selectHtml("participation", PARTICIPATION, existing ? existing.participation : "Normal")}</label>
          <label>Oral answer${selectHtml("oralAnswer", ORAL_ANSWER, existing ? existing.oralAnswer : "Not Asked")}</label>
          <label>Reading/writing${selectHtml("readingWriting", READING_WRITING, existing ? existing.readingWriting : "Good")}</label>
          <label>Observation<input class="observation" value="${escapeHtml(existing ? existing.observation : "")}"></label>
          <label>Mistake/problem area<input class="problemArea" value="${escapeHtml(existing ? existing.problemArea : "")}"></label>
          <label>Support action needed<input class="supportAction" value="${escapeHtml(existing ? existing.supportAction : "")}"></label>
          <label>Discipline note<input class="disciplineNote" value="${escapeHtml(existing ? existing.disciplineNote : "")}"></label>
        </div>
      </div>
    `;
  }).join("");
}

function collectUnderstanding() {
  return Array.from(document.querySelectorAll("#understandingList .student-card")).map(card => {
    const status = card.querySelector(".understandingStatus").value;
    return {
      studentId: card.dataset.studentId,
      studentName: card.dataset.studentName,
      className: card.dataset.className,
      status,
      observation: card.querySelector(".observation").value.trim(),
      problemArea: card.querySelector(".problemArea").value.trim(),
      supportAction: card.querySelector(".supportAction").value.trim(),
      homeworkStatus: card.querySelector(".homeworkStatus").value,
      copyStatus: card.querySelector(".copyStatus").value,
      participation: card.querySelector(".participation").value,
      oralAnswer: card.querySelector(".oralAnswer").value,
      readingWriting: card.querySelector(".readingWriting").value,
      disciplineNote: card.querySelector(".disciplineNote").value.trim(),
      followUpStatus: status === "Understood" || status === "Absent" ? "Completed" : "Pending",
      parentMeeting: status === "Needs Support" ? "No" : "No",
      principalNote: ""
    };
  });
}

function renderActivities() {
  const rows = visibleRecords(db.activities, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("activityTable").innerHTML = rows.map(item => `
    <tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.chapter)}</td><td>${escapeHtml(item.topic)}</td><td>${escapeHtml(item.lessonCompleted)}</td><td><div class="row-actions"><button onclick="editActivity('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('activities','${item.id}')">Delete</button></div></td></tr>
  `).join("") || emptyRow(8, "No activity records found.");
}

function editActivity(id) {
  const item = db.activities.find(record => record.id === id);
  if (!item) return;
  showPage("activities");
  setValue("activityRecordId", item.id);
  setValue("activityDate", item.date);
  setValue("activityTeacher", item.teacherName);
  setValue("activityClass", item.className);
  setValue("activitySubject", item.subject);
  renderChapterSelects();
  setValue("activityChapter", item.chapter);
  setValue("activityTopic", item.topic);
  setValue("activityPeriod", item.period);
  setValue("lessonCompleted", item.lessonCompleted);
  setValue("boardWorkDone", item.boardWorkDone);
  setValue("fdCopyDone", item.fdCopyDone);
  setValue("copyChecked", item.copyChecked);
  setValue("homeworkGiven", item.homeworkGiven);
  setValue("homeworkChecked", item.homeworkChecked);
  setValue("practicalDone", item.practicalDone);
  setValue("fieldStudyDone", item.fieldStudyDone);
  setValue("groupRotationDone", item.groupRotationDone);
  setValue("worksheetUsed", item.worksheetUsed);
  setValue("projectGiven", item.projectGiven);
  setValue("materialsUsed", item.materialsUsed);
  setValue("classDiscipline", item.classDiscipline);
  setValue("timeSpent", item.timeSpent);
  setValue("wentWell", item.wentWell);
  setValue("problemsFaced", item.problemsFaced);
  setValue("nextPlan", item.nextPlan);
  setValue("teacherReflection", item.teacherReflection);
  renderUnderstandingList(item.students);
}

function clearActivityForm() {
  document.getElementById("activityForm").reset();
  setValue("activityRecordId", "");
  setValue("activityDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("activityTeacher", currentUser.teacherName);
  renderUnderstandingList();
}

/* ---------- Support Needed ---------- */

function getSupportItems() {
  const items = [];
  db.activities.forEach(activity => {
    (activity.students || []).forEach(student => {
      const reasons = [];
      if (["Needs Support", "Partially Understood"].includes(student.status)) reasons.push(student.status);
      if (student.homeworkStatus === "Incomplete") reasons.push("Homework incomplete");
      if (["Incomplete", "Not Checked"].includes(student.copyStatus)) reasons.push("Copy incomplete");
      if (student.oralAnswer === "Weak") reasons.push("Weak oral answer");
      if (student.readingWriting === "Weak") reasons.push("Weak reading/writing");
      reasons.forEach(reason => {
        const key = makeKey("activity", activity.id, student.studentId, reason);
        const update = db.supportUpdates[key] || {};
        items.push({
          key,
          studentId: student.studentId,
          studentName: student.studentName,
          className: student.className,
          subject: activity.subject,
          topic: activity.topic,
          teacherName: activity.teacherName,
          date: activity.date,
          problemArea: student.problemArea || reason,
          supportAction: student.supportAction,
          followUpDate: update.followUpDate || "",
          status: update.status || student.followUpStatus || "Pending",
          parentMeeting: update.parentMeeting || student.parentMeeting || "No",
          principalNote: update.principalNote || student.principalNote || ""
        });
      });
    });
  });
  getRepeatedAbsentStudents(3).forEach(row => {
    const key = makeKey("attendance", row.studentId, "repeatedAbsent");
    const update = db.supportUpdates[key] || {};
    items.push({
      key,
      studentId: row.studentId,
      studentName: row.studentName,
      className: row.className,
      subject: "Attendance",
      topic: "Repeated absence",
      teacherName: "",
      date: row.lastAbsent,
      problemArea: `Absent ${row.absentMonth} time(s) this month`,
      supportAction: "Parent contact required",
      followUpDate: update.followUpDate || "",
      status: update.status || "Pending",
      parentMeeting: update.parentMeeting || "Yes",
      principalNote: update.principalNote || ""
    });
  });
  return items;
}

function renderSupport() {
  const classFilter = value("supportClassFilter") || "All Classes";
  const subjectFilter = value("supportSubjectFilter") || "All Subjects";
  const teacherFilter = value("supportTeacherFilter") || "All Teachers";
  const statusFilter = value("supportStatusFilter") || "All Statuses";
  const rows = getSupportItems().filter(item => {
    return (classFilter === "All Classes" || item.className === classFilter) &&
      (subjectFilter === "All Subjects" || item.subject === subjectFilter) &&
      (teacherFilter === "All Teachers" || item.teacherName === teacherFilter) &&
      (statusFilter === "All Statuses" || item.status === statusFilter) &&
      (!(currentUser && currentUser.role === "Teacher") || item.teacherName === currentUser.teacherName || !item.teacherName);
  });
  document.getElementById("supportTable").innerHTML = rows.map(item => `
    <tr>
      <td><button class="link-btn" onclick="openStudentProfile('${item.studentId}')">${escapeHtml(item.studentName)}</button></td>
      <td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.topic)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.date)}</td>
      <td>${escapeHtml(item.problemArea)}</td><td>${escapeHtml(item.supportAction)}</td>
      <td><input value="${escapeHtml(item.followUpDate)}" type="date" onchange="updateSupportField('${item.key}','followUpDate',this.value)"></td>
      <td>${selectHtml("", SUPPORT_STATUS, item.status, `onchange="updateSupportField('${item.key}','status',this.value)"`)}</td>
      <td>${selectHtml("", ["No", "Yes"], item.parentMeeting, `onchange="updateSupportField('${item.key}','parentMeeting',this.value)"`)}</td>
      <td><input value="${escapeHtml(item.principalNote)}" onchange="updateSupportField('${item.key}','principalNote',this.value)" placeholder="Principal note"></td>
    </tr>
  `).join("") || emptyRow(12, "No support records found.");
}

function updateSupportField(key, field, newValue) {
  if (!db.supportUpdates[key]) db.supportUpdates[key] = {};
  db.supportUpdates[key][field] = newValue;
  saveData();
  renderPrincipalDashboard();
}

/* ---------- Parent Follow-up ---------- */

function saveParentFollowUp(event) {
  event.preventDefault();
  const student = db.students.find(item => item.name === value("parentStudent"));
  const record = {
    id: value("parentRecordId") || uid("parent"),
    studentId: student ? student.id : "",
    studentName: value("parentStudent"),
    className: value("parentClass"),
    parentName: value("parentFollowName"),
    parentPhone: value("parentFollowPhone"),
    reason: value("followReason"),
    teacherName: value("parentTeacher"),
    date: value("followDate"),
    type: value("followType"),
    discussion: value("discussionSummary"),
    response: value("parentResponse"),
    nextDate: value("nextFollowDate"),
    status: value("parentFollowStatus")
  };
  upsert(db.parentFollowUps, record);
  saveData();
  clearParentForm();
  renderAll();
}

function syncParentStudent() {
  const student = db.students.find(item => item.name === value("parentStudent"));
  if (!student) return;
  setValue("parentClass", student.className);
  setValue("parentFollowName", student.parentName);
  setValue("parentFollowPhone", student.parentPhone);
}

function renderParentFollowUps() {
  const rows = visibleRecords(db.parentFollowUps, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("parentTable").innerHTML = rows.map(item => `
    <tr>
      <td><button class="link-btn" onclick="openStudentProfile('${item.studentId}')">${escapeHtml(item.studentName)}</button></td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.parentName)}</td><td>${escapeHtml(item.parentPhone)}</td>
      <td>${escapeHtml(item.reason)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.type)}</td><td>${escapeHtml(item.status)}</td>
      <td><div class="row-actions"><a class="small-link" href="https://wa.me/977${digitsOnly(item.parentPhone)}" target="_blank">WhatsApp</a><a class="small-link" href="tel:${digitsOnly(item.parentPhone)}">Call</a><button onclick="printParentRecord('${item.id}')">Print</button><button onclick="editParentFollowUp('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('parentFollowUps','${item.id}')">Delete</button></div></td>
    </tr>
  `).join("") || emptyRow(10, "No parent follow-ups found.");
}

function editParentFollowUp(id) {
  const item = db.parentFollowUps.find(record => record.id === id);
  if (!item) return;
  showPage("parents");
  setValue("parentRecordId", item.id);
  setValue("parentStudent", item.studentName);
  setValue("parentClass", item.className);
  setValue("parentFollowName", item.parentName);
  setValue("parentFollowPhone", item.parentPhone);
  setValue("followReason", item.reason);
  setValue("parentTeacher", item.teacherName);
  setValue("followDate", item.date);
  setValue("followType", item.type);
  setValue("discussionSummary", item.discussion);
  setValue("parentResponse", item.response);
  setValue("nextFollowDate", item.nextDate);
  setValue("parentFollowStatus", item.status);
}

function clearParentForm() {
  document.getElementById("parentForm").reset();
  setValue("parentRecordId", "");
  setValue("followDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("parentTeacher", currentUser.teacherName);
  syncParentStudent();
}

function printParentRecord(id) {
  const item = db.parentFollowUps.find(record => record.id === id);
  if (!item) return;
  printHtml("Parent Follow-Up Record", profileGrid([
    ["Student", item.studentName], ["Class", item.className], ["Parent", item.parentName], ["Phone", item.parentPhone],
    ["Reason", item.reason], ["Teacher", item.teacherName], ["Date", item.date], ["Type", item.type],
    ["Discussion", item.discussion], ["Parent Response", item.response], ["Next Date", item.nextDate], ["Status", item.status]
  ]));
}

/* ---------- Attendance ---------- */

function saveAttendance(event) {
  event.preventDefault();
  const record = {
    id: value("attendanceRecordId") || uid("attendance"),
    date: value("attendanceDate"),
    className: value("attendanceClass"),
    teacherName: value("attendanceTeacher"),
    students: Array.from(document.querySelectorAll("#attendanceRoster .student-card")).map(card => ({
      studentId: card.dataset.studentId,
      studentName: card.dataset.studentName,
      status: card.querySelector("select").value
    }))
  };
  upsert(db.attendance, record);
  saveData();
  clearAttendanceForm();
  renderAll();
}

function renderAttendanceRoster(existing = null) {
  const className = value("attendanceClass");
  const students = db.students.filter(student => student.className === className);
  const roster = document.getElementById("attendanceRoster");
  if (!roster) return;
  roster.innerHTML = students.map(student => {
    const saved = existing ? existing.find(item => item.studentId === student.id) : null;
    return `<div class="student-card" data-student-id="${student.id}" data-student-name="${escapeHtml(student.name)}"><h4>${escapeHtml(student.roll)}. ${escapeHtml(student.name)}</h4><label>Status${selectHtml("", ATTENDANCE_STATUS, saved ? saved.status : "Present")}</label></div>`;
  }).join("") || `<p class="hint">No students in ${escapeHtml(className)}.</p>`;
}

function renderAttendance() {
  const rows = visibleRecords(db.attendance, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("attendanceTable").innerHTML = rows.map(item => {
    const counts = countBy(item.students || [], "status");
    return `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.teacherName)}</td><td>${counts.Present || 0}</td><td>${counts.Absent || 0}</td><td>${counts.Late || 0}</td><td>${counts.Leave || 0}</td><td><div class="row-actions"><button onclick="editAttendance('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('attendance','${item.id}')">Delete</button></div></td></tr>`;
  }).join("") || emptyRow(8, "No attendance records found.");
  renderAttendanceReport();
}

function editAttendance(id) {
  const item = db.attendance.find(record => record.id === id);
  if (!item) return;
  showPage("attendance");
  setValue("attendanceRecordId", item.id);
  setValue("attendanceDate", item.date);
  setValue("attendanceClass", item.className);
  setValue("attendanceTeacher", item.teacherName);
  renderAttendanceRoster(item.students);
}

function clearAttendanceForm() {
  document.getElementById("attendanceForm").reset();
  setValue("attendanceRecordId", "");
  setValue("attendanceDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("attendanceTeacher", currentUser.teacherName);
  renderAttendanceRoster();
}

function renderAttendanceReport() {
  const rows = getAttendanceRiskRows();
  const totalMarks = db.attendance.flatMap(item => item.students || []).length;
  const present = db.attendance.flatMap(item => item.students || []).filter(item => item.status === "Present").length;
  const percent = totalMarks ? Math.round((present / totalMarks) * 100) : 0;
  document.getElementById("attendanceReport").innerHTML = [
    ["Total attendance marks", totalMarks],
    ["Present marks", present],
    ["Attendance percentage", `${percent}%`],
    ["Absent today", absentTodayCount()],
    ["Repeated absent students", rows.filter(item => item.absent7 >= 3 || item.absentMonth >= 5).length],
    ["Repeated late students", rows.filter(item => item.lateCount >= 3).length]
  ].map(([label, value]) => summaryItem(label, value)).join("");
  document.getElementById("attendanceRiskTable").innerHTML = rows.filter(item => item.risk !== "Normal").map(item => `<tr><td>${escapeHtml(item.studentName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.risk)}</td><td>${item.absent7}</td><td>${item.absentMonth}</td><td>${item.lateCount}</td></tr>`).join("") || emptyRow(6, "No attendance risk found.");
}

/* ---------- Homework and Practical ---------- */

function saveHomeworkCopy(event) {
  event.preventDefault();
  const record = {
    id: value("homeworkRecordId") || uid("homework"),
    date: value("homeworkDate"),
    teacherName: value("homeworkTeacher"),
    className: value("homeworkClass"),
    subject: value("homeworkSubject"),
    homeworkGiven: value("homeworkGivenTracker"),
    homeworkChecked: value("homeworkCheckedTracker"),
    completedCount: Number(value("homeworkCompletedCount") || 0),
    incompleteCount: Number(value("homeworkIncompleteCount") || 0),
    incompleteStudents: value("incompleteStudentNames"),
    copyChecked: value("copyCheckedTracker"),
    copyNotCheckedCount: Number(value("copyNotCheckedCount") || 0),
    copyRemarks: value("copyQualityRemarks"),
    nextAction: value("homeworkNextAction")
  };
  upsert(db.homeworkCopy, record);
  saveData();
  clearHomeworkForm();
  renderAll();
}

function renderHomeworkCopy() {
  const rows = visibleRecords(db.homeworkCopy, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("homeworkTable").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.homeworkChecked)}</td><td>${escapeHtml(item.incompleteCount)}</td><td>${escapeHtml(item.copyChecked)}</td><td><div class="row-actions"><button onclick="editHomeworkCopy('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('homeworkCopy','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(8, "No homework/copy records found.");
  document.getElementById("homeworkPendingList").innerHTML = homeworkIncompleteNames().slice(0, 12).map(item => `<li><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.className)} - ${escapeHtml(item.subject)}</span></li>`).join("") || "<li>No pending homework students found.</li>";
  document.getElementById("copyPendingList").innerHTML = copyIncompleteNames().slice(0, 12).map(item => `<li><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.className)} - ${escapeHtml(item.subject)}</span></li>`).join("") || "<li>No copy incomplete students found.</li>";
}

function editHomeworkCopy(id) {
  const item = db.homeworkCopy.find(record => record.id === id);
  if (!item) return;
  showPage("homework");
  setValue("homeworkRecordId", item.id);
  setValue("homeworkDate", item.date);
  setValue("homeworkTeacher", item.teacherName);
  setValue("homeworkClass", item.className);
  setValue("homeworkSubject", item.subject);
  setValue("homeworkGivenTracker", item.homeworkGiven);
  setValue("homeworkCheckedTracker", item.homeworkChecked);
  setValue("homeworkCompletedCount", item.completedCount);
  setValue("homeworkIncompleteCount", item.incompleteCount);
  setValue("incompleteStudentNames", item.incompleteStudents);
  setValue("copyCheckedTracker", item.copyChecked);
  setValue("copyNotCheckedCount", item.copyNotCheckedCount);
  setValue("copyQualityRemarks", item.copyRemarks);
  setValue("homeworkNextAction", item.nextAction);
}

function clearHomeworkForm() {
  document.getElementById("homeworkForm").reset();
  setValue("homeworkRecordId", "");
  setValue("homeworkDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("homeworkTeacher", currentUser.teacherName);
}

function savePractical(event) {
  event.preventDefault();
  const record = {
    id: value("practicalRecordId") || uid("practical"),
    date: value("practicalDate"),
    teacherName: value("practicalTeacher"),
    className: value("practicalClass"),
    subject: value("practicalSubject"),
    chapter: value("practicalChapter"),
    type: value("practicalType"),
    title: value("activityTitle"),
    materials: value("practicalMaterials"),
    location: value("activityLocation"),
    grouping: value("studentGrouping"),
    skills: value("skillsDeveloped"),
    evidence: value("evidenceNote"),
    outcome: value("practicalOutcome"),
    completed: value("practicalCompleted")
  };
  upsert(db.practicals, record);
  saveData();
  clearPracticalForm();
  renderAll();
}

function renderPracticals() {
  const rows = visibleRecords(db.practicals, "teacherName").sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("practicalTable").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.type)}</td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.completed)}</td><td><div class="row-actions"><button onclick="editPractical('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('practicals','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(8, "No practical records found.");
  const week = getWeekRange();
  const weekly = db.practicals.filter(item => isInDateRange(item.date, week.start, week.end));
  document.getElementById("weeklyPracticalSummary").innerHTML = [
    ["Practical / project / experiment", weekly.filter(item => item.type !== "Field Study").length],
    ["Field studies", weekly.filter(item => item.type === "Field Study").length],
    ["Completed fully", weekly.filter(item => item.completed === "Yes").length],
    ["Partial or not completed", weekly.filter(item => item.completed !== "Yes").length]
  ].map(([label, val]) => summaryItem(label, val)).join("");
  document.getElementById("noPracticalClasses").innerHTML = classesWithNoPracticalThisWeek().map(className => `<li><strong>${escapeHtml(className)}</strong><span>No activity this week</span></li>`).join("") || "<li>All demo classes have practical or project records this week.</li>";
}

function editPractical(id) {
  const item = db.practicals.find(record => record.id === id);
  if (!item) return;
  showPage("practical");
  setValue("practicalRecordId", item.id);
  setValue("practicalDate", item.date);
  setValue("practicalTeacher", item.teacherName);
  setValue("practicalClass", item.className);
  setValue("practicalSubject", item.subject);
  renderChapterSelects();
  setValue("practicalChapter", item.chapter);
  setValue("practicalType", item.type);
  setValue("activityTitle", item.title);
  setValue("practicalMaterials", item.materials);
  setValue("activityLocation", item.location);
  setValue("studentGrouping", item.grouping);
  setValue("skillsDeveloped", item.skills);
  setValue("evidenceNote", item.evidence);
  setValue("practicalOutcome", item.outcome);
  setValue("practicalCompleted", item.completed);
}

function clearPracticalForm() {
  document.getElementById("practicalForm").reset();
  setValue("practicalRecordId", "");
  setValue("practicalDate", today());
  if (currentUser && currentUser.role === "Teacher") setValue("practicalTeacher", currentUser.teacherName);
}

/* ---------- CAS and ALI ---------- */

function renderCasScoreInputs() {
  const box = document.getElementById("casScores");
  if (!box) return;
  box.innerHTML = CAS_AREAS.map(area => `<label>${area}<select class="cas-score" data-area="${escapeHtml(area)}"><option>1</option><option>2</option><option>3</option><option selected>4</option><option>5</option></select></label>`).join("");
  document.querySelectorAll(".cas-score").forEach(select => select.addEventListener("change", updateCasTotals));
}

function saveCas(event) {
  event.preventDefault();
  const student = db.students.find(item => item.name === value("casStudent") && item.className === value("casClass"));
  const scores = {};
  document.querySelectorAll(".cas-score").forEach(select => {
    scores[select.dataset.area] = Number(select.value);
  });
  const record = makeCasRecord({
    id: value("casRecordId") || uid("cas"),
    date: value("casDate"),
    className: value("casClass"),
    studentId: student ? student.id : "",
    studentName: value("casStudent"),
    subject: value("casSubject"),
    term: value("casTerm"),
    scores
  });
  upsert(db.cas, record);
  saveData();
  clearCasForm();
  renderAll();
}

function makeCasRecord(base) {
  const total = Object.values(base.scores).reduce((sum, score) => sum + Number(score || 0), 0);
  const percentage = Math.round((total / (CAS_AREAS.length * 5)) * 100);
  const grade = casGrade(percentage);
  return { ...base, total, percentage, grade, remarks: casRemarks(percentage) };
}

function updateCasTotals() {
  const scores = Array.from(document.querySelectorAll(".cas-score")).map(select => Number(select.value));
  const total = scores.reduce((sum, score) => sum + score, 0);
  const percentage = Math.round((total / (CAS_AREAS.length * 5)) * 100);
  setValue("casTotal", total);
  setValue("casPercentage", `${percentage}%`);
  setValue("casGrade", casGrade(percentage));
  setValue("casRemarks", casRemarks(percentage));
}

function casGrade(percentage) {
  if (percentage >= 90) return "A+ Outstanding";
  if (percentage >= 80) return "A Excellent";
  if (percentage >= 70) return "B+ Very Good";
  if (percentage >= 60) return "B Good";
  if (percentage >= 50) return "C Satisfactory";
  return "Needs Support";
}

function casRemarks(percentage) {
  if (percentage >= 85) return "Strong progress";
  if (percentage >= 70) return "Good progress";
  if (percentage >= 55) return "Needs regular practice";
  if (percentage >= 40) return "Needs teacher support";
  if (percentage >= 30) return "Needs parent support";
  return "Needs special attention";
}

function renderCas() {
  const rows = db.cas.filter(item => !(currentUser && currentUser.role === "Teacher") || teacherClassList().includes(item.className)).sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("casTable").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.className)}</td><td><button class="link-btn" onclick="openStudentProfile('${item.studentId}')">${escapeHtml(item.studentName)}</button></td><td>${escapeHtml(item.subject)}</td><td>${escapeHtml(item.term)}</td><td>${item.percentage}%</td><td>${escapeHtml(item.grade)}</td><td>${escapeHtml(item.remarks)}</td><td><div class="row-actions"><button onclick="editCas('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('cas','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(9, "No CAS records found.");
}

function editCas(id) {
  const item = db.cas.find(record => record.id === id);
  if (!item) return;
  showPage("cas");
  setValue("casRecordId", item.id);
  setValue("casDate", item.date);
  setValue("casClass", item.className);
  renderStudentSelect("casClass", "casStudent");
  setValue("casStudent", item.studentName);
  setValue("casSubject", item.subject);
  setValue("casTerm", item.term);
  document.querySelectorAll(".cas-score").forEach(select => {
    select.value = item.scores[select.dataset.area] || 1;
  });
  updateCasTotals();
}

function clearCasForm() {
  document.getElementById("casForm").reset();
  setValue("casRecordId", "");
  setValue("casDate", today());
  renderStudentSelect("casClass", "casStudent");
  updateCasTotals();
}

function saveAli(event) {
  event.preventDefault();
  const student = db.students.find(item => item.name === value("aliStudent") && item.className === value("aliClass"));
  const record = {
    id: value("aliRecordId") || uid("ali"),
    date: value("aliDate"),
    className: value("aliClass"),
    studentId: student ? student.id : "",
    studentName: value("aliStudent"),
    subject: value("aliSubject"),
    level: value("aliLevel"),
    remarks: value("aliRemarks")
  };
  upsert(db.ali, record);
  saveData();
  clearAliForm();
  renderAll();
}

function renderAli() {
  const rows = db.ali.filter(item => !(currentUser && currentUser.role === "Teacher") || teacherClassList().includes(item.className)).sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("aliTable").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.className)}</td><td><button class="link-btn" onclick="openStudentProfile('${item.studentId}')">${escapeHtml(item.studentName)}</button></td><td>${escapeHtml(item.subject)}</td><td>Level ${escapeHtml(item.level)}</td><td>${escapeHtml(item.remarks)}</td><td><div class="row-actions"><button onclick="editAli('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('ali','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(7, "No ALI records found.");
  renderBars("aliSummaryBars", aliSummaryBars());
  document.getElementById("aliWeakList").innerHTML = rows.filter(item => Number(item.level) <= 2).slice(0, 12).map(item => `<li><strong>${escapeHtml(item.studentName)}</strong><span>${escapeHtml(item.subject)} - Level ${escapeHtml(item.level)}</span></li>`).join("") || "<li>No weak ALI records found.</li>";
}

function editAli(id) {
  const item = db.ali.find(record => record.id === id);
  if (!item) return;
  showPage("ali");
  setValue("aliRecordId", item.id);
  setValue("aliDate", item.date);
  setValue("aliClass", item.className);
  renderStudentSelect("aliClass", "aliStudent");
  setValue("aliStudent", item.studentName);
  setValue("aliSubject", item.subject);
  setValue("aliLevel", item.level);
  setValue("aliRemarks", item.remarks);
}

function clearAliForm() {
  document.getElementById("aliForm").reset();
  setValue("aliRecordId", "");
  setValue("aliDate", today());
  renderStudentSelect("aliClass", "aliStudent");
}

/* ---------- Performance and Observations ---------- */

function renderTeacherPerformance() {
  const rows = db.teachers.map(teacherItem => teacherPerformance(teacherItem));
  document.getElementById("performanceTable").innerHTML = rows.map(row => `<tr><td>${escapeHtml(row.teacher.name)}</td><td>${row.score}</td><td><span class="badge ${performanceClass(row.status)}">${escapeHtml(row.status)}</span></td><td>${row.daily}</td><td>${row.plan}</td><td>${row.understanding}</td><td>${row.homework}</td><td>${row.copy}</td><td>${row.practical}</td><td>${row.field}</td><td>${row.followup}</td><td>${row.notes}</td></tr>`).join("") || emptyRow(12, "No teachers found.");
  document.getElementById("performanceNoteTable").innerHTML = db.performanceNotes.sort((a, b) => b.date.localeCompare(a.date)).map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.type)}</td><td>${escapeHtml(item.note)}</td><td><div class="row-actions"><button onclick="editPerformanceNote('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('performanceNotes','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(5, "No principal notes found.");
}

function teacherPerformance(teacherItem) {
  const month = getMonthRange();
  const activities = db.activities.filter(item => item.teacherName === teacherItem.name && isInDateRange(item.date, month.start, month.end));
  const plans = db.lessonPlans.filter(item => item.teacherName === teacherItem.name && isInDateRange(item.date, month.start, month.end));
  const homework = db.homeworkCopy.filter(item => item.teacherName === teacherItem.name && item.homeworkChecked === "Yes").length;
  const copy = db.homeworkCopy.filter(item => item.teacherName === teacherItem.name && item.copyChecked === "Yes").length + activities.filter(item => item.copyChecked === "Yes").length;
  const practical = db.practicals.filter(item => item.teacherName === teacherItem.name && item.type !== "Field Study" && item.completed === "Yes").length;
  const field = db.practicals.filter(item => item.teacherName === teacherItem.name && item.type === "Field Study" && item.completed === "Yes").length;
  const parentDone = db.parentFollowUps.filter(item => item.teacherName === teacherItem.name && ["Done", "Closed"].includes(item.status)).length;
  const supportDone = getSupportItems().filter(item => item.teacherName === teacherItem.name && ["Completed", "Improved"].includes(item.status)).length;
  const daily = Math.min(20, activities.length * 4);
  const plan = Math.min(10, plans.length * 2);
  const understanding = activities.some(item => (item.students || []).length) ? 10 : 0;
  const homeworkScore = Math.min(10, homework * 2);
  const copyScore = Math.min(10, copy * 1);
  const practicalScore = Math.min(10, practical * 5);
  const fieldScore = Math.min(5, field * 5);
  const followup = Math.min(15, (parentDone + supportDone) * 3);
  const reports = activities.length ? 10 : 0;
  const score = Math.min(100, daily + plan + understanding + homeworkScore + copyScore + practicalScore + fieldScore + followup + reports);
  return {
    teacher: teacherItem,
    score,
    status: score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Needs Improvement" : "Warning",
    daily, plan, understanding, homework: homeworkScore, copy: copyScore, practical: practicalScore, field: fieldScore, followup, notes: db.performanceNotes.filter(item => item.teacherName === teacherItem.name).length
  };
}

function performanceClass(status) {
  if (status === "Excellent") return "good";
  if (status === "Good") return "";
  if (status === "Needs Improvement") return "warn";
  return "danger";
}

function savePerformanceNote(event) {
  event.preventDefault();
  const record = {
    id: value("performanceNoteId") || uid("pnote"),
    teacherName: value("performanceTeacher"),
    type: value("performanceNoteType"),
    date: value("performanceNoteDate"),
    note: value("performanceNoteText")
  };
  upsert(db.performanceNotes, record);
  saveData();
  clearPerformanceNoteForm();
  renderAll();
}

function editPerformanceNote(id) {
  const item = db.performanceNotes.find(record => record.id === id);
  if (!item) return;
  showPage("performance");
  setValue("performanceNoteId", item.id);
  setValue("performanceTeacher", item.teacherName);
  setValue("performanceNoteType", item.type);
  setValue("performanceNoteDate", item.date);
  setValue("performanceNoteText", item.note);
}

function clearPerformanceNoteForm() {
  document.getElementById("performanceNoteForm").reset();
  setValue("performanceNoteId", "");
  setValue("performanceNoteDate", today());
}

function renderObservationScoreInputs() {
  const box = document.getElementById("observationScores");
  if (!box) return;
  box.innerHTML = OBSERVATION_AREAS.map(area => `<label>${area}<select class="observation-score" data-area="${escapeHtml(area)}"><option>1</option><option>2</option><option>3</option><option selected>4</option><option>5</option></select></label>`).join("");
}

function saveObservation(event) {
  event.preventDefault();
  const scores = {};
  document.querySelectorAll(".observation-score").forEach(select => {
    scores[select.dataset.area] = Number(select.value);
  });
  const values = Object.values(scores);
  const average = values.length ? Math.round((values.reduce((sum, item) => sum + item, 0) / values.length) * 10) / 10 : 0;
  const record = {
    id: value("observationRecordId") || uid("observation"),
    date: value("observationDate"),
    teacherName: value("observationTeacher"),
    className: value("observationClass"),
    subject: value("observationSubject"),
    time: value("observationTime"),
    scores,
    remarks: value("observationRemarks"),
    action: value("observationAction"),
    average
  };
  upsert(db.observations, record);
  saveData();
  clearObservationForm();
  renderAll();
}

function renderObservations() {
  document.getElementById("observationTable").innerHTML = db.observations.sort((a, b) => b.date.localeCompare(a.date)).map(item => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.teacherName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.subject)}</td><td>${item.average}</td><td>${escapeHtml(item.remarks)}</td><td><div class="row-actions"><button onclick="editObservation('${item.id}')">Edit</button><button class="danger" onclick="deleteRecord('observations','${item.id}')">Delete</button></div></td></tr>`).join("") || emptyRow(7, "No observations found.");
}

function editObservation(id) {
  const item = db.observations.find(record => record.id === id);
  if (!item) return;
  showPage("observations");
  setValue("observationRecordId", item.id);
  setValue("observationDate", item.date);
  setValue("observationTeacher", item.teacherName);
  setValue("observationClass", item.className);
  setValue("observationSubject", item.subject);
  setValue("observationTime", item.time);
  document.querySelectorAll(".observation-score").forEach(select => {
    select.value = item.scores[select.dataset.area] || 1;
  });
  setValue("observationRemarks", item.remarks);
  setValue("observationAction", item.action);
}

function clearObservationForm() {
  document.getElementById("observationForm").reset();
  setValue("observationRecordId", "");
  setValue("observationDate", today());
}

/* ---------- Reports ---------- */

function renderReport() {
  if (!document.getElementById("reportOutput")) return;
  const selectedText = value("reportType") || "Daily teacher activity report";
  const typePair = REPORT_TYPES.find(item => item[1] === selectedText) || REPORT_TYPES[0];
  currentReport = buildReport(typePair[0], typePair[1]);
  document.getElementById("reportOutput").innerHTML = officialReportHtml(currentReport.title, currentReport.headers, currentReport.rows);
}

function buildReport(type, title) {
  let headers = [];
  let rows = [];
  if (type === "activity") {
    headers = ["Date", "Teacher", "Class", "Subject", "Chapter", "Topic", "Completed", "HW Checked", "Copy Checked"];
    rows = reportFiltered(db.activities, "teacherName").map(item => [item.date, item.teacherName, item.className, item.subject, item.chapter, item.topic, item.lessonCompleted, item.homeworkChecked, item.copyChecked]);
  } else if (type === "submission") {
    headers = ["Teacher", "Submissions in Range", "Last Submission"];
    rows = db.teachers.map(teacherItem => {
      const records = reportFiltered(db.activities, "teacherName").filter(item => item.teacherName === teacherItem.name);
      return [teacherItem.name, records.length, records.map(item => item.date).sort().pop() || "None"];
    });
  } else if (type === "missing") {
    const date = value("reportFrom") || today();
    headers = ["Date", "Teacher", "Assigned Class", "Subject", "Status"];
    const submitted = unique(db.activities.filter(item => item.date === date).map(item => item.teacherName));
    rows = db.teachers.filter(item => !submitted.includes(item.name)).map(item => [date, item.name, item.assignedClass, item.subject, "Missing"]);
  } else if (type === "classProgress") {
    headers = ["Class", "Students Checked", "Understood", "Weak/Partial", "Absent", "Understanding %"];
    rows = classProgressRows();
  } else if (type === "studentLearning") {
    headers = ["Date", "Student", "Class", "Subject", "Topic", "Status", "Observation"];
    rows = reportFiltered(db.activities, "teacherName").flatMap(activity => (activity.students || []).map(student => [activity.date, student.studentName, student.className, activity.subject, activity.topic, student.status, student.observation]));
  } else if (type === "weak") {
    headers = ["Date", "Student", "Class", "Subject", "Topic", "Problem", "Status", "Parent Meeting"];
    rows = getSupportItems()
      .filter(item => !(currentUser && currentUser.role === "Teacher") || item.teacherName === currentUser.teacherName || teacherClassList().includes(item.className))
      .map(item => [item.date, item.studentName, item.className, item.subject, item.topic, item.problemArea, item.status, item.parentMeeting]);
  } else if (type === "parent") {
    headers = ["Date", "Student", "Class", "Parent", "Phone", "Reason", "Teacher", "Type", "Status"];
    rows = reportFiltered(db.parentFollowUps, "teacherName").map(item => [item.date, item.studentName, item.className, item.parentName, item.parentPhone, item.reason, item.teacherName, item.type, item.status]);
  } else if (type === "attendance") {
    headers = ["Date", "Class", "Teacher", "Present", "Absent", "Late", "Leave"];
    rows = reportFiltered(db.attendance, "teacherName").map(item => {
      const counts = countBy(item.students || [], "status");
      return [item.date, item.className, item.teacherName, counts.Present || 0, counts.Absent || 0, counts.Late || 0, counts.Leave || 0];
    });
  } else if (type === "homework" || type === "copy") {
    headers = ["Date", "Teacher", "Class", "Subject", "HW Given", "HW Checked", "Incomplete", "Copy Checked", "Copy Not Checked", "Next Action"];
    rows = reportFiltered(db.homeworkCopy, "teacherName").map(item => [item.date, item.teacherName, item.className, item.subject, item.homeworkGiven, item.homeworkChecked, item.incompleteCount, item.copyChecked, item.copyNotCheckedCount, item.nextAction]);
  } else if (type === "practical" || type === "field") {
    headers = ["Date", "Teacher", "Class", "Subject", "Type", "Title", "Completed", "Outcome"];
    rows = reportFiltered(db.practicals, "teacherName").filter(item => type !== "field" || item.type === "Field Study").map(item => [item.date, item.teacherName, item.className, item.subject, item.type, item.title, item.completed, item.outcome]);
  } else if (type === "cas") {
    headers = ["Date", "Class", "Student", "Subject", "Term", "Total", "%", "Grade", "Remarks"];
    rows = reportFiltered(db.cas).map(item => [item.date, item.className, item.studentName, item.subject, item.term, item.total, item.percentage, item.grade, item.remarks]);
  } else if (type === "ali") {
    headers = ["Date", "Class", "Student", "Subject", "Level", "Remarks"];
    rows = reportFiltered(db.ali).map(item => [item.date, item.className, item.studentName, item.subject, `Level ${item.level}`, item.remarks]);
  } else if (type === "performance") {
    headers = ["Teacher", "Score", "Status", "Daily", "Plan", "Understanding", "Homework", "Copy", "Practical", "Field", "Follow-up"];
    rows = db.teachers.map(teacherItem => {
      const item = teacherPerformance(teacherItem);
      return [teacherItem.name, item.score, item.status, item.daily, item.plan, item.understanding, item.homework, item.copy, item.practical, item.field, item.followup];
    });
  } else if (type === "observation") {
    headers = ["Date", "Teacher", "Class", "Subject", "Time", "Average", "Remarks", "Action"];
    rows = reportFiltered(db.observations, "teacherName").map(item => [item.date, item.teacherName, item.className, item.subject, item.time, item.average, item.remarks, item.action]);
  } else if (type === "monthly") {
    headers = ["Metric", "Value"];
    const month = getMonthRange();
    const summary = makePeriodSummary(month.start, month.end);
    rows = Object.entries(summary).map(([key, val]) => [labelize(key), val]);
  }
  rows = applyReportSearch(rows);
  return { title, headers, rows };
}

function reportFiltered(records, teacherField = "") {
  const from = value("reportFrom");
  const to = value("reportTo");
  const classFilter = value("reportClass") || "All Classes";
  const teacherFilter = value("reportTeacher") || "All Teachers";
  const subjectFilter = value("reportSubject") || "All Subjects";
  const studentFilter = value("reportStudent").toLowerCase();
  const statusFilter = value("reportStatus").toLowerCase();
  const termFilter = value("reportTerm") || "All Terms";
  const month = value("reportMonth");
  return visibleRecords(records, teacherField).filter(item => {
    const date = item.date || "";
    const text = JSON.stringify(item).toLowerCase();
    const teacherCanSeeClass = !(currentUser && currentUser.role === "Teacher") || teacherField || !item.className || teacherClassList().includes(item.className);
    return (!from || date >= from) &&
      (!to || date <= to) &&
      (!month || date.startsWith(month)) &&
      teacherCanSeeClass &&
      (classFilter === "All Classes" || item.className === classFilter) &&
      (teacherFilter === "All Teachers" || item.teacherName === teacherFilter) &&
      (subjectFilter === "All Subjects" || item.subject === subjectFilter) &&
      (!studentFilter || text.includes(studentFilter)) &&
      (!statusFilter || text.includes(statusFilter)) &&
      (termFilter === "All Terms" || item.term === termFilter);
  });
}

function applyReportSearch(rows) {
  const search = value("reportSearch").toLowerCase();
  if (!search) return rows;
  return rows.filter(row => row.join(" ").toLowerCase().includes(search));
}

function printCurrentReport() {
  printHtml(currentReport.title || "Report", officialReportHtml(currentReport.title, currentReport.headers, currentReport.rows, true));
}

function exportCurrentReportCsv() {
  downloadCsv("jns-report.csv", currentReport.headers, currentReport.rows);
}

/* ---------- Search, Backup, Print, CSV ---------- */

function renderGlobalSearch() {
  const box = document.getElementById("globalSearchResults");
  const query = value("globalSearchBox").toLowerCase();
  if (!query) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  const results = [];
  const searchableStudents = currentUser && currentUser.role === "Teacher" ? db.students.filter(item => teacherClassList().includes(item.className)) : db.students;
  searchableStudents.forEach(item => {
    if (JSON.stringify(item).toLowerCase().includes(query)) results.push({ type: "Student", label: `${item.name} - ${item.className}`, action: `openStudentProfile('${item.id}')` });
  });
  db.teachers.forEach(item => {
    if (JSON.stringify(item).toLowerCase().includes(query)) results.push({ type: "Teacher", label: `${item.name} - ${item.subject}`, action: `showPage('teachers')` });
  });
  db.chapters.forEach(item => {
    if (JSON.stringify(item).toLowerCase().includes(query)) results.push({ type: "Chapter", label: `${item.className} ${item.subject} - ${item.chapterName}`, action: `showPage('chapters')` });
  });
  visibleRecords(db.activities, "teacherName").forEach(item => {
    if (JSON.stringify(item).toLowerCase().includes(query)) results.push({ type: "Activity", label: `${item.date} ${item.teacherName} ${item.className} ${item.subject}`, action: `showPage('activities')` });
  });
  getSupportItems().filter(item => !(currentUser && currentUser.role === "Teacher") || item.teacherName === currentUser.teacherName || teacherClassList().includes(item.className)).forEach(item => {
    if (JSON.stringify(item).toLowerCase().includes(query)) results.push({ type: "Support", label: `${item.studentName} - ${item.problemArea}`, action: `showPage('support')` });
  });
  REPORT_TYPES.forEach(item => {
    if (item[1].toLowerCase().includes(query)) results.push({ type: "Report", label: item[1], action: `showPage('reports')` });
  });
  box.innerHTML = results.slice(0, 12).map(item => `<button type="button" onclick="${item.action};document.getElementById('globalSearchResults').classList.add('hidden')"><strong>${escapeHtml(item.type)}</strong><span>${escapeHtml(item.label)}</span></button>`).join("") || `<p>No results found.</p>`;
  box.classList.remove("hidden");
}

function exportJsonBackup() {
  downloadFile(`jns-academic-backup-${today()}.json`, JSON.stringify(db, null, 2), "application/json");
}

function importJsonBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = normalizeData(JSON.parse(reader.result));
      if (!confirm("Importing backup will replace current data. Continue?")) return;
      db = imported;
      saveData();
      renderAll();
      alert("Backup imported successfully.");
    } catch (error) {
      alert("Could not import this JSON backup.");
    }
  };
  reader.readAsText(file);
}

function loadDemoData() {
  if (!confirm("Load demo data? This will replace current records.")) return;
  db = createDemoData();
  saveData();
  renderAll();
}

function resetAllData() {
  if (value("resetConfirm") !== "DELETE") {
    alert("Please type DELETE to confirm reset.");
    return;
  }
  if (!confirm("This will delete all data and load blank records. Continue?")) return;
  db = createEmptyData();
  saveData();
  setValue("resetConfirm", "");
  renderAll();
}

function printTable(title, bodyId) {
  const body = document.getElementById(bodyId);
  if (!body) return;
  const table = body.closest("table");
  printHtml(title, table ? table.outerHTML : body.innerHTML);
}

function printHtml(title, content) {
  const win = window.open("", "_blank");
  if (!win) {
    alert("Please allow pop-ups to print.");
    return;
  }
  win.document.write(`
    <html><head><title>${escapeHtml(title)}</title>
    <style>
      body{font-family:Arial,sans-serif;color:#1e293b;margin:24px}
      .official{text-align:center;border-bottom:2px solid #0b5cad;padding-bottom:12px;margin-bottom:18px}
      h1{margin:0;color:#083d77} h2{color:#083d77}
      table{width:100%;border-collapse:collapse;margin-top:12px} th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:12px} th{background:#e9f3ff}
      .signature{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:50px}
      .line{border-top:1px solid #334155;padding-top:8px;text-align:center}
      .profile-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.profile-grid div{border:1px solid #cbd5e1;padding:8px}
    </style></head><body>
      <div class="official"><h1>Jhapa National School</h1><p>Mechinagar-7, Itabhatta, Jhapa, Nepal | Phone/WhatsApp: 9828682184</p><strong>Where Learning Comes Alive</strong><h2>${escapeHtml(title)}</h2><p>Date: ${today()} | Prepared by: ${escapeHtml(currentUser ? currentUser.displayName : "JNS")}</p></div>
      ${content}
      <div class="signature"><div class="line">Prepared By</div><div class="line">Principal Signature</div></div>
    </body></html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

function officialReportHtml(title, headers, rows, forPrint = false) {
  const header = forPrint ? "" : `<div class="report-official"><h3>Jhapa National School</h3><p>Mechinagar-7, Itabhatta, Jhapa, Nepal | 9828682184</p><strong>${escapeHtml(title)}</strong><p>Date: ${today()} | Prepared by: ${escapeHtml(currentUser ? currentUser.displayName : "JNS")}</p></div>`;
  return `${header}<div class="table-wrap"><table><thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("") || emptyRow(headers.length, "No records match the filters.")}</tbody></table></div><div class="signature-area"><span>Prepared By</span><span>Principal Signature</span></div>`;
}

function downloadCsv(filename, headers, rows) {
  const csv = [headers, ...rows].map(row => row.map(csvCell).join(",")).join("\n");
  downloadFile(filename, csv, "text/csv");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/* ---------- Calculations and Small Render Helpers ---------- */

function classUnderstandingBars() {
  const map = {};
  db.activities.forEach(activity => {
    if (!map[activity.className]) map[activity.className] = { total: 0, understood: 0 };
    (activity.students || []).forEach(student => {
      if (student.status === "Absent") return;
      map[activity.className].total += 1;
      if (student.status === "Understood") map[activity.className].understood += 1;
    });
  });
  return Object.entries(map).map(([name, item]) => ({ name, percent: item.total ? Math.round((item.understood / item.total) * 100) : 0, text: `${item.understood}/${item.total} understood` })).sort((a, b) => b.percent - a.percent);
}

function subjectProgressBars() {
  return classOrSubjectProgress("subject");
}

function classOrSubjectProgress(field) {
  const map = {};
  db.activities.forEach(activity => {
    const key = activity[field] || "Unknown";
    if (!map[key]) map[key] = { total: 0, understood: 0 };
    (activity.students || []).forEach(student => {
      if (student.status === "Absent") return;
      map[key].total += 1;
      if (student.status === "Understood") map[key].understood += 1;
    });
  });
  return Object.entries(map).map(([name, item]) => ({ name, percent: item.total ? Math.round((item.understood / item.total) * 100) : 0, text: `${item.understood}/${item.total} understood` }));
}

function weakSubjectBars() {
  const map = {};
  db.activities.forEach(activity => {
    if (!map[activity.subject]) map[activity.subject] = { total: 0, weak: 0 };
    (activity.students || []).forEach(student => {
      if (student.status === "Absent") return;
      map[activity.subject].total += 1;
      if (["Needs Support", "Partially Understood"].includes(student.status)) map[activity.subject].weak += 1;
    });
  });
  return Object.entries(map).map(([name, item]) => ({ name, percent: item.total ? Math.round((item.weak / item.total) * 100) : 0, text: `${item.weak}/${item.total} weak` })).sort((a, b) => b.percent - a.percent);
}

function teacherCompletionBars() {
  const week = getWeekRange();
  return db.teachers.map(teacherItem => {
    const count = db.activities.filter(item => item.teacherName === teacherItem.name && isInDateRange(item.date, week.start, week.end)).length;
    return { name: teacherItem.name, percent: Math.min(100, count * 20), text: `${count} this week` };
  });
}

function homeworkCompletionBars() {
  return unique(db.homeworkCopy.map(item => item.className)).map(className => {
    const rows = db.homeworkCopy.filter(item => item.className === className);
    const completed = rows.reduce((sum, item) => sum + Number(item.completedCount || 0), 0);
    const total = completed + rows.reduce((sum, item) => sum + Number(item.incompleteCount || 0), 0);
    return { name: className, percent: total ? Math.round((completed / total) * 100) : 0, text: `${completed}/${total} completed` };
  });
}

function casAverageBars() {
  return unique(db.cas.map(item => item.className)).map(className => {
    const rows = db.cas.filter(item => item.className === className);
    const avg = rows.length ? Math.round(rows.reduce((sum, item) => sum + Number(item.percentage || 0), 0) / rows.length) : 0;
    return { name: className, percent: avg, text: `${avg}% average` };
  });
}

function attendanceTrendBars() {
  return unique(db.attendance.map(item => item.date)).sort().slice(-7).map(date => {
    const marks = db.attendance.filter(item => item.date === date).flatMap(item => item.students || []);
    const present = marks.filter(item => item.status === "Present").length;
    return { name: date, percent: marks.length ? Math.round((present / marks.length) * 100) : 0, text: `${present}/${marks.length} present` };
  });
}

function chapterProgressBars() {
  return unique(db.chapters.map(item => `${item.className} ${item.subject}`)).map(name => {
    const rows = db.chapters.filter(item => `${item.className} ${item.subject}` === name);
    const completed = rows.filter(item => item.status === "Completed").length;
    return { name, percent: rows.length ? Math.round((completed / rows.length) * 100) : 0, text: `${completed}/${rows.length} completed` };
  });
}

function aliSummaryBars() {
  return unique(db.ali.map(item => item.className)).map(className => {
    const rows = db.ali.filter(item => item.className === className);
    const avg = rows.length ? Math.round((rows.reduce((sum, item) => sum + Number(item.level), 0) / rows.length) * 20) : 0;
    return { name: className, percent: avg, text: `Average ${Math.round(avg / 20)} / 5` };
  });
}

function classProgressRows() {
  return classUnderstandingBars().map(item => {
    const rows = db.activities.filter(activity => activity.className === item.name).flatMap(activity => activity.students || []);
    return [item.name, rows.length, rows.filter(s => s.status === "Understood").length, rows.filter(s => ["Needs Support", "Partially Understood"].includes(s.status)).length, rows.filter(s => s.status === "Absent").length, `${item.percent}%`];
  });
}

function makePeriodSummary(from, to) {
  const activities = db.activities.filter(item => isInDateRange(item.date, from, to));
  const students = activities.flatMap(item => item.students || []);
  const attendance = db.attendance.filter(item => isInDateRange(item.date, from, to)).flatMap(item => item.students || []);
  return {
    period: `${from} to ${to}`,
    activityRecords: activities.length,
    teacherSubmissions: unique(activities.map(item => item.teacherName)).length,
    studentsChecked: students.length,
    understood: students.filter(item => item.status === "Understood").length,
    weakOrPartial: students.filter(item => ["Needs Support", "Partially Understood"].includes(item.status)).length,
    absentRecords: students.filter(item => item.status === "Absent").length,
    attendancePercentage: attendance.length ? `${Math.round((attendance.filter(item => item.status === "Present").length / attendance.length) * 100)}%` : "0%",
    homeworkRecords: db.homeworkCopy.filter(item => isInDateRange(item.date, from, to)).length,
    practicalRecords: db.practicals.filter(item => isInDateRange(item.date, from, to)).length,
    parentFollowUps: db.parentFollowUps.filter(item => isInDateRange(item.date, from, to)).length
  };
}

function renderPeriodSummary(id, summary) {
  document.getElementById(id).innerHTML = Object.entries(summary).map(([key, val]) => summaryItem(labelize(key), val)).join("");
}

function renderBars(id, items) {
  const box = document.getElementById(id);
  if (!box) return;
  box.innerHTML = items.length ? items.map(item => `<div class="bar-row"><div class="bar-label"><span>${escapeHtml(item.name)}</span><span>${item.percent}% - ${escapeHtml(item.text)}</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, item.percent)}%"></div></div></div>`).join("") : `<p class="hint">No data yet.</p>`;
}

function renderDashboardParentRows() {
  const rows = getParentFollowUpItems().filter(item => !["Done", "Closed"].includes(item.status)).slice(0, 8);
  document.getElementById("dashboardParentRows").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.studentName)}</td><td>${escapeHtml(item.className)}</td><td>${escapeHtml(item.reason)}</td><td>${escapeHtml(item.parentPhone)}</td><td>${escapeHtml(item.status)}</td></tr>`).join("") || emptyRow(5, "No pending parent follow-up.");
}

function renderDashboardAbsentRows() {
  const rows = getRepeatedAbsentStudents(3).slice(0, 8);
  document.getElementById("dashboardAbsentRows").innerHTML = rows.map(item => `<tr><td>${escapeHtml(item.studentName)}</td><td>${escapeHtml(item.className)}</td><td>${item.absentMonth}</td><td>${escapeHtml(item.lastAbsent)}</td></tr>`).join("") || emptyRow(4, "No repeated absence cases.");
}

function getParentFollowUpItems() {
  const fromParent = db.parentFollowUps.map(item => ({ ...item }));
  const fromSupport = getSupportItems().filter(item => item.parentMeeting === "Yes").map(item => {
    const student = db.students.find(s => s.id === item.studentId) || {};
    return { studentName: item.studentName, className: item.className, parentName: student.parentName || "", parentPhone: student.parentPhone || "", reason: item.problemArea, teacherName: item.teacherName, date: item.date, type: "Meeting", status: item.status };
  });
  return [...fromParent, ...fromSupport];
}

function getRepeatedAbsentStudents(minimum) {
  const month = getMonthRange();
  return db.students.map(student => {
    const marks = db.attendance.flatMap(record => (record.students || []).filter(s => s.studentId === student.id).map(s => ({ date: record.date, status: s.status }))).sort((a, b) => a.date.localeCompare(b.date));
    const absentMonth = marks.filter(item => item.status === "Absent" && isInDateRange(item.date, month.start, month.end)).length;
    const absent7 = marks.slice(-7).filter(item => item.status === "Absent").length;
    const lateCount = marks.filter(item => item.status === "Late").length;
    const lastAbsent = marks.filter(item => item.status === "Absent").map(item => item.date).sort().pop() || "";
    return { studentId: student.id, studentName: student.name, className: student.className, absentMonth, absent7, lateCount, lastAbsent };
  }).filter(item => item.absentMonth >= minimum || item.absent7 >= minimum);
}

function getAttendanceRiskRows() {
  const month = getMonthRange();
  return db.students.map(student => {
    const marks = db.attendance.flatMap(record => (record.students || []).filter(s => s.studentId === student.id).map(s => ({ date: record.date, status: s.status }))).sort((a, b) => a.date.localeCompare(b.date));
    const absentMonth = marks.filter(item => item.status === "Absent" && isInDateRange(item.date, month.start, month.end)).length;
    const absent7 = marks.slice(-7).filter(item => item.status === "Absent").length;
    const lateCount = marks.filter(item => item.status === "Late").length;
    const risk = absentMonth >= 5 || absent7 >= 3 ? "Critical" : lateCount >= 3 || absentMonth >= 3 ? "Watch" : "Normal";
    return { studentId: student.id, studentName: student.name, className: student.className, risk, absent7, absentMonth, lateCount };
  });
}

function absentTodayCount() {
  return db.attendance.filter(item => item.date === today()).flatMap(item => item.students || []).filter(item => item.status === "Absent").length;
}

function homeworkIncompleteNames() {
  return db.homeworkCopy.flatMap(record => splitNames(record.incompleteStudents).map(name => ({ name, className: record.className, subject: record.subject })));
}

function copyIncompleteNames() {
  const fromHomework = db.homeworkCopy.filter(item => item.copyChecked !== "Yes").flatMap(record => splitNames(record.incompleteStudents).map(name => ({ name, className: record.className, subject: record.subject })));
  const fromActivities = db.activities.flatMap(activity => (activity.students || []).filter(student => ["Incomplete", "Not Checked"].includes(student.copyStatus)).map(student => ({ name: student.studentName, className: student.className, subject: activity.subject })));
  return [...fromHomework, ...fromActivities];
}

function classesWithNoPracticalThisWeek() {
  const week = getWeekRange();
  const classes = unique(db.students.map(student => student.className));
  return classes.filter(className => !db.practicals.some(item => item.className === className && isInDateRange(item.date, week.start, week.end) && item.completed !== "No"));
}

function studentsMissingRecentCas() {
  const month = getMonthRange();
  return db.students.filter(student => !db.cas.some(item => item.studentId === student.id && isInDateRange(item.date, month.start, month.end)));
}

function studentsMissingRecentAli() {
  const month = getMonthRange();
  return db.students.filter(student => !db.ali.some(item => item.studentId === student.id && isInDateRange(item.date, month.start, month.end)));
}

function countPendingCopyChecking() {
  return db.activities.filter(item => item.copyChecked !== "Yes").length + db.homeworkCopy.filter(item => item.copyChecked !== "Yes").length;
}

function countPendingHomeworkChecking() {
  return db.activities.filter(item => item.homeworkGiven === "Yes" && item.homeworkChecked !== "Yes").length + db.homeworkCopy.filter(item => item.homeworkGiven === "Yes" && item.homeworkChecked !== "Yes").length;
}

/* ---------- Shared Helpers ---------- */

function fillSelect(id, options, selected) {
  const select = document.getElementById(id);
  if (!select) return;
  const keep = selected !== undefined ? selected : select.value;
  select.innerHTML = options.map(option => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join("");
  if (options.includes(keep)) select.value = keep;
}

function renderStudentSelect(classId, studentId) {
  const className = value(classId);
  const students = db.students.filter(student => student.className === className);
  fillSelect(studentId, students.map(student => student.name));
}

function renderChapterSelects() {
  [
    ["lessonClass", "lessonSubject", "lessonChapter"],
    ["activityClass", "activitySubject", "activityChapter"],
    ["practicalClass", "practicalSubject", "practicalChapter"]
  ].forEach(([classId, subjectId, chapterId]) => {
    const chapters = db.chapters.filter(item => item.className === value(classId) && item.subject === value(subjectId)).map(item => item.chapterName);
    fillSelect(chapterId, chapters.length ? chapters : [""]);
  });
}

function visibleRecords(records, teacherField) {
  if (!(currentUser && currentUser.role === "Teacher") || !teacherField) return records;
  return records.filter(record => record[teacherField] === currentUser.teacherName);
}

function teacherClassList() {
  if (!(currentUser && currentUser.role === "Teacher")) return CLASSES;
  return db.teachers.filter(item => item.name === currentUser.teacherName).map(item => item.assignedClass);
}

function getAllSubjects() {
  return unique([...SUBJECTS, ...db.teachers.map(item => item.subject), ...db.chapters.map(item => item.subject), ...db.activities.map(item => item.subject)]);
}

function deleteRecord(collection, id) {
  if (!confirm("Delete this record?")) return;
  db[collection] = db[collection].filter(item => item.id !== id);
  saveData();
  renderAll();
}

function upsert(collection, item) {
  const index = collection.findIndex(record => record.id === item.id);
  if (index >= 0) collection[index] = item;
  else collection.push(item);
}

function value(id) {
  const element = document.getElementById(id);
  return element ? element.value.trim() : "";
}

function setValue(id, val) {
  const element = document.getElementById(id);
  if (element) element.value = val || "";
}

function selectHtml(className, options, selected, extra = "") {
  const classPart = className ? ` class="${className}"` : "";
  return `<select${classPart} ${extra}>${options.map(option => `<option value="${escapeHtml(option)}"${option === selected ? " selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select>`;
}

function summaryCard(label, count) {
  return `<div class="summary-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(count)}</strong></div>`;
}

function summaryItem(label, valueText) {
  return `<div class="summary-item"><span>${escapeHtml(label)}</span><strong>${escapeHtml(valueText)}</strong></div>`;
}

function emptyRow(columns, message) {
  return `<tr><td colspan="${columns}">${escapeHtml(message)}</td></tr>`;
}

function miniTable(title, headers, rows) {
  return `<h3>${escapeHtml(title)}</h3><div class="table-wrap"><table><thead><tr>${headers.map(header => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("") || emptyRow(headers.length, "No records.")}</tbody></table></div>`;
}

function profileGrid(items) {
  return `<div class="profile-grid">${items.map(([label, val]) => `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></div>`).join("")}</div>`;
}

function countBy(items, field) {
  const result = {};
  items.forEach(item => {
    result[item[field]] = (result[item[field]] || 0) + 1;
  });
  return result;
}

function splitNames(text) {
  return String(text || "").split(",").map(name => name.trim()).filter(Boolean);
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function labelize(text) {
  return String(text).replace(/([A-Z])/g, " $1").replace(/^./, char => char.toUpperCase());
}

function makeKey(...parts) {
  return parts.join("_").replace(/[^a-zA-Z0-9_-]/g, "");
}

function digitsOnly(text) {
  return String(text || "").replace(/\D/g, "");
}

function csvCell(valueText) {
  return `"${String(valueText ?? "").replaceAll('"', '""')}"`;
}

function escapeHtml(valueText) {
  return String(valueText ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* ---------- Expose functions used by inline buttons ---------- */

window.showPage = showPage;
window.editTeacher = editTeacher;
window.editStudent = editStudent;
window.openStudentProfile = openStudentProfile;
window.editChapter = editChapter;
window.editLesson = editLesson;
window.editActivity = editActivity;
window.updateSupportField = updateSupportField;
window.editParentFollowUp = editParentFollowUp;
window.printParentRecord = printParentRecord;
window.editAttendance = editAttendance;
window.editHomeworkCopy = editHomeworkCopy;
window.editPractical = editPractical;
window.editCas = editCas;
window.editAli = editAli;
window.editPerformanceNote = editPerformanceNote;
window.editObservation = editObservation;
window.deleteRecord = deleteRecord;
window.printTable = printTable;
