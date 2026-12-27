import { SchoolDetails } from "./Data/schoolScale.js";
import {createCourseRow} from "./Scripts/courseRow.js";
import { formatGpa } from "./Utilities/GPA_format.js";


const mobileMenu = document.querySelector('nav ul');
const menuButton = document.getElementById('burger-sign');
const closeMenuButton = document.getElementById('closebtn');

function openMobileMenu() {
    mobileMenu.classList.add('menu-open');
    menuButton.setAttribute('aria-expanded', 'true');
    closeMenuButton.focus();
}

function closeMobileMenu() {
    mobileMenu.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.focus();
}

menuButton.setAttribute('aria-controls', 'mobile-menu');
menuButton.setAttribute('aria-expanded', 'false');
mobileMenu.id = 'mobile-menu';

menuButton.addEventListener('click', openMobileMenu);
closeMenuButton.addEventListener('click', closeMobileMenu);

mobileMenu.addEventListener('click', event => {
    if (event.target.closest('a')) {
        closeMobileMenu();
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && window.matchMedia('(max-width: 541px)').matches) {
        closeMobileMenu();
    }
});

window.addEventListener('resize', () => {
    if (!window.matchMedia('(max-width: 541px)').matches) {
        mobileMenu.classList.remove('menu-open');
        menuButton.setAttribute('aria-expanded', 'false');
    }
});


const select = document.querySelector('#schools')
const defaultSchool = SchoolDetails.find(school => school.id === 'none');
const updateSchool = renderService(defaultSchool.GPA_max_range, defaultSchool.gradeScale);

select.addEventListener('change', () => {
    const selectedSchool = SchoolDetails.find(school => school.id === select.value) || defaultSchool;
    updateSchool(selectedSchool);
});
    
