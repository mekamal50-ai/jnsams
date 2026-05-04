# JNS Academic Monitoring and Teacher Accountability System

This is a complete beginner-friendly academic monitoring system for **Jhapa National School**.

It uses only:

- HTML
- CSS
- JavaScript
- Browser localStorage

There is no React, Node, npm, backend, database, or complicated setup.

## How to Open the System

1. Open this project folder.
2. Double-click `index.html`.
3. Open it in Google Chrome.
4. Login using one of the demo users below.

## Login Details

Principal:

- Username: `principal`
- Password: `1234`

Admin:

- Username: `admin`
- Password: `1234`

Teacher:

- Username: `teacher`
- Password: `1234`

The login is only a simple local user selection system. It is not real password security.

## Role Access

- **Principal** can see the full dashboard, alerts, monitoring, observations, performance, reports, and all academic records.
- **Admin** can manage teachers, students, subjects/chapters, reports, backup, and restore.
- **Teacher** can enter lesson plans, daily activities, student understanding, attendance, homework/copy records, practical work, CAS, ALI, support follow-up, parent follow-up, and own reports.

## How to Add Teachers

1. Login as Principal or Admin.
2. Open **Teachers**.
3. Fill teacher ID, name, phone, email, assigned class, subject, role, join date, status, and notes.
4. Click **Save Teacher**.
5. Use **Edit** or **Delete** in the table.
6. Use **Print** or **Export CSV** when needed.

## How to Add Students

1. Login as Principal or Admin.
2. Open **Students**.
3. Fill student ID, full name, roll, class, section, parent details, levels, attendance risk, and notes.
4. Click **Save Student**.
5. Use filters to search by class, level, gender, and attendance risk.
6. Click a student name to open the full student profile.
7. Use **Import Sample Students** to add demo records.

## How to Enter Daily Lesson Plan

1. Login as Teacher or Principal.
2. Open **Lesson Plan**.
3. Enter date, teacher, class, subject, chapter, topic, period, objectives, materials, method, activity, assessment, homework, expected outcome, and principal note.
4. Click **Save Lesson Plan**.

## How to Enter Daily Activity

1. Open **Activity**.
2. Enter class completion details after class.
3. Select the class to load all students.
4. Mark each student's understanding, homework status, copy status, participation, oral answer, reading/writing, problem area, and support action.
5. Click **Save Daily Activity**.

## How to Track Weak Students

1. Open **Support**.
2. The system automatically collects students who need support, partially understood, were repeatedly absent, had incomplete homework, incomplete copy work, weak oral answer, or weak reading/writing.
3. Update follow-up date, status, parent meeting needed, and principal note directly in the table.
4. Click **Print Support List** when needed.

## How to Track Attendance

1. Open **Attendance**.
2. Select date, class, and teacher.
3. Mark each student Present, Absent, Late, or Leave.
4. Click **Save Attendance**.
5. The system shows repeated absence and late risk.

## How to Track Homework and Copy Checking

1. Open **Homework/Copy**.
2. Enter homework given, homework checked, completed count, incomplete count, incomplete student names, copy checked, copy not checked, copy remarks, and next action.
3. Click **Save Homework/Copy Record**.
4. The page shows pending homework and copy incomplete students.

## How to Track Practical Work, Field Study, and Projects

1. Open **Practical Work**.
2. Enter activity type, title, materials, location, grouping, skills developed, evidence note, outcome, and completion status.
3. Click **Save Practical Record**.
4. The page shows weekly practical summary and classes with no practical activity.

## How to Update CAS

1. Open **CAS**.
2. Select class, student, subject, and term.
3. Give scores from 1 to 5.
4. The system automatically calculates total score, percentage, grade, and remarks.
5. Click **Save CAS Record**.

## How to Update ALI

1. Open **ALI**.
2. Select class, student, subject, level, and remarks.
3. Click **Save ALI Update**.
4. The page shows class ALI summary and weak area report.

## How to Use Principal Dashboard

The **Principal Dashboard** shows:

- Teachers who submitted today
- Teachers who did not submit today
- Weak classes and weak subjects
- Students needing parent follow-up
- Repeatedly absent students
- Weekly summary
- Monthly summary
- Teacher completion, CAS average, homework rate, attendance trend, and alert cards

## How to Use Reports

1. Open **Reports**.
2. Select report type.
3. Use filters: date range, class, teacher, subject, student, status, term, month, and search.
4. Click **Run Report**.
5. Click **Print Report** for an official JNS print layout.
6. Click **Export CSV** to download the selected report.

## How to Export Backup

1. Open **Backup**.
2. Click **Export Full Backup JSON**.
3. Keep the downloaded file safely.

## How to Import Backup

1. Open **Backup**.
2. Choose **Import Backup JSON**.
3. Select the backup file.
4. Confirm import.

Importing replaces current data.

## How to Load Demo Data

1. Open **Backup**.
2. Click **Load Demo Data**.
3. Confirm.

Demo data includes 5 teachers, 5 classes, 10 students per class, 5 subjects, lesson plans, activity records, support records, CAS, ALI, attendance, homework, practical work, observations, and parent follow-up.

## How to Reset All Data

1. Open **Backup**.
2. Type `DELETE`.
3. Click **Reset All Data**.
4. Confirm.

This clears records and leaves the system blank.

## Important Limitation

This version saves data only in this browser and computer using localStorage. If browser data is cleared, records may be lost. Export JSON backups regularly.
