export  function createCourseRow(gradePoints,nextCourseNumber) {
    const row = document.createElement('div');
    row.className = 'course-row';
    row.innerHTML = `
        <input type="text" class="course-name" aria-label="Course name" placeholder="e.g. Critical Thinking">
        <select class="course-grade" aria-label="Course grade">
            <option value="">Grade</option>
            ${Object.keys(gradePoints).map(grade => `<option value="${grade}">${grade}</option>`).join('')}
        </select>
        <input class="course-credits" type="number" min="0.01" step="0.01" value="3" placeholder="3" inputmode="decimal" aria-label="Credit hours">
        <button type="button" class="remove-course" aria-label="Remove course">×</button>
    `;
    row.dataset.courseNumber = nextCourseNumber;
    nextCourseNumber += 1;
    return row;
}