// GPA_max_range
// ,gradePoints
function renderService(initialGpaMaxRange, initialGradePoints) {

    const courseList = document.getElementById('course-list');
    const formMessage = document.getElementById('form-message');
    const previousFields = document.getElementById('previous-fields');
    const scaleValue = document.getElementById('scale-value');
    let GPA_max_range = initialGpaMaxRange;
    let gradePoints = initialGradePoints;
    let nextCourseNumber = 1;

    function readCourseData() {
        const courses = [];
        let hasInvalidCredits = false;

        courseList.querySelectorAll('.course-row').forEach(row => {
            const grade = row.querySelector('.course-grade').value;
            if (grade === '') {
                return;
            }

            const credits = Number(row.querySelector('.course-credits').value);
            if (!Number.isFinite(credits) || credits <= 0) {
                hasInvalidCredits = true;
                return;
            }

            courses.push({ grade, credits });
        });

        return { courses, hasInvalidCredits };
    }
   

    function calculateAverage(courses) {
        const credits = courses.reduce((total, course) => total + course.credits, 0);
        if (credits === 0) {
            return null;
        }

        const qualityPoints = courses.reduce(
            (total, course) => total + gradePoints[course.grade] * course.credits,
            0
        );

        return { gpa: qualityPoints / credits, credits };
    }

    function createPreviousRecordRows() {
        function addPreviousRecordRow() {
            const semester = previousFields.querySelectorAll('.previous-record').length + 1;
            const row = document.createElement('div');
            row.className = 'previous-record';
            row.innerHTML = `
                <label>
                    Semester ${semester} GPA
                    <span class="input-with-suffix">
                        <input class="previous-gpa" type="number" min="0" max="${GPA_max_range}" step="0.01" placeholder="e.g. 3.45" inputmode="decimal">
                        <span>/ ${GPA_max_range}</span>
                    </span>
                </label>
                <label>
                    Completed credits
                    <span class="input-with-suffix">
                        <input class="previous-credits" type="number" min="0.01" step="0.01" placeholder="e.g. 30" inputmode="decimal">
                        <span>credits</span>
                    </span>
                </label>
            `;
            previousFields.insertBefore(row, addPreviousRecordButton);
        }

        const addPreviousRecordButton = document.createElement('button');
        addPreviousRecordButton.type = 'button';
        addPreviousRecordButton.className = 'add-course-button';
        addPreviousRecordButton.innerHTML = '<span aria-hidden="true">+</span> Add a previous semester';
        addPreviousRecordButton.addEventListener('click', () => {
            if (previousFields.querySelectorAll('.previous-record').length >= 10) {
                return;
            }

            addPreviousRecordRow();
            addPreviousRecordButton.hidden =
                previousFields.querySelectorAll('.previous-record').length >= 10;
            updateResults();
            previousFields.querySelector('.previous-record:last-of-type .previous-gpa').focus();
        });

        previousFields.appendChild(addPreviousRecordButton);
        addPreviousRecordRow();
    }

    function readPreviousRecords() {
        const records = [];
        let hasPartialRecord = false;
        let hasInvalidRecord = false;

        document.querySelectorAll('.previous-record').forEach(row => {
            const gpaInput = row.querySelector('.previous-gpa').value.trim();
            const creditsInput = row.querySelector('.previous-credits').value.trim();
            const hasGpa = gpaInput !== '';
            const hasCredits = creditsInput !== '';

            if (hasGpa !== hasCredits) {
                hasPartialRecord = true;
                return;
            }
            if (!hasGpa) {
                return;
            }

            const gpa = Number(gpaInput);
            const credits = Number(creditsInput);
            if (!Number.isFinite(gpa) || gpa < 0 || gpa > GPA_max_range ||
                !Number.isFinite(credits) || credits <= 0) {
                hasInvalidRecord = true;
                return;
            }

            records.push({ gpa, credits });
        });

        return { records, hasPartialRecord, hasInvalidRecord };
    }

    function updateResults() {
        const { courses, hasInvalidCredits } = readCourseData();
        const semester = calculateAverage(courses);
        const {
            records: previousRecords,
            hasPartialRecord,
            hasInvalidRecord
        } = readPreviousRecords();

        document.getElementById('course-count').textContent =
            `${courseList.children.length} ${courseList.children.length === 1 ? 'course' : 'courses'}`;

        const errors = [];
        if (hasInvalidCredits) {
            errors.push('Enter a credit value greater than zero for each graded course.');
        }
        if (hasPartialRecord) {
            errors.push('Enter both GPA and completed credits for each previous semester, or leave both blank.');
        } else if (hasInvalidRecord) {
            errors.push(`Previous GPA must be between 0 and ${GPA_max_range}, and completed credits must be greater than zero.`);
        }
        formMessage.textContent = errors.join(' ');

        const semesterValue = document.getElementById('semester-gpa');
        const semesterCaption = document.getElementById('semester-caption');
        if (hasInvalidCredits) {
            semesterValue.textContent = '—';
            semesterCaption.textContent = 'Check the credit hours for your graded courses';
        } else if (semester) {
            semesterValue.textContent = formatGpa(semester.gpa);
            semesterCaption.textContent = `${semester.credits.toFixed(2)} credits counted`;
        } else {
            semesterValue.textContent = '—';
            semesterCaption.textContent = 'Add a graded course to get started';
        }

        const cumulativeValue = document.getElementById('cumulative-gpa');
        const cumulativeCaption = document.getElementById('cumulative-caption');
        if (hasInvalidCredits || hasPartialRecord || hasInvalidRecord) {
            cumulativeValue.textContent = '—';
            cumulativeCaption.textContent = 'Check your course and previous record details';
            return;
        }

        const cumulativeCourses = courses.slice();
        previousRecords.forEach(record => {
            cumulativeCourses.push({
                grade: 'previous',
                credits: record.credits,
                qualityPoints: record.gpa * record.credits
            });
        });

        const cumulativeCredits = cumulativeCourses.reduce((total, course) => total + course.credits, 0);
        if (cumulativeCredits === 0) {
            cumulativeValue.textContent = '—';
            cumulativeCaption.textContent = 'Based on your courses below';
            return;
        }

        const qualityPoints = cumulativeCourses.reduce((total, course) => {
            const coursePoints = course.qualityPoints ?? gradePoints[course.grade] * course.credits;
            return total + coursePoints;
        }, 0);
        cumulativeValue.textContent = formatGpa(qualityPoints / cumulativeCredits);
        cumulativeCaption.textContent = `${cumulativeCredits.toFixed(2)} total credits counted`;
    }

    document.getElementById('add-course').addEventListener('click', () => {
         courseList.appendChild(createCourseRow(gradePoints,nextCourseNumber));
        updateResults();
        courseList.lastElementChild.querySelector('.course-name').focus();
        // console.log(courseList.dataset);
    });

    
    

    // Here is where most of the Events are listened and interated
    courseList.addEventListener('input', updateResults );
    courseList.addEventListener('change', updateResults);
    courseList.addEventListener('click', event => {
        const removeButton = event.target.closest('.remove-course');
        if (!removeButton) {
            return;
        }
    
        removeButton.closest('.course-row').remove();
        updateResults();
    });

    document.getElementById('previous-fields').addEventListener('input', updateResults);
    document.getElementById('previous-fields').addEventListener('change', updateResults);

    createPreviousRecordRows();

    courseList.appendChild(createCourseRow(gradePoints,nextCourseNumber));
    updateResults();

    return function updateSchool(school) {
        GPA_max_range = school.GPA_max_range;
        gradePoints = school.gradeScale;
        nextCourseNumber = 1;
        courseList.replaceChildren();
        previousFields.replaceChildren();
        formMessage.textContent = '';
        scaleValue.textContent = GPA_max_range + '.0';
        createPreviousRecordRows();
        courseList.appendChild(createCourseRow(gradePoints,nextCourseNumber));
        updateResults();
    };
}

       